import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 3001;

const server = http.createServer((req, res) => {
  let filePath = path.join(__dirname, 'dist', req.url === '/' ? 'index.html' : req.url);
  
  // If requesting src files directly
  if (req.url.startsWith('/src/')) {
    filePath = path.join(__dirname, req.url);
  }

  fs.stat(filePath, (err, stats) => {
    if (err || stats.isDirectory()) {
      // SPA fallback to index.html
      filePath = path.join(__dirname, 'dist', 'index.html');
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end('Server Error');
        return;
      }

      let ext = path.extname(filePath);
      let contentType = 'text/html';
      if (ext === '.js' || ext === '.jsx') {
        contentType = 'application/javascript; charset=utf-8';
      } else if (ext === '.css') {
        contentType = 'text/css; charset=utf-8';
      } else if (ext === '.svg') {
        contentType = 'image/svg+xml';
      } else if (ext === '.json') {
        contentType = 'application/json';
      }

      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Pure HTTP server running on port ${PORT}`);
});
