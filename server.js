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
  
  if (cleanUrl.startsWith('/src/')) {
    filePath = path.join(__dirname, cleanUrl);
  }

  // Force index.html fallback for SPA routing
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(__dirname, 'dist', 'index.html');
  }

  let ext = path.extname(filePath);
  let contentType = 'text/html; charset=utf-8';
  
  if (ext === '.js' || ext === '.jsx' || cleanUrl.includes('.js') || cleanUrl.includes('/src/')) {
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

    if (filePath.endsWith('index.html')) {
      let html = data.toString();
      const assetsDir = path.join(__dirname, 'dist', 'assets');
      if (fs.existsSync(assetsDir)) {
        const files = fs.readdirSync(assetsDir);
        const jsFile = files.find(f => f.endsWith('.js'));
        if (jsFile) {
          // Rewrite script tag completely to point directly to the built bundle
          html = html.replace(/<script[^>]*src=["\x27][^"\x27]*main\.jsx["\x27][^>]*><\/script>/i, `<script type="module" crossorigin src="./assets/${jsFile}"></script>`);
          html = html.replace(/<script[^>]*src=["\x27]\/src\/main\.jsx["\x27][^>]*><\/script>/i, `<script type="module" crossorigin src="./assets/${jsFile}"></script>`);
        }
        const cssFile = files.find(f => f.endsWith('.css'));
        if (cssFile && !html.includes(cssFile)) {
          html = html.replace('</head>', `<link rel="stylesheet" crossorigin href="./assets/${cssFile}">\n</head>`);
        }
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Access-Control-Allow-Origin': '*' });
      res.end(html);
      return;
    }

    res.writeHead(200, { 
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(data);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Pure HTTP SPA server running on port ${PORT}`);
});
