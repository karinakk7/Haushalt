const SLOTS = [1, 2];

async function init() {
  const slotsEl = document.getElementById('slots');
  const startBtn = document.getElementById('startBtn');
  slotsEl.innerHTML = '<p class="spinner-text">LADE CHARAKTERE...</p>';

  let characters = [];
  try {
    characters = await DB.getCharacters();
  } catch (err) {
    slotsEl.innerHTML = `<p class="spinner-text">⚠ Verbindung zu Supabase fehlgeschlagen.<br>Prüfe js/config.js.</p>`;
    console.error(err);
    return;
  }

  slotsEl.innerHTML = '';

  SLOTS.forEach((slot) => {
    const existing = characters.find((c) => c.slot === slot);
    if (existing) {
      slotsEl.appendChild(renderCard(existing));
    } else {
      slotsEl.appendChild(renderForm(slot));
    }
  });

  startBtn.disabled = characters.length < SLOTS.length;
  startBtn.addEventListener('click', () => {
    window.location.href = 'game.html';
  });
}

function renderCard(character) {
  const tpl = document.getElementById('tpl-card').content.cloneNode(true);
  const wrapper = tpl.querySelector('.char-card');
  wrapper.querySelector('.slot-num').textContent = character.slot;
  wrapper.querySelector('.char-card__name').textContent = character.gamertag;
  const img = wrapper.querySelector('.char-card__avatar');
  img.src = character.avatar_url || placeholderAvatar(character.slot);
  return wrapper;
}

function renderForm(slot) {
  const tpl = document.getElementById('tpl-form').content.cloneNode(true);
  const form = tpl.querySelector('.char-form');
  form.dataset.slot = slot;
  form.querySelector('.slot-heading').textContent = `NEUER CHARAKTER — SLOT ${slot}`;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = form.querySelector('.form-status');
    const submitBtn = form.querySelector('button[type="submit"]');
    const gamertag = form.gamertag.value.trim();
    const file = form.avatar.files[0];

    if (!gamertag) return;

    submitBtn.disabled = true;
    status.textContent = 'Speichere...';

    try {
      let avatar_url = null;
      if (file) {
        status.textContent = 'Lade Bild hoch...';
        avatar_url = await DB.uploadAvatar(file, slot);
      }
      await DB.upsertCharacter({ slot, gamertag, avatar_url });
      status.textContent = 'Charakter erstellt! ✔';
      await init(); // neu laden
    } catch (err) {
      console.error(err);
      status.textContent = 'Fehler beim Speichern. Siehe Konsole.';
      submitBtn.disabled = false;
    }
  });

  return form;
}

function placeholderAvatar(slot) {
  const color = slot === 1 ? '3ec9d6' : 'e94560';
  return `https://api.dicebear.com/7.x/pixel-art/svg?seed=slot${slot}&backgroundColor=${color}`;
}

init();
