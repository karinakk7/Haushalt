// ==========================================================
// Rendert die Top-Navigation und markiert die aktive Seite.
// Erwartet ein <div id="gamenav"></div> im HTML.
// ==========================================================
function renderNav(activePage) {
  const links = [
    { id: 'game', href: 'game.html', label: '🎮 Spiel' },
    { id: 'achievements', href: 'achievements.html', label: '🏆 Erfolge' },
    { id: 'calendar', href: 'calendar.html', label: '📅 Kalender' },
    { id: 'shopping', href: 'shopping.html', label: '🛒 Einkauf' },
    { id: 'reminders', href: 'reminders.html', label: '🔔 Reminder' },
  ];

  const nav = document.getElementById('gamenav');
  if (!nav) return;

  nav.innerHTML = `
    <span class="gamenav__brand">HAUSHALTS-QUEST</span>
    ${links
      .map(
        (l) => `<a class="gamenav__link${l.id === activePage ? ' active' : ''}" href="${l.href}">${l.label}</a>`
      )
      .join('')}
  `;
}
