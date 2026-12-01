const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 8080;
const BASE_DIR = __dirname;
const LOCAL_IP = '10.57.216.24';

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.apk': 'application/vnd.android.package-archive',
  '.zip': 'application/zip',
  '.webmanifest': 'application/manifest+json'
};

// 1. Create HTTP Server
const server = http.createServer((req, res) => {
  let reqPath = decodeURI(req.url.split('?')[0]);
  if (reqPath === '/' || reqPath === '/download') {
    reqPath = '/download.html';
  }

  const safePath = path.normalize(path.join(BASE_DIR, reqPath));
  if (!safePath.startsWith(BASE_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }

  fs.stat(safePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found: ' + reqPath);
      return;
    }

    const ext = path.extname(safePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const totalSize = stats.size;

    const headers = {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*'
    };

    if (ext === '.apk') {
      const filename = path.basename(safePath);
      headers['Content-Disposition'] = `attachment; filename="${filename}"`;
      headers['Cache-Control'] = 'no-cache';
    }

    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;

      if (start >= totalSize || end >= totalSize || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${totalSize}` });
        return res.end();
      }

      const chunkSize = end - start + 1;
      headers['Content-Range'] = `bytes ${start}-${end}/${totalSize}`;
      headers['Accept-Ranges'] = 'bytes';
      headers['Content-Length'] = chunkSize;

      res.writeHead(206, headers);
      fs.createReadStream(safePath, { start, end }).pipe(res);
    } else {
      headers['Content-Length'] = totalSize;
      headers['Accept-Ranges'] = 'bytes';
      res.writeHead(200, headers);
      fs.createReadStream(safePath).pipe(res);
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[SERVER] HTTP Server running on http://0.0.0.0:${PORT}`);
  console.log(`[WIFI] Local Network URL: http://${LOCAL_IP}:${PORT}/download.html`);
  console.log(`[WIFI] Local Direct APK: http://${LOCAL_IP}:${PORT}/tripsafe.apk`);

  // Write initial info
  updateLinksFile({
    localWifiPage: `http://${LOCAL_IP}:${PORT}/download.html`,
    localWifiApk: `http://${LOCAL_IP}:${PORT}/tripsafe.apk`,
    tunnelUrl: null
  });

  startTunnel();
});

let activeTunnelUrl = null;

function updateLinksFile(data) {
  const content = `TRIPSAFE ANDROID DOWNLOAD LINKS
=================================

1. FAST LOCAL WI-FI / HOTSPOT LINK (Phone & PC on same Wi-Fi):
   Download Page: ${data.localWifiPage}
   Direct APK:    ${data.localWifiApk}

2. ANYWHERE INTERNET LINK (Works on 4G / 5G / Mobile Data):
   Download Page: ${data.tunnelUrl ? data.tunnelUrl + '/download.html' : 'Connecting...'}
   Direct APK:    ${data.tunnelUrl ? data.tunnelUrl + '/tripsafe.apk' : 'Connecting...'}

Note: Open the Download Page on your phone to see instructions and 1-tap download button.
`;
  fs.writeFileSync(path.join(BASE_DIR, 'download_links.txt'), content, 'utf8');
}

function startTunnel() {
  console.log('[TUNNEL] Starting SSH tunnel via localhost.run...');
  const ssh = spawn('ssh', [
    '-o', 'StrictHostKeyChecking=no',
    '-o', 'ServerAliveInterval=30',
    '-R', `80:localhost:${PORT}`,
    'nokey@localhost.run'
  ]);

  ssh.stdout.on('data', (data) => {
    const text = data.toString();
    console.log('[TUNNEL OUT]', text.trim());
    const match = text.match(/(https:\/\/[a-zA-Z0-9-]+\.(?:lhr\.life|localhost\.run))/);
    if (match) {
      activeTunnelUrl = match[1];
      console.log('====================================================');
      console.log('>>> PUBLIC TUNNEL URL ESTABLISHED <<<');
      console.log(`>>> ${activeTunnelUrl} <<<`);
      console.log('====================================================');
      updateLinksFile({
        localWifiPage: `http://${LOCAL_IP}:${PORT}/download.html`,
        localWifiApk: `http://${LOCAL_IP}:${PORT}/tripsafe.apk`,
        tunnelUrl: activeTunnelUrl
      });
    }
  });

  ssh.stderr.on('data', (data) => {
    const text = data.toString();
    const match = text.match(/(https:\/\/[a-zA-Z0-9-]+\.(?:lhr\.life|localhost\.run))/);
    if (match) {
      activeTunnelUrl = match[1];
      console.log('====================================================');
      console.log('>>> PUBLIC TUNNEL URL ESTABLISHED (from stderr) <<<');
      console.log(`>>> ${activeTunnelUrl} <<<`);
      console.log('====================================================');
      updateLinksFile({
        localWifiPage: `http://${LOCAL_IP}:${PORT}/download.html`,
        localWifiApk: `http://${LOCAL_IP}:${PORT}/tripsafe.apk`,
        tunnelUrl: activeTunnelUrl
      });
    }
  });

  ssh.on('close', (code) => {
    console.log(`[TUNNEL] SSH tunnel closed with code ${code}. Restarting in 5s...`);
    setTimeout(startTunnel, 5000);
  });
}
