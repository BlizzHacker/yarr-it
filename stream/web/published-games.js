const status = document.querySelector('#games-status');
const list = document.querySelector('#published-games');

function publicURL(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value, location.href);
    const local = url.origin === location.origin && url.protocol === location.protocol;
    if ((local || url.protocol === 'https:') && !url.username && !url.password) return url.href;
  } catch {
    return null;
  }
  return null;
}

function gameCard(entry) {
  if (!entry || typeof entry.title !== 'string' || !entry.title.trim()) return null;
  const play = publicURL(entry.play);
  const download = publicURL(entry.download);
  if (!play && !download) return null;

  const card = document.createElement('li');
  const title = document.createElement('h2');
  title.textContent = entry.title;
  card.append(title);
  if (typeof entry.platform === 'string' && entry.platform.trim()) {
    const platform = document.createElement('p');
    platform.textContent = entry.platform;
    card.append(platform);
  }
  for (const [label, href] of [['Play or stream', play], ['Download', download]]) {
    if (!href) continue;
    const link = document.createElement('a');
    link.href = href;
    if (label === 'Download' && new URL(href).origin === location.origin) link.download = '';
    link.textContent = label;
    link.setAttribute('aria-label', label + ' ' + entry.title);
    card.append(link);
  }
  return card;
}

async function load() {
  const response = await fetch('./published-games.json', { credentials: 'omit', redirect: 'error' });
  if (response.status === 404 || (response.ok && response.headers.get("Content-Type")?.startsWith("text/html"))) {
    status.textContent = 'No games have been published on this site yet.';
    return;
  }
  if (!response.ok) throw new Error('Could not load the published catalog');
  const entries = await response.json();
  if (!Array.isArray(entries)) throw new Error('Expected a list of published games');
  const cards = [];
  for (const entry of entries) {
    const card = gameCard(entry);
    if (card) cards.push(card);
    if (cards.length === 500) break;
  }
  list.replaceChildren(...cards);
  status.textContent = list.children.length ? '' : 'No games have been published on this site yet.';
}

load().catch(() => { status.textContent = 'The game catalog is unavailable right now.'; });
