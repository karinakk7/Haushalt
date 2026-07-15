renderNav('calendar');

let viewDate = new Date();
viewDate.setDate(1);

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const MONTH_NAMES = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
];

async function loadMonth() {
  const grid = document.getElementById('calGrid');
  const label = document.getElementById('monthLabel');
  label.textContent = `${MONTH_NAMES[viewDate.getMonth()]} ${viewDate.getFullYear()}`;

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const from = new Date(year, month, 1).toISOString().slice(0, 10);
  const to = new Date(year, month + 1, 1).toISOString().slice(0, 10);

  let events = [];
  try {
    events = await DB.getCalendarEvents(from, to);
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<p class="spinner-text">⚠ Verbindung zu Supabase fehlgeschlagen.</p>';
    return;
  }

  renderGrid(year, month, events);
  renderEventList(events);
}

function renderGrid(year, month, events) {
  const grid = document.getElementById('calGrid');
  const firstDay = new Date(year, month, 1);
  // Montag = 0 ... Sonntag = 6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = new Date().toISOString().slice(0, 10);

  const eventsByDay = {};
  events.forEach((e) => {
    const day = e.event_date;
    eventsByDay[day] = (eventsByDay[day] || []).concat(e);
  });

  let html = WEEKDAYS.map((w) => `<div class="cal-weekday">${w}</div>`).join('');

  for (let i = 0; i < startOffset; i++) html += '<div class="cal-day empty"></div>';

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isToday = dateStr === todayStr;
    const hasEvents = !!eventsByDay[dateStr];
    html += `
      <div class="cal-day ${isToday ? 'today' : ''}" title="${hasEvents ? eventsByDay[dateStr].map((e) => e.title).join(', ') : ''}">
        <div class="cal-day__num">${d}</div>
        ${hasEvents ? '<div class="cal-day__dot"></div>' : ''}
      </div>
    `;
  }

  grid.innerHTML = html;
}

function renderEventList(events) {
  const el = document.getElementById('eventList');
  if (events.length === 0) {
    el.innerHTML = '<p class="text-dim">Keine Termine in diesem Monat.</p>';
    return;
  }

  el.innerHTML = events
    .map((e) => {
      const d = new Date(e.event_date);
      const dateStr = d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
      return `
        <div class="event-row">
          <span class="event-row__date">${dateStr}</span>
          <span>${escapeHtml(e.title)}${e.notes ? ' — ' + escapeHtml(e.notes) : ''}</span>
          <button class="event-row__delete" data-id="${e.id}">🗑</button>
        </div>
      `;
    })
    .join('');

  el.querySelectorAll('.event-row__delete').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Termin wirklich löschen?')) return;
      await DB.deleteCalendarEvent(btn.dataset.id);
      loadMonth();
    });
  });
}

document.getElementById('prevMonth').addEventListener('click', () => {
  viewDate.setMonth(viewDate.getMonth() - 1);
  loadMonth();
});

document.getElementById('nextMonth').addEventListener('click', () => {
  viewDate.setMonth(viewDate.getMonth() + 1);
  loadMonth();
});

document.getElementById('eventForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('eventTitle').value.trim();
  const event_date = document.getElementById('eventDate').value;
  const notes = document.getElementById('eventNotes').value.trim();
  if (!title || !event_date) return;

  try {
    await DB.addCalendarEvent({ title, event_date, notes });
    e.target.reset();
    viewDate = new Date(event_date);
    viewDate.setDate(1);
    loadMonth();
  } catch (err) {
    console.error(err);
    alert('Fehler beim Speichern. Siehe Konsole.');
  }
});

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

loadMonth();
