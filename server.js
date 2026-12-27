'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const PUBLIC_DIR = path.resolve(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const COMPRESSIBLE_EXTS = new Set([
  '.html',
  '.css',
  '.js',
  '.mjs',
  '.json',
  '.webmanifest',
  '.svg',
  '.txt',
  '.xml',
]);

function preloadPublicAssets(rootDir) {
  const assets = new Map();

  function walk(dir, urlPrefix) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (err) {
      console.error('Failed to read public directory:', dir, err);
      return;
    }

    for (const dirent of entries) {
      const name = dirent.name;
      // Never expose dotfiles/dotdirs or Cloudflare Pages _headers
      if (name.startsWith('.') || (urlPrefix === '' && name === '_headers')) {
        continue;
      }

      const fullPath = path.join(dir, name);
      const urlPath = `${urlPrefix}/${name}`;

      if (dirent.isDirectory()) {
        walk(fullPath, urlPath);
        continue;
      }
      if (!dirent.isFile()) {
        continue;
      }

      try {
        const raw = fs.readFileSync(fullPath);
        const ext = path.extname(name).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        const hash = crypto.createHash('sha256').update(raw).digest('hex').slice(0, 16);
        const compressible = COMPRESSIBLE_EXTS.has(ext);

        let br = null;
        let gz = null;
        if (compressible && raw.length > 0) {
          const brBuf = zlib.brotliCompressSync(raw, {
            params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 },
          });
          if (brBuf.length < raw.length) {
            br = brBuf;
          }

          const gzBuf = zlib.gzipSync(raw, { level: 6 });
          if (gzBuf.length < raw.length) {
            gz = gzBuf;
          }
        }

        const asset = {
          filePath: fullPath,
          basename: name,
          ext,
          contentType,
          size: raw.length,
          hash,
          compressible,
          raw: compressible ? raw : null,
          br,
          gz,
        };

        assets.set(urlPath, asset);
      } catch (err) {
        console.error('Failed to preload static asset:', fullPath, err);
      }
    }
  }

  walk(rootDir, '');
  return assets;
}

const STATIC_ASSETS = preloadPublicAssets(PUBLIC_DIR);

function isHttpsRequest(req) {
  const proto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  return proto === 'https';
}

function getSecurityHeaders(req) {
  const isHttps = isHttpsRequest(req);
  const cspParts = [
    "default-src 'self'",
    "script-src 'self' https://apis.google.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.googleusercontent.com",
    "font-src 'self'",
    "connect-src 'self' https://apis.google.com https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com https://*.firebaseio.com",
    "frame-src 'self' https://iron-kite-85zxv.firebaseapp.com https://accounts.google.com https://apis.google.com",
    "manifest-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  if (isHttps) {
    cspParts.push('upgrade-insecure-requests');
  }

  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy':
      'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
    'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    'Content-Security-Policy': cspParts.join('; '),
  };

  if (isHttps) {
    headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
  }

  return headers;
}

function resolveStaticAsset(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  const normalized = path.posix.normalize(decoded);
  if (!normalized.startsWith('/') || normalized === '/_headers' || normalized.includes('/.')) {
    return null;
  }

  if (normalized === '/') {
    return STATIC_ASSETS.get('/index.html') || null;
  }

  const direct = STATIC_ASSETS.get(normalized);
  if (direct) {
    return direct;
  }

  const indexFallback = normalized.endsWith('/')
    ? `${normalized}index.html`
    : `${normalized}/index.html`;
  return STATIC_ASSETS.get(indexFallback) || null;
}

function selectEncoding(acceptEncodingHeader, asset) {
  if (!asset.compressible || (!asset.br && !asset.gz) || !acceptEncodingHeader) {
    return null;
  }

  const scores = new Map();
  for (const part of String(acceptEncodingHeader).split(',')) {
    const [rawEnc, ...params] = part.trim().toLowerCase().split(';');
    if (!rawEnc) continue;
    let q = 1;
    for (const p of params) {
      const [k, v] = p.trim().split('=');
      if (k === 'q' && v !== undefined) {
        const parsed = Number.parseFloat(v);
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }
    scores.set(rawEnc, q);
  }

  const wildcard = scores.has('*') ? scores.get('*') : 0;
  const brScore = scores.has('br') ? scores.get('br') : wildcard;
  const gzScore = scores.has('gzip') ? scores.get('gzip') : wildcard;

  if (asset.br && brScore > 0 && (brScore >= gzScore || !asset.gz)) {
    return 'br';
  }
  if (asset.gz && gzScore > 0) {
    return 'gzip';
  }
  return null;
}

function matchesIfNoneMatch(ifNoneMatchHeader, etag) {
  if (!ifNoneMatchHeader) return false;
  const target = etag.replace(/^W\//, '');
  for (const candidate of String(ifNoneMatchHeader).split(',')) {
    const trimmed = candidate.trim();
    if (trimmed === '*' || trimmed.replace(/^W\//, '') === target) {
      return true;
    }
  }
  return false;
}

function getCacheControl(asset, parsedUrl) {
  if (asset.basename === 'sw.js' || asset.ext === '.html') {
    return 'no-cache';
  }
  if (
    (asset.ext === '.css' || asset.ext === '.js' || asset.ext === '.mjs') &&
    parsedUrl.searchParams.has('v')
  ) {
    return 'public, max-age=31536000, immutable';
  }
  return 'public, max-age=3600';
}

const server = http.createServer((req, res) => {
  const headers = getSecurityHeaders(req);
  let parsedUrl;
  try {
    parsedUrl = new URL(req.url || '/', 'http://localhost');
  } catch (err) {
    console.error('Invalid request URL:', req.url, err);
    res.writeHead(400, { ...headers, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  const { pathname } = parsedUrl;

  if (pathname === '/health') {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { ...headers, 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' });
      res.end('Method Not Allowed');
      return;
    }
    const body = JSON.stringify({ ok: true });
    res.writeHead(200, {
      ...headers,
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(body),
      'Cache-Control': 'no-store',
    });
    res.end(req.method === 'HEAD' ? undefined : body);
    return;
  }

  // Optional AI endpoints are not active in static Cloud Run mode; return 404 JSON cleanly.
  if (pathname.startsWith('/api/')) {
    const body = JSON.stringify({ ok: false, error: 'ai_unavailable' });
    res.writeHead(404, {
      ...headers,
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(body),
      'Cache-Control': 'no-store',
    });
    res.end(req.method === 'HEAD' ? undefined : body);
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { ...headers, 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' });
    res.end('Method Not Allowed');
    return;
  }

  const asset = resolveStaticAsset(pathname);
  if (!asset) {
    res.writeHead(404, { ...headers, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(req.method === 'HEAD' ? undefined : 'Not Found');
    return;
  }

  const encoding = selectEncoding(req.headers['accept-encoding'], asset);
  const etag = encoding ? `"${asset.hash}-${encoding}"` : `"${asset.hash}"`;
  const cacheControl = getCacheControl(asset, parsedUrl);

  const responseHeaders = {
    ...headers,
    'Content-Type': asset.contentType,
    'Cache-Control': cacheControl,
    ETag: etag,
  };

  if (asset.br || asset.gz) {
    responseHeaders.Vary = 'Accept-Encoding';
  }
  if (encoding) {
    responseHeaders['Content-Encoding'] = encoding;
  }

  if (matchesIfNoneMatch(req.headers['if-none-match'], etag)) {
    res.writeHead(304, responseHeaders);
    res.end();
    return;
  }

  if (asset.compressible) {
    const payload = encoding === 'br' ? asset.br : encoding === 'gzip' ? asset.gz : asset.raw;
    responseHeaders['Content-Length'] = payload.length;
    res.writeHead(200, responseHeaders);
    res.end(req.method === 'HEAD' ? undefined : payload);
    return;
  }

  responseHeaders['Content-Length'] = asset.size;
  res.writeHead(200, responseHeaders);

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  const stream = fs.createReadStream(asset.filePath);
  stream.on('error', (err) => {
    console.error('Error streaming static asset:', asset.filePath, err);
    if (!res.headersSent) {
      res.writeHead(500, { ...headers, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
    } else {
      res.destroy(err);
    }
  });
  stream.pipe(res);
});

server.on('error', (err) => {
  console.error('HTTP server error:', err);
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  const displayUrl = process.env.K_SERVICE ? `http://${HOST}:${PORT}` : `http://localhost:${PORT}`;
  console.log(`Ground Truth listening on ${displayUrl} (${STATIC_ASSETS.size} static assets preloaded)`);
});

function shutdown() {
  server.close(() => process.exit(0));
  if (typeof server.closeIdleConnections === 'function') {
    server.closeIdleConnections();
  }
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
