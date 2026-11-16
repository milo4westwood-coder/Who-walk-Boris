const express = require('express');
const db = require('./db');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const SLOTS = ['08:00', '11:00', '14:00', '17:00', '20:00'];

// Сегодняшняя дата по часам сервера в формате ГГГГ-ММ-ДД
function today() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});
app.get('/api/slots', (req, res) => {
  const date = today();
  const rows = db
    .prepare('SELECT slot, full_name FROM bookings WHERE date = ?')
    .all(date);
  const busy = new Map(rows.map((r) => [r.slot, r.full_name]));

  res.json({
    date,
    slots: SLOTS.map((time) => ({
      time,
      busy: busy.has(time),
      fullName: busy.get(time) || null,
    })),
  });
});

app.listen(PORT, (err) => {
  if (err) {
    console.error('Не удалось запустить сервер:', err.message);
    process.exit(1);
  }
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});
