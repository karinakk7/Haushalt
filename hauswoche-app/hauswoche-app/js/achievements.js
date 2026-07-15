renderNav('achievements');

async function init() {
  const year = currentYear();
  let characters, completions, claimed;

  try {
    [characters, completions, claimed] = await Promise.all([
      DB.getCharacters(),
      DB.getCompletionsForYear(year),
      DB.getClaimedMilestones(year),
    ]);
  } catch (err) {
    console.error(err);
    document.getElementById('tracks').innerHTML =
      '<p class="spinner-text">⚠ Verbindung zu Supabase fehlgeschlagen. Prüfe js/config.js.</p>';
    return;
  }

  if (characters.length < 2) {
    window.location.href = 'index.html';
    return;
  }

  const points = {};
  characters.forEach((c) => (points[c.id] = computePoints(completions, c.id)));
  const maxPoints = Math.max(...Object.values(points));
  const leaders = characters.filter((c) => points[c.id] === maxPoints && maxPoints > 0);
  const isSoleLeader = (c) => leaders.length === 1 && leaders[0].id === c.id;

  const nextAboveMax = (Math.floor(maxPoints / MILESTONE_STEP) + 1) * MILESTONE_STEP;
  const trackMax = Math.max(nextAboveMax, MILESTONE_STEP * 4);
  const milestoneList = [];
  for (let m = MILESTONE_STEP; m <= trackMax; m += MILESTONE_STEP) milestoneList.push(m);

  renderTracks(characters, points, trackMax, milestoneList, isSoleLeader);
  renderRewards(characters, points, milestoneList, claimed, year);
}

function renderTracks(characters, points, trackMax, milestoneList, isSoleLeader) {
  const el = document.getElementById('tracks');

  el.innerHTML = characters
    .map((c) => {
      const p = points[c.id];
      const fillPct = Math.min(100, (p / trackMax) * 100);
      return `
      <div class="track-panel ${isSoleLeader(c) ? 'track-panel--leader' : ''}">
        <div class="track-header">
          <img class="avatar" style="width:44px;height:44px;" src="${c.avatar_url || placeholderAvatar(c.slot)}" alt="" />
          <span class="track-header__name">${escapeHtml(c.gamertag)}</span>
          <span class="track-header__points">${p} Good Noodles</span>
          ${isSoleLeader(c) ? '<span class="crown">👑</span>' : ''}
        </div>
        <div class="track-road">
          <div class="track-road__fill" style="width:${fillPct}%"></div>
          ${milestoneList
            .map((m) => {
              const pos = (m / trackMax) * 100;
              const reached = p >= m;
              return `<div class="track-milestone ${reached ? 'reached' : ''}" style="left:${pos}%;">
                <div class="track-milestone__flag">${reached ? '🏁' : '🚩'}</div>
                <div class="track-milestone__label">${m}P<br>${(m / MILESTONE_STEP) * MILESTONE_EURO_PER_STEP}€</div>
              </div>`;
            })
            .join('')}
          <div class="track-marker" style="left:${fillPct}%;">🐧</div>
        </div>
      </div>
    `;
    })
    .join('');
}

function renderRewards(characters, points, milestoneList, claimed, year) {
  const el = document.getElementById('rewardsList');
  const rows = [];

  characters.forEach((achiever) => {
    const other = characters.find((c) => c.id !== achiever.id);
    milestoneList.forEach((m) => {
      if (points[achiever.id] >= m) {
        const euro = (m / MILESTONE_STEP) * MILESTONE_EURO_PER_STEP;
        const isClaimed = claimed.some((cl) => cl.character_id === achiever.id && cl.milestone === m);
        rows.push({ achiever, other, milestone: m, euro, isClaimed });
      }
    });
  });

  if (rows.length === 0) {
    el.innerHTML = '<p class="text-dim">Noch keine Meilensteine in diesem Jahr erreicht.</p>';
    return;
  }

  rows.sort((a, b) => b.milestone - a.milestone);

  el.innerHTML = rows
    .map(
      (r) => `
      <div class="reward-row">
        <span>🏅 <strong>${escapeHtml(r.achiever.gamertag)}</strong> hat ${r.milestone} Punkte geknackt — bekommt <strong>${r.euro}€</strong> von ${escapeHtml(r.other.gamertag)}</span>
        <button class="btn btn--sm reward-row__claim" data-char="${r.achiever.id}" data-milestone="${r.milestone}" ${r.isClaimed ? 'disabled' : ''}>
          ${r.isClaimed ? '✔ Ausgezahlt' : 'Als ausgezahlt markieren'}
        </button>
      </div>
    `
    )
    .join('');

  el.querySelectorAll('.reward-row__claim').forEach((btn) => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      try {
        await DB.claimMilestone({
          character_id: btn.dataset.char,
          milestone: parseInt(btn.dataset.milestone, 10),
          year,
        });
        btn.textContent = '✔ Ausgezahlt';
      } catch (err) {
        console.error(err);
        btn.disabled = false;
      }
    });
  });
}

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
