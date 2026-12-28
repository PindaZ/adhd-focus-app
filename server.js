import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 3001;

const server = http.createServer((req, res) => {
  let cleanUrl = req.url.split('?')[0];
  let filePath = path.join(__dirname, 'dist', cleanUrl === '/' ? 'index.html' : cleanUrl);
  
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(__dirname, 'dist', 'index.html');
  }

  // Force index.html to never be cached as wrong type, but allow assets
  let ext = path.extname(filePath);
  let contentType = 'text/html';
  if (ext === '.js' || ext === '.jsx' || cleanUrl.includes('/assets/')) {
    contentType = 'application/javascript; charset=utf-8';
  } else if (ext === '.css') {
    contentType = 'text/css; charset=utf-8';
  } else if (ext === '.svg') {
    contentType = 'image/svg+xml';
  } else if (ext === '.json') {
    contentType = 'application/json';
  }

  // If URL explicitly requests an asset that doesn't exist, fallback to index.html for SPA router
  fs.readFile(filePath, (err, data) => {
    if (err) {
      fs.readFile(path.join(__dirname, 'dist', 'index.html'), (err2, indexData) => {
        if (err2) {
          res.writeHead(500);
          res.end('Server Error');
        } else {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(indexData);
        }
      });
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Pure HTTP SPA server running on port ${PORT}`);
});
