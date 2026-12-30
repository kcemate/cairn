'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');

const parsedPort = process.env.PORT !== undefined && process.env.PORT !== '' ? Number(process.env.PORT) : 8080;
const PORT = Number.isInteger(parsedPort) && parsedPort >= 0 && parsedPort <= 65535 ? parsedPort : 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const CANONICAL_ORIGIN = 'https://cairn-studio.cloud.run';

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

const CROSS_ORIGIN_PUBLIC_PATHS = new Set([
  '/og-image.png',
  '/favicon-32.png',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
  '/cairn-mark.svg',
]);

const ALLOWED_WELL_KNOWN_FILES = new Set(['/.well-known/security.txt']);

function logStructured(severity, message, extra = {}) {
  const payload = {
    severity,
    message,
    ...extra,
  };
  const line = JSON.stringify(payload);
  if (severity === 'ERROR' || severity === 'CRITICAL') {
    console.error(line);
  } else {
    console.log(line);
  }
}

function preloadPublicAssets(rootDir) {
  const assets = new Map();

  function walk(dir, urlPrefix) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (err) {
      logStructured('ERROR', 'Failed to read public directory', { dir, error: err && err.code });
      return;
    }

    for (const dirent of entries) {
      const name = dirent.name;
      const urlPath = `${urlPrefix}/${name}`;
      const isAllowedWellKnownDir = urlPrefix === '' && name === '.well-known' && dirent.isDirectory();
      const isAllowedWellKnownFile = ALLOWED_WELL_KNOWN_FILES.has(urlPath) && dirent.isFile();

      // Never expose dotfiles/dotdirs (except /.well-known/security.txt) or Cloudflare Pages _headers
      if (
        (name.startsWith('.') && !isAllowedWellKnownDir && !isAllowedWellKnownFile) ||
        (urlPrefix === '' && name === '_headers')
      ) {
        continue;
      }

      const fullPath = path.join(dir, name);

      if (dirent.isDirectory()) {
        walk(fullPath, urlPath);
        continue;
      }
      if (!dirent.isFile()) {
        continue;
      }
      if (urlPrefix === '/.well-known' && !isAllowedWellKnownFile) {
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
          urlPath,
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
        logStructured('ERROR', 'Failed to preload static asset', { urlPath, error: err && err.code });
      }
    }
  }

  walk(rootDir, '');
  return assets;
}

const STATIC_ASSETS = preloadPublicAssets(PUBLIC_DIR);

function detectActiveAssetVersion(assets) {
  const swAsset = assets.get('/sw.js');
  if (!swAsset || !swAsset.raw) return null;
  const match = swAsset.raw.toString('utf8').match(/const\s+CACHE\s*=\s*["']cairn-v(\d+)["']/);
  return match ? match[1] : null;
}

const ACTIVE_ASSET_VERSION = detectActiveAssetVersion(STATIC_ASSETS);

function isHttpsRequest(req) {
  const raw = String(req.headers['x-forwarded-proto'] || '');
  const parts = raw
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  if (parts.length > 0) {
    return parts[parts.length - 1] === 'https';
  }
  return Boolean(process.env.K_SERVICE);
}

function getSecurityHeaders(req, assetUrlPath = '') {
  const isHttps = isHttpsRequest(req);
  const cspParts = [
    "default-src 'self'",
    "script-src 'self' https://apis.google.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.googleusercontent.com",
    "font-src 'self'",
    "connect-src 'self' https://apis.google.com https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com",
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
    'Cross-Origin-Resource-Policy': CROSS_ORIGIN_PUBLIC_PATHS.has(assetUrlPath)
      ? 'cross-origin'
      : 'same-origin',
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
  if (!normalized.startsWith('/') || normalized === '/_headers') {
    return null;
  }
  if (normalized.includes('/.') && !ALLOWED_WELL_KNOWN_FILES.has(normalized)) {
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
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 1) {
          q = parsed;
        } else {
          q = 0;
        }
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
  const vParam = parsedUrl.searchParams.get('v');
  if (
    (asset.ext === '.css' || asset.ext === '.js' || asset.ext === '.mjs') &&
    vParam &&
    ((ACTIVE_ASSET_VERSION && vParam === ACTIVE_ASSET_VERSION) || vParam === asset.hash)
  ) {
    return 'public, max-age=31536000, immutable';
  }
  return 'public, max-age=3600';
}

function sendPlainError(res, req, statusCode, message, baseHeaders, extraHeaders = {}) {
  const body = Buffer.from(message, 'utf8');
  res.writeHead(statusCode, {
    ...baseHeaders,
    ...extraHeaders,
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
  });
  res.end(req.method === 'HEAD' ? undefined : body);
}

const server = http.createServer((req, res) => {
  const baseHeaders = getSecurityHeaders(req);
  const rawUrl = req.url;

  if (typeof rawUrl !== 'string' || !rawUrl.startsWith('/') || rawUrl.startsWith('//')) {
    sendPlainError(res, req, 400, 'Bad Request', baseHeaders);
    return;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl, 'http://localhost');
  } catch {
    sendPlainError(res, req, 400, 'Bad Request', baseHeaders);
    return;
  }

  if (parsedUrl.origin !== 'http://localhost') {
    sendPlainError(res, req, 400, 'Bad Request', baseHeaders);
    return;
  }

  const { pathname } = parsedUrl;

  if (req.method === 'TRACE') {
    sendPlainError(res, req, 405, 'Method Not Allowed', baseHeaders, { Allow: 'GET, HEAD' });
    return;
  }

  if (pathname === '/health') {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      sendPlainError(res, req, 405, 'Method Not Allowed', baseHeaders, { Allow: 'GET, HEAD' });
      return;
    }
    const body = JSON.stringify({ ok: true });
    res.writeHead(200, {
      ...baseHeaders,
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(body),
      'Cache-Control': 'no-store',
    });
    res.end(req.method === 'HEAD' ? undefined : body);
    return;
  }

  // Canonicalize raw Cloud Run *.run.app origin to primary custom domain; mark legacy domain noindex.
  const requestHost = String(req.headers.host || '').split(':')[0].trim().toLowerCase();
  if (process.env.K_SERVICE && requestHost.endsWith('.run.app')) {
    const location = `${CANONICAL_ORIGIN}${pathname}${parsedUrl.search}`;
    res.writeHead(308, {
      ...baseHeaders,
      Location: location,
      'Content-Length': 0,
      'Cache-Control': 'no-store',
    });
    res.end();
    return;
  }

  const extraHostHeaders = {};
  if (requestHost === 'ground-truth.cloud.run') {
    extraHostHeaders['X-Robots-Tag'] = 'noindex, follow';
  }

  // Optional AI endpoints are not active in static Cloud Run mode; return 404 JSON cleanly.
  if (pathname.startsWith('/api/')) {
    const body = JSON.stringify({ ok: false, error: 'ai_unavailable' });
    res.writeHead(404, {
      ...baseHeaders,
      ...extraHostHeaders,
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(body),
      'Cache-Control': 'no-store',
    });
    res.end(req.method === 'HEAD' ? undefined : body);
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendPlainError(res, req, 405, 'Method Not Allowed', baseHeaders, {
      ...extraHostHeaders,
      Allow: 'GET, HEAD',
    });
    return;
  }

  const asset = resolveStaticAsset(pathname);
  if (!asset) {
    sendPlainError(res, req, 404, 'Not Found', baseHeaders, extraHostHeaders);
    return;
  }

  const assetHeaders = getSecurityHeaders(req, asset.urlPath);
  const encoding = selectEncoding(req.headers['accept-encoding'], asset);
  const etag = encoding ? `"${asset.hash}-${encoding}"` : `"${asset.hash}"`;
  const cacheControl = getCacheControl(asset, parsedUrl);

  const responseHeaders = {
    ...assetHeaders,
    ...extraHostHeaders,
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
  responseHeaders['Accept-Ranges'] = 'none';
  res.writeHead(200, responseHeaders);

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  const stream = fs.createReadStream(asset.filePath);
  res.on('close', () => {
    if (!res.writableEnded) {
      stream.destroy();
    }
  });
  stream.on('error', (err) => {
    logStructured('ERROR', 'Error streaming static asset', {
      urlPath: asset.urlPath,
      error: err && err.code,
    });
    if (!res.headersSent) {
      sendPlainError(res, req, 500, 'Internal Server Error', assetHeaders);
    } else {
      res.destroy(err);
    }
  });
  stream.pipe(res);
});

server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;
server.requestTimeout = 30_000;

server.on('error', (err) => {
  logStructured('CRITICAL', 'HTTP server error', { error: err && err.code, detail: err && err.message });
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  const addr = server.address();
  const actualPort = addr && typeof addr === 'object' ? addr.port : PORT;
  const displayUrl = process.env.K_SERVICE ? `http://${HOST}:${actualPort}` : `http://localhost:${actualPort}`;
  console.log(`Cairn listening on ${displayUrl} (${STATIC_ASSETS.size} static assets preloaded)`);
});

function shutdown() {
  const forceTimer = setTimeout(() => process.exit(1), 8_000);
  forceTimer.unref();
  server.close(() => process.exit(0));
  if (typeof server.closeIdleConnections === 'function') {
    server.closeIdleConnections();
  }
}

process.on('uncaughtException', (err) => {
  logStructured('CRITICAL', 'Uncaught exception', { name: err && err.name, message: err && err.message });
  shutdown();
});

process.on('unhandledRejection', (reason) => {
  logStructured('ERROR', 'Unhandled rejection', {
    message: reason instanceof Error ? reason.message : String(reason),
  });
});

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
