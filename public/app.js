const slotsEl = document.getElementById('slots');
const dateEl = document.getElementById('date');
const form = document.getElementById('booking-form');
const selectedTimeEl = document.getElementById('selected-time');
const nameInput = document.getElementById('fullName');
const messageEl = document.getElementById('message');

let selectedSlot = null;

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = 'message ' + type;
}

function clearMessage() {
  messageEl.textContent = '';
  messageEl.className = 'message';
}

function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

async function loadSlots() {
  try {
    const res = await fetch('/api/slots');
    if (!res.ok) throw new Error();
    const data = await res.json();
    dateEl.textContent = 'Сегодня: ' + formatDate(data.date);
    renderSlots(data.slots);
  } catch {
    showMessage('Не удалось загрузить слоты. Обновите страницу.', 'error');
  }
}

function renderSlots(slots) {
  slotsEl.replaceChildren();

  for (const s of slots) {
    const li = document.createElement('li');
    li.className = 'slot ' + (s.busy ? 'busy' : 'free');

    const time = document.createElement('span');
    time.className = 'time';
    time.textContent = s.time;

    const status = document.createElement('span');
    status.textContent = s.busy ? 'Занято: ' + s.fullName : 'Свободно';

    li.append(time, status);

    if (!s.busy) {
      if (s.time === selectedSlot) li.classList.add('selected');
      li.addEventListener('click', () => selectSlot(s.time));
    }
    slotsEl.append(li);
  }

  // Если выбранный слот за это время заняли, сбрасываем выбор
  if (selectedSlot && !slots.some((s) => s.time === selectedSlot && !s.busy)) {
    selectedSlot = null;
    form.classList.remove('visible');
  }
}

function selectSlot(time) {
  selectedSlot = time;
  selectedTimeEl.textContent = time;
  form.classList.add('visible');
  clearMessage();
  nameInput.focus();
  loadSlots();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fullName = nameInput.value.trim();
  if (!fullName) {
    showMessage('Введите ФИО', 'error');
    return;
  }

  try {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slot: selectedSlot, fullName }),
    });
    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      showMessage(`Вы записаны на ${selectedSlot}`, 'ok');
      nameInput.value = '';
      selectedSlot = null;
      form.classList.remove('visible');
    } else {
      showMessage(data.error || 'Не удалось записаться', 'error');
    }
  } catch {
    showMessage('Нет связи с сервером. Попробуйте ещё раз.', 'error');
  }

  await loadSlots();
});

loadSlots();
// ---------- Карточка последнего кормления ----------
const feedingLastEl = document.getElementById('feeding-last');
const feedingForm = document.getElementById('feeding-form');
const feedingName = document.getElementById('feeding-name');

function formatFedAt(s) {
  const [d, t] = s.split(' ');
  const [, m, dd] = d.split('-');
  return `${dd}.${m} в ${t.slice(0, 5)}`;
}

async function loadFeeding() {
  try {
    const res = await fetch('/api/feeding/last');
    if (!res.ok) throw new Error();
    const data = await res.json();
    feedingLastEl.textContent = data.last
      ? `${formatFedAt(data.last.fedAt)}, ${data.last.fullName}`
      : 'Пока не кормили';
  } catch {
    feedingLastEl.textContent = 'Не удалось загрузить';
  }
}

feedingForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fullName = feedingName.value.trim();
  if (!fullName) {
    showMessage('Введите ФИО того, кто покормил', 'error');
    return;
  }

  try {
    const res = await fetch('/api/feeding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      showMessage('Кормление отмечено', 'ok');
      feedingName.value = '';
    } else {
      showMessage(data.error || 'Не удалось отметить кормление', 'error');
    }
  } catch {
    showMessage('Нет связи с сервером. Попробуйте ещё раз.', 'error');
  }

  await loadFeeding();
});

loadFeeding();