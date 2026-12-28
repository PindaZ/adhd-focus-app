import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Absolutely override res.setHeader and res.type globally
app.use((req, res, next) => {
  const originalSetHeader = res.setHeader;
  res.setHeader = function (name, value) {
    if (name.toLowerCase() === 'content-type' && (req.url.includes('.js') || req.url.includes('.jsx') || req.url.includes('/src/'))) {
      return originalSetHeader.call(this, name, 'application/javascript; charset=utf-8');
    }
    return originalSetHeader.call(this, name, value);
  };
  
  if (req.url.includes('.js') || req.url.includes('.jsx') || req.url.includes('/src/')) {
    res.type('application/javascript; charset=utf-8');
  }
  next();
});

app.use(express.static(path.join(__dirname, 'dist'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js') || filePath.endsWith('.jsx')) {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    }
  }
}));

app.use('/src', express.static(path.join(__dirname, 'src'), {
  setHeaders: (res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  }
}));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
