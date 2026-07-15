renderNav('game');

let characters = [];
let tasks = [];
let completions = [];

async function loadAll() {
  const year = currentYear();
  [characters, tasks, completions] = await Promise.all([
    DB.getCharacters(),
    DB.getTasks(),
    DB.getCompletionsForYear(year),
  ]);
}

async function init() {
  try {
    await loadAll();
  } catch (err) {
    console.error(err);
    document.getElementById('scoreboard').innerHTML =
      '<p class="spinner-text">⚠ Verbindung zu Supabase fehlgeschlagen. Prüfe js/config.js.</p>';
    return;
  }

  if (characters.length < 2) {
    window.location.href = 'index.html';
    return;
  }

  renderScoreboard();
  renderTaskActionList();
  renderLegend();
  renderActivityLog();
}

function renderScoreboard() {
  const el = document.getElementById('scoreboard');
  const points = characters.map((c) => computePoints(completions, c.id));
  const maxPoints = Math.max(...points);

  el.innerHTML = characters
    .map((c, i) => {
      const isLeader = points[i] === maxPoints && maxPoints > 0 && points.filter((p) => p === maxPoints).length === 1;
      return `
        <div class="score-card score-card--p${c.slot}">
          ${isLeader ? '<span class="score-card__crown">👑</span>' : ''}
          <img class="avatar" src="${c.avatar_url || placeholderAvatar(c.slot)}" alt="${c.gamertag}" />
          <div>
            <p class="score-card__name">${escapeHtml(c.gamertag)}</p>
            <p class="score-card__points">${points[i]} <span>Good Noodles</span></p>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderTaskActionList() {
  const el = document.getElementById('taskActionList');
  if (tasks.length === 0) {
    el.innerHTML = '<p class="text-dim">Noch keine Aufgaben. Füge unten in der Legende welche hinzu.</p>';
    return;
  }

  el.innerHTML = tasks
    .map(
      (t) => `
      <div class="task-row">
        <span class="task-row__name">${escapeHtml(t.name)}</span>
        <span class="task-row__points">${t.points} P</span>
        <div class="task-row__actions">
          ${characters
            .map(
              (c) =>
                `<button class="task-btn task-btn--p${c.slot}" data-task="${t.id}" data-char="${c.id}">✔ ${escapeHtml(c.gamertag)}</button>`
            )
            .join('')}
        </div>
      </div>
    `
    )
    .join('');

  el.querySelectorAll('.task-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const taskId = btn.dataset.task;
      const charId = btn.dataset.char;
      const task = tasks.find((t) => t.id === taskId);
      btn.disabled = true;
      try {
        await DB.addCompletion({
          character_id: charId,
          task_id: taskId,
          task_name: task.name,
          points: task.points,
        });
        await loadAll();
        renderScoreboard();
        renderActivityLog();
      } catch (err) {
        console.error(err);
        alert('Fehler beim Speichern. Siehe Konsole.');
      } finally {
        btn.disabled = false;
      }
    });
  });
}

function renderActivityLog() {
  const el = document.getElementById('activityLog');
  const recent = [...completions].reverse().slice(0, 15);

  if (recent.length === 0) {
    el.innerHTML = '<p class="text-dim">Noch keine Aktivitäten in diesem Jahr.</p>';
    return;
  }

  el.innerHTML = recent
    .map((c) => {
      const char = characters.find((ch) => ch.id === c.character_id);
      const date = new Date(c.completed_at);
      const dateStr = date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
      return `
        <div class="activity-item">
          <span>${dateStr} — ${escapeHtml(char ? char.gamertag : '?')} erledigte "${escapeHtml(c.task_name)}" (+${c.points})</span>
          <button class="activity-item__undo" data-id="${c.id}">rückgängig</button>
        </div>
      `;
    })
    .join('');

  el.querySelectorAll('.activity-item__undo').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Diesen Eintrag wirklich rückgängig machen?')) return;
      try {
        await DB.deleteCompletion(btn.dataset.id);
        await loadAll();
        renderScoreboard();
        renderActivityLog();
      } catch (err) {
        console.error(err);
      }
    });
  });
}

function renderLegend() {
  const tbody = document.querySelector('#legendTable tbody');
  tbody.innerHTML = tasks
    .map(
      (t) => `
      <tr>
        <td>${escapeHtml(t.name)}</td>
        <td>${t.points}</td>
        <td>${t.is_custom ? 'Sonderfall' : 'Basis'}</td>
        <td>${t.is_custom ? `<button class="legend-delete" data-id="${t.id}" title="Löschen">🗑</button>` : ''}</td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('.legend-delete').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Diese Aufgabe wirklich löschen?')) return;
      try {
        await DB.deleteTask(btn.dataset.id);
        await loadAll();
        renderTaskActionList();
        renderLegend();
      } catch (err) {
        console.error(err);
      }
    });
  });
}

document.getElementById('newTaskForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('newTaskName').value.trim();
  const points = parseInt(document.getElementById('newTaskPoints').value, 10);
  if (!name || !points) return;

  try {
    await DB.addTask({ name, points, is_custom: true });
    document.getElementById('newTaskForm').reset();
    await loadAll();
    renderTaskActionList();
    renderLegend();
  } catch (err) {
    console.error(err);
    alert('Fehler beim Hinzufügen. Siehe Konsole.');
  }
});

function placeholderAvatar(slot) {
  const color = slot === 1 ? '3ec9d6' : 'e94560';
  return `https://api.dicebear.com/7.x/pixel-art/svg?seed=slot${slot}&backgroundColor=${color}`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

init();
