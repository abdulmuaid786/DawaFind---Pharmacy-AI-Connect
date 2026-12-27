// Fictional packaging drawn in SVG. Only the site's own product IDs are used.
export function art(id) {
  const label = (x, y, size, str, c = '#14364a', weight = 800) =>
    `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-family="DM Sans,Arial" text-anchor="middle" font-weight="${weight}">${str}</text>`;
  const rect = (x, y, w, h, r, c) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const grad = (n, a, b, c) =>
    `<linearGradient id="${n}"><stop stop-color="${a}"/><stop offset=".32" stop-color="${b}"/><stop offset=".75" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  let pic = '';
  const white = 'url(#white)',
    shine = 'url(#shine)',
    teal = 'url(#teal)',
    navy = 'url(#navy)';
  if (id === 'thermo') {
    pic = `<g transform="rotate(-37 135 100)">
 <path fill="url(#tip)" d="M8 95h46v10H8a5 5 0 010-10"/>
 <path fill="${white}" stroke="#d4dfe5" d="M30 94Q80 90 111 81Q128 76 147 76H233Q257 76 257 100T233 124H147Q128 124 111 119Q80 110 30 106Z"/>
 <path fill="${navy}" d="M217 76H234Q259 76 259 100T234 124H217Z"/>
 ${rect(112, 82, 80, 36, 8, navy)}${rect(117, 86, 70, 28, 5, '#c3d6c9')}
 ${label(152, 106, 18, '36.6 °C', '#29423d', 650)}<circle cx="204" cy="100" r="8.5" fill="${teal}"/><path d="M204 95v5m-3-3a5 5 0 106 0" stroke="white" fill="none" stroke-width="1.3"/>
 </g>`;
  } else if (['orange', 'blue', 'multi'].includes(id)) {
    const [color, title, sub] =
      id === 'orange'
        ? ['#f27a10', 'Vitamin C', '500 mg']
        : id === 'blue'
          ? ['#0085b7', 'Vitamin D3', '30 capsules']
          : ['#822f92', 'Multi', 'Vitamins'];
    pic = `<g transform="rotate(7 135 100)"><path fill="url(#amber)" d="M96 40h78v9c0 11 17 5 17 27v94q0 14-14 14H93q-14 0-14-14V76c0-22 17-16 17-27Z"/>
 ${rect(88, 19, 94, 29, 6, white)}${rect(89, 21, 92, 23, 5, 'url(#ribs)')}${rect(79, 73, 112, 97, 3, '#fffdf4')}
 <path d="M79 128Q130 144 191 119V169Q135 178 79 169Z" fill="${color}"/>
 ${label(135, 91, 11, 'VitaPlus', '#005546')}${label(135, 112, 20, title, color)}${label(135, 126, 11, sub)}
 <circle cx="135" cy="151" r="17" fill="#fff" opacity=".9"/>${label(135, 158, 21, id === 'orange' ? 'C' : id === 'blue' ? 'D' : 'M', color)}${rect(79, 73, 112, 97, 3, shine)}</g>`;
  } else if (id === 'box' || id === 'gauze') {
    const c = id === 'box' ? '#1054a3' : '#328b85';
    pic = `<g transform="translate(27 48) rotate(-7 103 55)"><path fill="#b3cfe9" d="M0 0L24-10H210L188 0Z"/><path fill="#163c66" d="M188 0L210-10V100L188 113Z"/>${rect(0, 0, 188, 113, 1, '#fff')}
 <path d="M0 0H188V32Q100 51 0 34Z" fill="${c}"/>${label(63, 26, 22, 'FlexiCare', 'white')}
 ${label(63, 60, 16, id === 'box' ? 'Adhesive' : 'Sterile', c)}${label(63, 77, 16, id === 'box' ? 'Bandages' : 'Gauze Pads', c)}
 ${rect(0, 93, 188, 20, 0, c)}${label(42, 107, 10, id === 'box' ? '20 STRIPS' : '10 PADS', 'white')}
 <g transform="rotate(36 146 58)">${rect(128, 11, 36, 93, 16, '#e3a16a')}${rect(130, 12, 32, 90, 16, '#f6c28c')}${rect(132, 42, 28, 30, 5, '#ffe1b6')}${[23, 31, 83, 91].map((y) => [139, 146, 153].map((x) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#da975f"/>`).join('')).join('')}</g>${rect(0, 0, 188, 113, 0, shine)}</g>`;
  } else if (['pump', 'baby', 'wash'].includes(id)) {
    const a = id === 'baby' ? '#a25475' : '#047e76';
    pic = `<g transform="rotate(6 135 100)">${rect(125, 21, 20, 28, 4, white)}
 <path d="M115 28V16Q115 10 123 10H167L201 21V27L162 23H155V28Z" fill="${white}" stroke="#dbe6e8"/>
 ${rect(111, 34, 48, 22, 5, white)}${rect(111, 35, 48, 18, 6, 'url(#ribs)')}
 <path d="M112 55H158Q185 55 185 81V170Q185 188 168 188H102Q85 188 85 170V81Q85 55 112 55" fill="${id === 'baby' ? '#ffc7ce' : 'url(#aqua)'}" stroke="#ffffff" stroke-width="2"/>
 ${rect(90, 82, 90, 84, 14, '#fff')}${label(135, 103, 13, id === 'baby' ? 'LittleLeaf' : 'PureHands', a)}
 <path fill="${a}" d="M135 109q-22 27 0 28q22-1 0-28"/>${label(135, 154, 11, id === 'pump' ? 'Hand Sanitizer' : id === 'wash' ? 'Hand Wash' : 'Baby Lotion', a)}
 ${rect(85, 58, 100, 127, 22, shine)}</g>`;
  } else if (id === 'kit') {
    pic = `${rect(102, 23, 66, 45, 12, teal)}${rect(112, 33, 46, 30, 6, '#ecf7f5')}${rect(40, 49, 190, 120, 21, teal)}${rect(115, 45, 40, 12, 3, navy)}${rect(101, 97, 68, 23, 4, 'white')}${rect(124, 74, 23, 68, 4, 'white')}`;
  } else if (id === 'meter') {
    pic = `<g transform="rotate(26 135 100)">${rect(85, 22, 100, 163, 45, navy)}${rect(85, 16, 100, 157, 43, white)}${rect(94, 24, 82, 138, 38, teal)}${rect(100, 38, 70, 78, 14, '#142c36')}${label(135, 73, 25, '98', '#98fff2')}${label(135, 95, 14, 'SpO₂', '#fff')}<circle cx="135" cy="136" r="11" fill="white"/></g>`;
  } else {
    pic = `<g transform="rotate(-9 135 100)">${rect(27, 50, 216, 109, 18, '#ebafbb')}${rect(31, 48, 208, 101, 20, '#ffced4')}${rect(58, 63, 154, 71, 28, white)}${label(135, 96, 24, 'LittleLeaf', '#a25475')}${label(135, 115, 12, 'Baby Wipes')}</g>`;
  }
  // Namespace each paint server to keep repeated cards and dialogs independent.
  const svg = `<svg viewBox="0 0 270 205" aria-hidden="true">
 <defs>${grad('white', '#d5dee1', '#ffffff', '#c0cdd2')}${grad('shine', '#14212922', '#ffffff03', '#14212925')}${grad('amber', '#511d07', '#a8460c', '#501909')}${grad('tip', '#747a80', '#e7e7ee', '#5a6975')}${grad('teal', '#008b7e', '#17b39f', '#00705d')}${grad('navy', '#083f69', '#2d7dc0', '#0d4978')}${grad('aqua', '#5cbfb9', '#b0f5ed', '#52b1ae')}
 <pattern id="ribs" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="1.2" height="3" fill="#000" opacity=".1"/></pattern></defs>
 <g style="filter:drop-shadow(1px 8px 5px #16354422)">${pic}</g></svg>`;
  const tag = 'df' + ++serial;
  return svg
    .replaceAll('id="', 'id="' + tag)
    .replaceAll('url(#', 'url(#' + tag);
}
let serial = 0;

// Generic reference illustrations, never artwork from an actual medicine pack.
export function packageArt(p) {
  if (!p.graphic) return art(p.id);
  const n = [...p.id].reduce((s, c) => s + c.charCodeAt(0), 0);
  const [color, deep] = [
    ['#117eae', '#144786'],
    ['#20aa91', '#006f62'],
    ['#9481de', '#5746a3'],
    ['#ed9863', '#b75647'],
    ['#4ba7d4', '#166b9f'],
    ['#17a38c', '#14665b'],
  ][n % 6];
  const key = 'pack' + ++serial;
  const label = p.name.length > 21 ? p.name.slice(0, 20) + '…' : p.name;
  const short = p.medicine ? p.strength : p.pack;
  const text = (x, y, txt, size, fill = '#18384a') =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" font-family="DM Sans,sans-serif" fill="${fill}">${txt}</text>`;
  const upright =
    /cream|lotion|solution|ointment|gel|syrup|spray/i.test(p.form || '') ||
    /wash|toothpaste|shampoo|balm|soap|lotion/.test(p.name.toLowerCase());
  const icon = `<path fill="${color}" d="M0 5h5V0h6v5h5v6h-5v5H5v-5H0Z"/>`;
  const pic = upright
    ? `<g transform="translate(78 12) rotate(6 52 84)">
 <path d="M12 0h96L95 151H25Z" fill="url(#${key})"/><path d="M12 0h96v9H12Z" fill="${deep}"/>
 <g transform="translate(51 29)">${icon}</g>
 ${text(23, 65, label, Math.min(13, 122 / label.length), deep)}
 ${text(25, 82, short, Math.min(11, 104 / short.length))}
 <path d="M21 102Q46 119 99 93L95 150H25Z" fill="${color}"/>
 <rect x="26" y="150" height="28" rx="5" width="68" fill="${deep}"/></g>`
    : `<g transform="translate(28 50) rotate(-9 103 55)">
 <path d="M0 0L20-12H208L189 0Z" fill="#d7e2ec"/>
 <path d="M189 0L208-12V102L189 114Z" fill="${deep}"/>
 <rect width="189" height="114" fill="url(#${key})" rx="2"/>
 <g transform="translate(12 10) scale(.82)">${icon}</g>
 ${text(30, 21, p.medicine ? 'REFERENCE' : 'DAWAFIND', 9, deep)}
 ${text(12, 50, label, Math.min(22, 282 / label.length))}
 ${text(13, 68, short, Math.min(13, 203 / short.length), deep)}
 <path d="${n % 2 ? 'M0 82Q126 103 189 58V114H0Z' : 'M0 80H118Q150 80 189 48V114H0Z'}" fill="${color}"/>
 <path d="M0 100Q132 106 189 76V114H0Z" fill="${deep}" opacity=".6"/>
 ${text(12, 105, (p.form || p.category).split(',')[0].toUpperCase(), 10, 'white')}</g>`;
  return `<svg aria-hidden="true" viewBox="0 0 270 205"><defs><linearGradient id="${key}"><stop stop-color="#e7ebf2"/><stop offset=".26" stop-color="#fff"/><stop offset=".84" stop-color="#fcfdfd"/><stop offset="1" stop-color="#dee5ec"/></linearGradient></defs><g style="filter:drop-shadow(2px 9px 6px #17395829)">${pic}</g></svg>`;
}
