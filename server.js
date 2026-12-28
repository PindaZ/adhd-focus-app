import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 3001;

const server = http.createServer((req, res) => {
  let cleanUrl = req.url.split('?')[0];
  
  // If browser is asking for built index or root, serve index.html
  let filePath = path.join(__dirname, 'dist', cleanUrl === '/' ? 'index.html' : cleanUrl);
  
  // If requesting src files or anything else missing from dist, fallback to index.html for SPA router
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(__dirname, 'dist', 'index.html');
  }

  let ext = path.extname(filePath);
  let contentType = 'text/html; charset=utf-8';
  
  if (ext === '.js' || ext === '.jsx' || cleanUrl.includes('.js')) {
    contentType = 'application/javascript; charset=utf-8';
  } else if (ext === '.css' || cleanUrl.includes('.css')) {
    contentType = 'text/css; charset=utf-8';
  } else if (ext === '.svg') {
    contentType = 'image/svg+xml';
  } else if (ext === '.json') {
    contentType = 'application/json';
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }

    res.writeHead(200, { 
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(data);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Pure HTTP SPA server running on port ${PORT}`);
});
