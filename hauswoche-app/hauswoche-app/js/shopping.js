renderNav('shopping');

async function load() {
  const el = document.getElementById('itemList');
  let items = [];
  try {
    items = await DB.getShoppingItems();
  } catch (err) {
    console.error(err);
    el.innerHTML = '<p class="spinner-text">⚠ Verbindung zu Supabase fehlgeschlagen. Prüfe js/config.js.</p>';
    return;
  }

  if (items.length === 0) {
    el.innerHTML = '<p class="text-dim">Die Einkaufsliste ist leer.</p>';
    return;
  }

  el.innerHTML = items
    .map(
      (i) => `
      <div class="item-row ${i.is_checked ? 'checked' : ''}">
        <input type="checkbox" data-id="${i.id}" ${i.is_checked ? 'checked' : ''} />
        <span class="item-row__text">${escapeHtml(i.text)}</span>
        <button class="item-row__delete" data-id="${i.id}">🗑</button>
      </div>
    `
    )
    .join('');

  el.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', async () => {
      await DB.toggleShoppingItem(cb.dataset.id, cb.checked);
      load();
    });
  });

  el.querySelectorAll('.item-row__delete').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await DB.deleteShoppingItem(btn.dataset.id);
      load();
    });
  });
}

document.getElementById('itemForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('itemText');
  const text = input.value.trim();
  if (!text) return;
  try {
    await DB.addShoppingItem(text);
    input.value = '';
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
