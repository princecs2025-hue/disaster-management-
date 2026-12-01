const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const os = require('os');

function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

async function main() {
  const localIp = getLocalIp();
  // Permanent Global Gofile & Cloudflare CDN Download Links
  const gofileUrl = 'https://gofile.io/d/FwVLUI3A';
  const cloudflareDirectApk = 'https://magnificent-kai-slide-northeast.trycloudflare.com/tripsafe.apk';
  const webPageUrl = gofileUrl;
  const localPageUrl = `http://${localIp}:3000/download.html`;
  const localApkUrl = `http://${localIp}:3000/tripsafe.apk`;
  const localWebUrl = `http://${localIp}:3000/`;

  console.log(`[QR] Permanent Gofile Link: ${gofileUrl}`);
  console.log(`[QR] Direct CDN APK Link: ${cloudflareDirectApk}`);
  console.log(`[QR] Local Wi-Fi APK Link: ${localApkUrl}`);

  // 1. Generate QR Code pointing to permanent Gofile download page (Works anywhere, anytime)
  await QRCode.toFile(path.join(__dirname, 'qr_gofile.png'), gofileUrl, {
    width: 500,
    margin: 2,
    color: { dark: '#000000', light: '#ffffff' }
  });

  // 2. Generate QR Code pointing to direct 1-tap download
  await QRCode.toFile(path.join(__dirname, 'qr_permanent_direct.png'), gofileUrl, {
    width: 500,
    margin: 2,
    color: { dark: '#000000', light: '#ffffff' }
  });

  await QRCode.toFile(path.join(__dirname, 'qr_apk_direct.png'), cloudflareDirectApk, {
    width: 500,
    margin: 2,
    color: { dark: '#000000', light: '#ffffff' }
  });

  await QRCode.toFile(path.join(__dirname, 'qr_download.png'), gofileUrl, {
    width: 400,
    margin: 2,
    color: { dark: '#000000', light: '#ffffff' }
  });

  // Copy to www
  const wwwDir = path.join(__dirname, 'www');
  if (fs.existsSync(wwwDir)) {
    fs.copyFileSync(path.join(__dirname, 'qr_permanent_direct.png'), path.join(wwwDir, 'qr_permanent_direct.png'));
    fs.copyFileSync(path.join(__dirname, 'qr_apk_direct.png'), path.join(wwwDir, 'qr_apk_direct.png'));
    fs.copyFileSync(path.join(__dirname, 'qr_download.png'), path.join(wwwDir, 'qr_download.png'));
  }

  // Copy to artifact directory
  const artifactDir = 'C:\\Users\\acer\\.gemini\\antigravity\\brain\\8313ba9d-6e60-4d29-bd71-43bb58702d2e';
  if (fs.existsSync(artifactDir)) {
    fs.copyFileSync(path.join(__dirname, 'qr_permanent_direct.png'), path.join(artifactDir, 'qr_permanent_direct.png'));
    fs.copyFileSync(path.join(__dirname, 'qr_apk_direct.png'), path.join(artifactDir, 'qr_apk_direct.png'));
    fs.copyFileSync(path.join(__dirname, 'qr_download.png'), path.join(artifactDir, 'qr_download.png'));
    console.log('[QR] Copied QR codes to artifacts directory!');
  }

  // Update download_links.txt
  const textContent = `===============================================================
📱 TRIPSAFE ANDROID APP - DIRECT CLOUDFLARE CDN & LOCAL DOWNLOAD
===============================================================

⭐ 1. ACTIVE DIRECT 1-TAP APK DOWNLOAD LINK (WORKS ON 4G/5G/WI-FI ANYWHERE):
   ------------------------------------------------------------
   👉 Direct APK One-Tap Download:
      ${cloudflareDirectApk}

   👉 Web Download Page:
      ${webPageUrl}

2. ULTRA-FAST LOCAL WI-FI / HOTSPOT LINKS (When on same network):
   ------------------------------------------------------------
   👉 Direct APK Download:             ${localApkUrl}
   👉 Download Portal (with guides):   ${localPageUrl}
   👉 Web App:                         http://${localIp}:3000/

3. QR CODE FILES GENERATED:
   ------------------------------------------------------------
   - qr_permanent_direct.png  (Direct 1-tap APK download on phone)
   - qr_download.png          (Web download page)
===============================================================
`;
  fs.writeFileSync(path.join(__dirname, 'download_links.txt'), textContent, 'utf8');
  console.log('[QR] Updated download_links.txt');

  const stringQR = await QRCode.toString(cloudflareDirectApk, { type: 'terminal', small: true });
  console.log('\n--- SCAN THIS QR CODE ON YOUR PHONE TO DOWNLOAD THE NEW APK: ---\n');
  console.log(stringQR);
}

main().catch(err => {
  console.error('Error generating QR codes:', err);
  process.exit(1);
});
