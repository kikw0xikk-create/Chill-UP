const UI_ICONS = {
  book: '<path d="M12 5c-2-2-5-3-9-2v16c4-1 7 0 9 2 2-2 5-3 9-2V3c-4-1-7 0-9 2Zm0 0v16"/><path d="M6 7h3m-3 4h3m6-4h3m-3 4h3"/>',
  heart:
    '<path d="M20.8 8.6c0 4.7-8.8 10-8.8 10S3.2 13.3 3.2 8.6a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z"/>',
  heartFilled:
    '<path fill="currentColor" d="M20.8 8.6c0 4.7-8.8 10-8.8 10S3.2 13.3 3.2 8.6a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z"/>',
  shield: '<path d="M12 3 21 6v5c0 5.2-4 8.7-9 10-5-1.3-9-4.8-9-10V6l9-3Z"/><path d="m8 12 3 3 5-6"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.3 2.7c-1.3.8-1.3 1.2-1.3 2.3m0 3h.01"/>',
  history: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M4 5v4h4"/>',
  deposit: '<rect x="3" y="12" width="18" height="9" rx="2"/><path d="M12 3v11m-4-4 4 4 4-4"/>',
  withdraw: '<rect x="3" y="12" width="18" height="9" rx="2"/><path d="M12 14V3m-4 4 4-4 4 4"/>',
  wallet: '<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18m-6 5h4v3h-4z"/>',
  palette:
    '<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.5 2 2 0 0 1 1.4-3.5H18c2 0 3-1.4 3-3a9 9 0 0 0-9-8Z"/><path d="M7.5 10h.01M10 6.5h.01m5 1h.01m3 3h.01"/>',
  image:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m3 17 6-5 4 4 3-3 5 4"/>',
  cases:
    '<rect x="3" y="8" width="18" height="13" rx="2.5"/><path d="M3 12h18M8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M10 12v3h4v-3"/>',
  snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4.5l3 3 3-3M9 19.5l3-3 3 3M5 10l4.1-1.1L8 4.8M16 19.2l-1.1-4.1L19 14M5 14l4.1 1.1L8 19.2M16 4.8l-1.1 4.1L19 10"/>',
  crystal: '<path d="m12 2 8 7-8 13L4 9l8-7Z M4 9h16M8 9l4 13 4-13M8 9l4-7 4 7"/>',
  spark: '<path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z"/>',
  dot: '<circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/>',
};
function uiIcon(name) {
  if (RASTER_ICONS[name])
    return (
      '<img class="ui-icon ui-' +
      name +
      ' icon-raster" src="media/icon-' +
      RASTER_ICONS[name] +
      '.webp?v=25" alt="" aria-hidden="true" decoding="async">'
    );
  return (
    '<svg class="ui-icon ui-' +
    name +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    UI_ICONS[name] +
    "</svg>"
  );
}
const RASTER_ICONS = { gram: "gram", star: "star" };
Object.assign(UI_ICONS, {
  game: '<path d="M7 6h10c3 0 4 3 5 10 0 3-2.6 4-4.5 2l-2.3-2.5H8.8L6.5 18C4.6 20 2 19 2 16 3 9 4 6 7 6Z"/><path d="M6 11h4m-2-2v4m7-1h.1m2.4-2h.1"/>',
  profile: '<circle cx="12" cy="8" r="4.25"/><path d="M4 21a8 7 0 0 1 16 0"/>',
  grid: '<rect x="3" y="3" width="8" height="8" rx="2.4"/><rect x="13" y="13" width="8" height="8" rx="2.4"/><rect x="3" y="13" width="8" height="8" rx="2.4"/><path d="M17 2q.6 4.5 5 5-4.4.5-5 5-.6-4.5-5-5 4.4-.5 5-5Z"/>',
  moon: '<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/><path d="M17 3v6m-3-3h6"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  pause: '<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  play: '<path fill="currentColor" d="M6 4v16l14-8Z"/>',
  external: '<path d="M6 18 18 6M7 6h11v11"/>',
  refresh: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
  telegram:
    '<path fill="currentColor" stroke="none" d="M21.9 4.8 19 19.2c-.2 1.1-.9 1.5-2 1l-6-4.4 6.1-7.1c.3-.4 0-.6-.4-.3l-9.2 6-5.2-1.6c-1.1-.3-1.2-1 .2-1.6l18-7c.9-.4 1.6-.1 1.4.6Z"/>',
});

const IP = {
  gift: '<rect x="3.5" y="8.5" width="17" height="4" rx="1.2"/><path d="M5 12.5v8h14v-8M12 8.5v12"/><path d="M12 8.5c-1-2.8-4.6-4.4-5.3-2.3-.6 1.8 2.6 2.3 5.3 2.3zM12 8.5c1-2.8 4.6-4.4 5.3-2.3.6 1.8-2.6 2.3-5.3 2.3z"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7L16 9.6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  heart:
    '<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.4 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  gem: '<path d="M7 4h10l4 5-9 11L3 9z"/><path d="M3 9h18M9.6 4 8.2 9 12 20l3.8-11-1.4-5"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="M9.8 4.8 12 7l2.2-2.2M9.8 19.2 12 17l2.2 2.2"/>',
  wallet:
    '<path d="M4 7.5h14.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2H16"/><circle cx="16.5" cy="13.5" r="1.2"/>',
};
Object.assign(UI_ICONS, {
  cases: IP.gift,
  wallet: IP.wallet,
  snow: IP.snow,
  heart: IP.heart,
  history: IP.clock,
  game: '<path d="M7 9h10a5 5 0 0 1 4.9 6l-.6 2.6a2.4 2.4 0 0 1-4.2 1L15.5 17h-7l-1.6 1.6a2.4 2.4 0 0 1-4.2-1L2.1 15A5 5 0 0 1 7 9Z"/><path d="M8 12v3M6.5 13.5h3M15.6 12.6h.01M17.6 14.6h.01"/>',
  profile: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
});
