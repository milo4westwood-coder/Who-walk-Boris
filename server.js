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

// Слоты на сегодня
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

// Запись в слот
app.post('/api/bookings', (req, res) => {
  const slot = req.body?.slot;
  const fullName = String(req.body?.fullName ?? '').trim();

  if (!SLOTS.includes(slot)) {
    return res.status(400).json({ error: 'Такого слота нет' });
  }
  if (!fullName) {
    return res.status(400).json({ error: 'Введите ФИО' });
  }
  if (fullName.length > 100) {
    return res.status(400).json({ error: 'ФИО слишком длинное (максимум 100 символов)' });
  }

  const date = today();

  try {
    db.prepare('INSERT INTO bookings (date, slot, full_name) VALUES (?, ?, ?)')
      .run(date, slot, fullName);
    return res.status(201).json({ ok: true });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      const row = db
        .prepare('SELECT full_name FROM bookings WHERE date = ? AND slot = ?')
        .get(date, slot);
      return res.status(409).json({ error: `Слот ${slot} уже занят: ${row.full_name}` });
    }
    console.error(err);
    return res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.listen(PORT, (err) => {
  if (err) {
    console.error('Не удалось запустить сервер:', err.message);
    process.exit(1);
  }
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});