const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const LOCAL_IP = '10.57.216.24';
let activeTunnelUrl = null;

function updateLinksFile(tunnelUrl) {
  const content = `===============================================================
📱 TRIPSAFE ANDROID APP - DOWNLOAD LINKS & ACCESS
===============================================================

⭐ 1. PERMANENT 24/7 DIRECT DOWNLOAD LINK (WORKS EVERYWHERE & ANYTIME):
   ------------------------------------------------------------
   👉 Direct APK One-Tap Download:
      https://files.catbox.moe/vyol0b.apk

   - Works 24/7 worldwide on 4G, 5G, or any Wi-Fi.
   - PC / laptop / local server does NOT need to be turned on.
   - High-speed CDN direct stream with zero waiting or ads.

2. FAST LOCAL WI-FI / HOTSPOT LINKS (When PC server is running):
   ------------------------------------------------------------
   👉 Direct APK 1-Tap Download:        http://${LOCAL_IP}:${PORT}/tripsafe.apk
   👉 Download Page (with QR & Guide):  http://${LOCAL_IP}:${PORT}/download.html
   👉 Live Web App Hub:                 http://${LOCAL_IP}:${PORT}/

3. PUBLIC TUNNEL (ACTIVE RUNNING SESSION):
   ------------------------------------------------------------
   👉 Direct APK 1-Tap Download:        ${tunnelUrl ? tunnelUrl + '/tripsafe.apk' : 'Connecting...'}
   👉 Download Page:                    ${tunnelUrl ? tunnelUrl + '/download.html' : 'Connecting...'}
   👉 Live Web App Hub:                 ${tunnelUrl ? tunnelUrl + '/' : 'Connecting...'}

4. LOCALHOST (ON THIS COMPUTER):
   ------------------------------------------------------------
   👉 Direct APK Download:              http://localhost:${PORT}/tripsafe.apk
   👉 Web App:                          http://localhost:${PORT}/

5. SMARTPHONE DIRECT DOWNLOAD INSTRUCTIONS:
   ------------------------------------------------------------
   - Open Chrome / Browser on your phone.
   - Enter the Permanent Direct APK link above or scan the QR code.
   - Tap 'Download anyway' if prompted by Android.
   - Tap 'Open' and then 'Install'.
===============================================================
`;
  try {
    fs.writeFileSync(path.join(__dirname, 'download_links.txt'), content, 'utf8');
  } catch (e) {
    console.error('Error writing download_links.txt:', e);
  }
}

function startTunnel() {
  console.log('[TUNNEL] Connecting to localhost.run for port 3000...');
  const ssh = spawn('ssh', [
    '-o', 'StrictHostKeyChecking=no',
    '-o', 'ServerAliveInterval=30',
    '-R', `80:127.0.0.1:${PORT}`,
    'nokey@localhost.run'
  ]);

  const handleData = (data) => {
    const text = data.toString();
    console.log('[TUNNEL]', text.trim());
    const match = text.match(/(https:\/\/[a-zA-Z0-9-]+\.(?:lhr\.life|localhost\.run))/);
    if (match) {
      activeTunnelUrl = match[1];
      console.log('====================================================');
      console.log('>>> PUBLIC TUNNEL URL ESTABLISHED <<<');
      console.log(`>>> ${activeTunnelUrl} <<<`);
      console.log(`>>> Direct APK: ${activeTunnelUrl}/tripsafe.apk <<<`);
      console.log('====================================================');
      updateLinksFile(activeTunnelUrl);
    }
  };

  ssh.stdout.on('data', handleData);
  ssh.stderr.on('data', handleData);

  ssh.on('close', (code) => {
    console.log(`[TUNNEL] Closed with code ${code}. Reconnecting in 5s...`);
    setTimeout(startTunnel, 5000);
  });
}

startTunnel();
