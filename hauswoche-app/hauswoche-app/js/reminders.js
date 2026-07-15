renderNav('reminders');

async function load() {
  const el = document.getElementById('reminderList');
  let reminders = [];
  try {
    reminders = await DB.getReminders();
  } catch (err) {
    console.error(err);
    el.innerHTML = '<p class="spinner-text">⚠ Verbindung zu Supabase fehlgeschlagen. Prüfe js/config.js.</p>';
    return;
  }

  if (reminders.length === 0) {
    el.innerHTML = '<p class="text-dim">Keine Reminder vorhanden.</p>';
    return;
  }

  const todayStr = new Date().toISOString().slice(0, 10);

  el.innerHTML = reminders
    .map((r) => {
      const overdue = r.due_date && r.due_date < todayStr && !r.is_done;
      const dateLabel = r.due_date
        ? new Date(r.due_date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
        : '';
      return `
        <div class="reminder-row ${r.is_done ? 'done' : ''}">
          <input type="checkbox" data-id="${r.id}" ${r.is_done ? 'checked' : ''} />
          <span class="reminder-row__text">${escapeHtml(r.text)}</span>
          ${dateLabel ? `<span class="reminder-row__date ${overdue ? 'overdue' : ''}">${dateLabel}</span>` : ''}
          <button class="reminder-row__delete" data-id="${r.id}">🗑</button>
        </div>
      `;
    })
    .join('');

  el.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', async () => {
      await DB.toggleReminder(cb.dataset.id, cb.checked);
      load();
    });
  });

  el.querySelectorAll('.reminder-row__delete').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await DB.deleteReminder(btn.dataset.id);
      load();
    });
  });
}

document.getElementById('reminderForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = document.getElementById('reminderText').value.trim();
  const due_date = document.getElementById('reminderDate').value;
  if (!text) return;
  try {
    await DB.addReminder({ text, due_date });
    e.target.reset();
    load();
  } catch (err) {
    console.error(err);
    alert('Fehler beim Hinzufügen. Siehe Konsole.');
  }
});

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

load();
