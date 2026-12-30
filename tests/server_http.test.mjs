import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

function rawRequest(port, reqPath, { method = 'GET', headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: reqPath,
        method,
        headers,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks),
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

describe('server.js HTTP, compression, ETag/304, security headers & SEO', () => {
  let port;
  let proc;

  before(async () => {
    port = await getFreePort();
    proc = spawn(process.execPath, [path.join(rootDir, 'server.js')], {
      cwd: rootDir,
      env: { ...process.env, PORT: String(port) },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Timed out waiting for server.js to start'));
      }, 10000);

      let stderr = '';
      proc.stderr.on('data', (d) => {
        stderr += d.toString();
      });
      proc.stdout.on('data', (d) => {
        if (d.toString().includes('Cairn listening on')) {
          clearTimeout(timeout);
          resolve();
        }
      });
      proc.on('exit', (code) => {
        clearTimeout(timeout);
        reject(new Error(`server.js exited prematurely with code ${code}: ${stderr}`));
      });
    });
  });

  after(async () => {
    if (!proc || proc.killed) return;
    await new Promise((resolve) => {
      proc.once('exit', resolve);
      proc.kill('SIGTERM');
      setTimeout(() => {
        if (!proc.killed) proc.kill('SIGKILL');
        resolve();
      }, 3000);
    });
  });

  it('serves GET/HEAD /health cleanly and rejects POST /health with 405', async () => {
    const getRes = await rawRequest(port, '/health');
    assert.equal(getRes.status, 200);
    assert.equal(getRes.headers['content-type'], 'application/json; charset=utf-8');
    assert.equal(getRes.headers['cache-control'], 'no-store');
    assert.deepEqual(JSON.parse(getRes.body.toString('utf8')), { ok: true });

    const headRes = await rawRequest(port, '/health', { method: 'HEAD' });
    assert.equal(headRes.status, 200);
    assert.equal(Number(headRes.headers['content-length']), Buffer.byteLength('{"ok":true}'));
    assert.equal(headRes.body.length, 0);

    const postRes = await rawRequest(port, '/health', { method: 'POST' });
    assert.equal(postRes.status, 405);
    assert.equal(postRes.headers.allow, 'GET, HEAD');
  });

  it('returns 404 JSON no-store for /api/* and 405 for non-GET/HEAD on static paths', async () => {
    for (const method of ['GET', 'POST']) {
      const res = await rawRequest(port, '/api/coach', { method });
      assert.equal(res.status, 404);
      assert.equal(res.headers['content-type'], 'application/json; charset=utf-8');
      assert.equal(res.headers['cache-control'], 'no-store');
      assert.deepEqual(JSON.parse(res.body.toString('utf8')), {
        ok: false,
        error: 'ai_unavailable',
      });
    }

    const postStatic = await rawRequest(port, '/', { method: 'POST' });
    assert.equal(postStatic.status, 405);
    assert.equal(postStatic.headers.allow, 'GET, HEAD');
  });

  it('negotiates Brotli, Gzip, identity, q-values, wildcard, and omits Vary on uncompressed files', async () => {
    const rawHtml = fs.readFileSync(path.join(publicDir, 'index.html'));

    const brRes = await rawRequest(port, '/', {
      headers: { 'Accept-Encoding': 'br, gzip' },
    });
    assert.equal(brRes.status, 200);
    assert.equal(brRes.headers['content-encoding'], 'br');
    assert.equal(brRes.headers.vary, 'Accept-Encoding');
    assert.match(brRes.headers.etag, /^"[a-f0-9]{16}-br"$/);
    assert.deepEqual(zlib.brotliDecompressSync(brRes.body), rawHtml);
    assert.ok(brRes.body.length < rawHtml.length);

    const gzRes = await rawRequest(port, '/', {
      headers: { 'Accept-Encoding': 'gzip' },
    });
    assert.equal(gzRes.status, 200);
    assert.equal(gzRes.headers['content-encoding'], 'gzip');
    assert.equal(gzRes.headers.vary, 'Accept-Encoding');
    assert.match(gzRes.headers.etag, /^"[a-f0-9]{16}-gzip"$/);
    assert.deepEqual(zlib.gunzipSync(gzRes.body), rawHtml);

    const qPreferGz = await rawRequest(port, '/', {
      headers: { 'Accept-Encoding': 'br;q=0.4, gzip;q=0.9' },
    });
    assert.equal(qPreferGz.headers['content-encoding'], 'gzip');

    const qDisableBr = await rawRequest(port, '/', {
      headers: { 'Accept-Encoding': 'br;q=0, gzip;q=1' },
    });
    assert.equal(qDisableBr.headers['content-encoding'], 'gzip');

    const wildcardRes = await rawRequest(port, '/', {
      headers: { 'Accept-Encoding': '*' },
    });
    assert.equal(wildcardRes.headers['content-encoding'], 'br');

    const identityRes = await rawRequest(port, '/', {
      headers: { 'Accept-Encoding': 'br;q=0, gzip;q=0' },
    });
    assert.equal(identityRes.headers['content-encoding'], undefined);
    assert.match(identityRes.headers.etag, /^"[a-f0-9]{16}"$/);
    assert.deepEqual(identityRes.body, rawHtml);

    // DEF-5: tiny uncompressed /robots.txt must NOT emit Vary: Accept-Encoding
    const robotsRes = await rawRequest(port, '/robots.txt', {
      headers: { 'Accept-Encoding': 'br, gzip' },
    });
    assert.equal(robotsRes.status, 200);
    assert.equal(robotsRes.headers['content-encoding'], undefined);
    assert.equal(robotsRes.headers.vary, undefined);
  });

  it('handles encoding-scoped ETags and conditional 304 (exact, weak, list, wildcard, mismatch)', async () => {
    const brRes = await rawRequest(port, '/', {
      headers: { 'Accept-Encoding': 'br, gzip' },
    });
    const brEtag = brRes.headers.etag;
    assert.ok(brEtag && brEtag.endsWith('-br"'));

    // Exact match -> 304, 0 bytes
    const exact = await rawRequest(port, '/', {
      headers: { 'Accept-Encoding': 'br, gzip', 'If-None-Match': brEtag },
    });
    assert.equal(exact.status, 304);
    assert.equal(exact.body.length, 0);

    // Weak ETag match -> 304, 0 bytes
    const weak = await rawRequest(port, '/', {
      headers: { 'Accept-Encoding': 'br, gzip', 'If-None-Match': `W/${brEtag}` },
    });
    assert.equal(weak.status, 304);
    assert.equal(weak.body.length, 0);

    // Multi-ETag list -> 304, 0 bytes
    const list = await rawRequest(port, '/', {
      headers: { 'Accept-Encoding': 'br, gzip', 'If-None-Match': `"deadbeef", ${brEtag}` },
    });
    assert.equal(list.status, 304);
    assert.equal(list.body.length, 0);

    // Wildcard -> 304, 0 bytes
    const star = await rawRequest(port, '/', {
      headers: { 'Accept-Encoding': 'br, gzip', 'If-None-Match': '*' },
    });
    assert.equal(star.status, 304);
    assert.equal(star.body.length, 0);

    // Encoding mismatch (-br ETag sent with gzip Accept-Encoding) -> 200 with -gzip ETag
    const mismatch = await rawRequest(port, '/', {
      headers: { 'Accept-Encoding': 'gzip', 'If-None-Match': brEtag },
    });
    assert.equal(mismatch.status, 200);
    assert.equal(mismatch.headers['content-encoding'], 'gzip');
    assert.match(mismatch.headers.etag, /-gzip"$/);
    assert.ok(mismatch.body.length > 0);
  });

  it('enforces the Cache-Control matrix across HTML, SW, versioned bundles, static assets, and API', async () => {
    const swSrc = fs.readFileSync(path.join(publicDir, 'sw.js'), 'utf8');
    const activeVer = swSrc.match(/const CACHE = ["']cairn-v(\d+)["']/)?.[1];
    assert.ok(activeVer, 'Could not read active cache version from public/sw.js');

    const checks = [
      ['/', 'no-cache'],
      ['/index.html', 'no-cache'],
      ['/privacy.html', 'no-cache'],
      ['/terms.html', 'no-cache'],
      ['/sw.js', 'no-cache'],
      [`/app.js?v=${activeVer}`, 'public, max-age=31536000, immutable'],
      [`/styles.css?v=${activeVer}`, 'public, max-age=31536000, immutable'],
      [`/assets/firebase-sync.js?v=${activeVer}`, 'public, max-age=31536000, immutable'],
      [`/assets/react-bits-islands.js?v=${activeVer}`, 'public, max-age=31536000, immutable'],
      [`/assets/react-bits-islands.css?v=${activeVer}`, 'public, max-age=31536000, immutable'],
      // CRN-26: arbitrary/stale ?v= query strings must NOT receive immutable caching
      ['/app.js?v=poison', 'public, max-age=3600'],
      ['/styles.css?v=999', 'public, max-age=3600'],
      ['/robots.txt', 'public, max-age=3600'],
      ['/sitemap.xml', 'public, max-age=3600'],
      ['/manifest.webmanifest', 'public, max-age=3600'],
      ['/og-image.png', 'public, max-age=3600'],
      ['/cairn-mark.svg', 'public, max-age=3600'],
      ['/third-party-licenses.txt', 'public, max-age=3600'],
      ['/.well-known/security.txt', 'public, max-age=3600'],
      ['/assets/sunlit-hero.jpg', 'public, max-age=3600'],
      ['/health', 'no-store'],
      ['/api/coach', 'no-store'],
    ];

    for (const [reqPath, expectedCc] of checks) {
      const res = await rawRequest(port, reqPath, { method: 'HEAD' });
      assert.equal(
        res.headers['cache-control'],
        expectedCc,
        `Cache-Control mismatch for ${reqPath}`
      );
    }
  });

  it('sets Firebase-compatible COOP/CSP/CORP, strips unused firebaseio.com, and conditional HSTS', async () => {
    const httpRes = await rawRequest(port, '/');
    assert.equal(httpRes.headers['cross-origin-opener-policy'], 'same-origin-allow-popups');
    assert.equal(httpRes.headers['cross-origin-resource-policy'], 'same-origin');
    assert.equal(httpRes.headers['x-frame-options'], 'DENY');
    assert.equal(httpRes.headers['x-content-type-options'], 'nosniff');
    assert.equal(httpRes.headers['referrer-policy'], 'strict-origin-when-cross-origin');
    assert.ok(httpRes.headers['permissions-policy']);
    assert.equal(httpRes.headers['strict-transport-security'], undefined);

    const ogRes = await rawRequest(port, '/og-image.png', { method: 'HEAD' });
    assert.equal(ogRes.headers['cross-origin-resource-policy'], 'cross-origin');
    assert.equal(ogRes.headers['accept-ranges'], 'none');

    const httpCsp = httpRes.headers['content-security-policy'];
    assert.ok(httpCsp, 'CSP header missing');
    assert.match(httpCsp, /script-src 'self' https:\/\/apis\.google\.com/);
    assert.match(httpCsp, /img-src 'self' data: blob: https:\/\/\*\.googleusercontent\.com/);
    assert.match(httpCsp, /connect-src [^;]*https:\/\/apis\.google\.com/);
    assert.match(httpCsp, /connect-src [^;]*https:\/\/firestore\.googleapis\.com/);
    assert.doesNotMatch(httpCsp, /firebaseio\.com/, 'Unused firebaseio.com must be removed from CSP');
    assert.match(httpCsp, /frame-src [^;]*https:\/\/iron-kite-85zxv\.firebaseapp\.com/);
    assert.match(httpCsp, /frame-src [^;]*https:\/\/accounts\.google\.com/);
    assert.match(httpCsp, /frame-src [^;]*https:\/\/apis\.google\.com/);
    assert.doesNotMatch(httpCsp, /upgrade-insecure-requests/);

    const httpsRes = await rawRequest(port, '/', {
      headers: { 'X-Forwarded-Proto': 'http, https' },
    });
    assert.equal(
      httpsRes.headers['strict-transport-security'],
      'max-age=31536000; includeSubDomains'
    );
    assert.match(httpsRes.headers['content-security-policy'], /upgrade-insecure-requests/);

    // TRACE rejected globally with 405
    const traceRes = await rawRequest(port, '/health', { method: 'TRACE' });
    assert.equal(traceRes.status, 405);
  });

  it('rejects path traversal, dotfiles, /_headers, malformed URIs, and protocol-relative // paths', async () => {
    const blocked404 = [
      '/../server.js',
      '/..%2fserver.js',
      '/%2e%2e/package.json',
      '/assets/../../server.js',
      '/_headers',
      '/.env',
      '/.git/HEAD',
      '/%E0%A4%A',
    ];
    for (const p of blocked404) {
      const res = await rawRequest(port, p);
      assert.equal(res.status, 404, `Expected 404 for ${p}, got ${res.status}`);
    }

    // CRN-27: protocol-relative paths must return 400 Bad Request, never 200 or redirect
    const protoRel = await rawRequest(port, '//evil.example/');
    assert.equal(protoRel.status, 400);
    assert.equal(protoRel.headers['cache-control'], 'no-store');
  });

  it('serves legal/security/SEO assets, manifest, OG image, and all 9 sunlit-*.jpg files with byte-exact parity', async () => {
    const files = [
      '/privacy.html',
      '/terms.html',
      '/third-party-licenses.txt',
      '/.well-known/security.txt',
      '/cairn-mark.svg',
      '/robots.txt',
      '/sitemap.xml',
      '/manifest.webmanifest',
      '/og-image.png',
      '/assets/sunlit-hero.jpg',
      '/assets/sunlit-fp2-hero.jpg',
      '/assets/sunlit-second-order-hero.jpg',
      '/assets/sunlit-so2-hero.jpg',
      '/assets/sunlit-systems-hero.jpg',
      '/assets/sunlit-sys2-hero.jpg',
      '/assets/sunlit-gt-hero.jpg',
      '/assets/sunlit-gt2-hero.jpg',
      '/assets/sunlit-apply.jpg',
    ];

    for (const urlPath of files) {
      const res = await rawRequest(port, urlPath, {
        headers: { 'Accept-Encoding': 'identity' },
      });
      assert.equal(res.status, 200, `Expected 200 for ${urlPath}`);
      const expected = fs.readFileSync(path.join(publicDir, urlPath.slice(1)));
      assert.deepEqual(res.body, expected, `Byte mismatch for ${urlPath}`);
    }
  });
});
