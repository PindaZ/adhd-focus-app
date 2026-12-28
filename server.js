import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Intercept ALL requests globally before express.static
app.use((req, res, next) => {
  const ext = path.extname(req.url);
  if (ext === '.js' || req.url.includes('.js') || req.url.includes('/src/') || req.url.includes('@vite')) {
    res.type('application/javascript; charset=utf-8');
  } else if (ext === '.css' || req.url.includes('.css')) {
    res.type('text/css; charset=utf-8');
  }
  next();
});

app.use(express.static(path.join(__dirname, 'dist')));
app.use('/src', express.static(path.join(__dirname, 'src')));

app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'dist', 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('Not found');
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
