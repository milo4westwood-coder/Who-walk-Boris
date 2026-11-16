const express = require('express');
const db = require('./db');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, (err) => {
  if (err) {
    console.error('Не удалось запустить сервер:', err.message);
    process.exit(1);
  }
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});
