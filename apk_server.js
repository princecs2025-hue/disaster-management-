const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8888;
const APK_PATH = path.join(__dirname, 'tripsafe.apk');

const server = http.createServer((req, res) => {
  if (req.url === '/tripsafe.apk') {
    const stat = fs.statSync(APK_PATH);
    res.writeHead(200, {
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Disposition': 'attachment; filename=tripsafe.apk',
      'Content-Length': stat.size
    });
    fs.createReadStream(APK_PATH).pipe(res);
  } else {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('<html><body style="text-align:center;padding:40px"><h1>TripSafe</h1><a href="/tripsafe.apk">Download APK</a></body></html>');
  }
});

server.listen(PORT, () => {
  console.log('APK server running on port ' + PORT);
});
