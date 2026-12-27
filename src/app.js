import {
  branches,
  groups,
  products,
  search,
  item,
  money,
  makeTools,
} from './catalog.js';
import { packageArt } from './art.js';
import { ask } from './assistant.js';
import { forms, compare } from './catalog.js';
import { SITE_KEY } from './config.js';
const $ = (id) => document.getElementById(id);
const panel = $('panel'),
  query = $('query');
function restore() {
  try {
    return JSON.parse(localStorage.getItem('df-v1')) || {};
  } catch {
    return {};
  }
}
const data = restore();
let branch =
  Number.isInteger(data.branch) && branches[data.branch] ? data.branch : 0;
const bags = branches.map((_, i) =>
  Object.fromEntries(
    products
      .filter((p) => !p.medicine)
      .map((p) => [
        p.id,
        Math.min(
          p.stock[i],
          Math.max(0, parseInt(data.bags?.[i]?.[p.id], 10) || 0),
        ),
      ]),
  ),
);
let saved = new Set(
    products
      .filter((p) => Array.isArray(data.saved) && data.saved.includes(p.id))
      .map((p) => p.id),
  ),
  onlySaved = false,
  category = 0;
const tools = makeTools(() => branch);
const icon = (n) => `<i data-lucide="${n}"></i>`;
const icons = () => window.lucide.createIcons();
function persist() {
  try {
    localStorage.setItem(
      'df-v1',
      JSON.stringify({ branch, bags, saved: [...saved] }),
    );
  } catch {}
}
function open(title, html) {
  $('heading').textContent = title;
  $('content').innerHTML = html;
  icons();
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
let timer;
function toast(text) {
  $('toast').textContent = text;
  $('toast').className = 'show';
  clearTimeout(timer);
  timer = setTimeout(() => ($('toast').className = ''), 2400);
}
function status(n) {
  return `<span class="availability ${n ? '' : 'unavailable'}">${n ? 'In stock' : 'Out of stock'}</span>`;
}
const compareIds = new Set();
let page = 1;
if (matchMedia('(max-width:1000px)').matches)
  query.placeholder = 'Search products';
const limit = 16;
let options = {};
const categoryOrder = [0, 6, 1, 2, 3, 4, 5, 7];
const count = (n) => n.toLocaleString('en-US');
function compareButton(p) {
  const chosen = compareIds.has(p.id);
  return `<button type="button" data-act="toggle" data-id="${p.id}" aria-pressed="${chosen}" class="compareChoice">${icon(chosen ? 'square-check' : 'square')}${chosen ? 'Selected' : 'Compare'}</button>`;
}
function card(p) {
  const ok = p.stock[branch],
    liked = saved.has(p.id);
  return `<article class="card">
 <div class="visual">
 <button data-act="detail" data-id="${p.id}" aria-label="View ${p.name}">${packageArt(p)}</button>
 ${p.medicine ? '<span class="refLabel">' + (p.classification === 'Prescription' ? 'US Rx' : 'US OTC') + '</span>' : ''}
 <button data-act="save" data-id="${p.id}" aria-pressed="${liked}" aria-label="Save ${p.name}" class="heart icon ${liked ? 'on' : ''}">${icon('heart')}</button>
 </div>
 <div class="info"><div class="stockline">${status(ok)}${compareButton(p)}</div>
 <button data-act="detail" data-id="${p.id}">${p.name}</button>
 <p>${p.medicine ? p.strength : p.brand} · ${p.pack}</p>
 <div class="flex items-center justify-between mt-auto pt-3 w-full"><strong>${money(p.price)}</strong>
 <button data-act="${ok && !p.medicine ? 'add' : 'detail'}" data-id="${p.id}" aria-label="${p.medicine ? 'Record for' : ok ? 'Add to bag' : 'Find at other branches'} ${p.name}" class="add">${icon(p.medicine ? 'file-text' : ok ? 'plus' : 'map-pin')}</button></div>
 </div></article>`;
}
function pageControl(pages) {
  const buttons = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1)
      buttons.push(
        `<button data-act="page" data-id="${i}" class="icon" aria-label="Page ${i}" ${i === page ? 'aria-current="page"' : ''}>${i}</button>`,
      );
    else if (buttons.at(-1) !== '…') buttons.push('…');
  }
  return pages > 1 ? buttons.join('') : '';
}
function draw() {
  $('qty').textContent = Object.values(bags[branch]).reduce((a, b) => a + b, 0);
  $('location').textContent = branches[branch];
  $('title').textContent = onlySaved
    ? 'Saved items'
    : query.value.trim()
      ? 'Search results'
      : category
        ? groups[category]
        : 'Explore products';
  $('shopNav').classList.toggle('current', !onlySaved);
  $('savedNav').classList.toggle('current', onlySaved);
  $('filters').innerHTML = categoryOrder
    .map(
      (i) =>
        `<button class="pill ${i === category ? 'active' : ''}" aria-pressed="${i === category}" data-act="filter" data-id="${i}">${icon(['layout-grid', 'bandage', 'leaf', 'thermometer', 'droplets', 'baby', 'pill', 'smile'][i])}${groups[i]}</button>`,
    )
    .join('');
  const { max, stock, form, classification } = options;
  const list = search(query.value, groups[category], max).filter(
    (p) =>
      (!onlySaved || saved.has(p.id)) &&
      (!stock || p.stock[branch]) &&
      (!form || form === p.form) &&
      (!classification || p.classification === classification),
  );
  const by = $('sort').value;
  if (by === 'stock')
    list.sort((a, b) => Number(!!b.stock[branch]) - Number(!!a.stock[branch]));
  if (by === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
  if (by === 'asc' || by === 'desc')
    list.sort((a, b) => (a.price - b.price) * (by === 'asc' ? 1 : -1));
  const pages = Math.ceil(list.length / limit);
  page = Math.max(1, Math.min(page, pages));
  $('summary').textContent =
    list.length + ' results at ' + branches[branch] + ', page ' + page;
  $('count').textContent = count(list.length);
  const applied = [
    stock && 'In stock',
    max !== undefined && 'Up to ' + money(max),
    form,
    classification && 'US ' + classification,
  ].filter(Boolean);
  $('applied').innerHTML = applied.length
    ? `<button class="minor mb-4" data-act="clearFilters">${applied.join(' · ')} &nbsp; × Clear filters</button>`
    : '';
  $('grid').innerHTML =
    list
      .slice((page - 1) * limit, page * limit)
      .map(card)
      .join('') ||
    `<div class="col-span-full py-10 text-center">
 <h3 class="text-xl font-bold">${onlySaved && !saved.size ? 'No saved items yet' : 'No matching products'}</h3>
 <p class="mt-2 mb-5">${onlySaved && !saved.size ? 'Tap a heart to save an item here.' : 'Check the name, clear filters or ask the catalog assistant.'}</p>
 <div class="flex gap-2 justify-center"><button class="secondary" data-act="clear">Browse all</button><button class="primary" data-act="ai">Ask AI</button></div></div>`;
  $('pages').innerHTML = pageControl(pages);
  $('compareBar').hidden = !compareIds.size;
  $('compareBar').innerHTML =
    icon('git-compare-arrows') + ' Compare stock (' + compareIds.size + ')';
  $('compareNav').textContent =
    'Compare' + (compareIds.size ? ' (' + compareIds.size + ')' : '');
  icons();
}
function filterPanel() {
  open(
    'Filter products',
    `<form id="advanced">
 <label>Maximum demo price (PKR)<input type="number" id="cap" placeholder="Any price" min="0" max="1000000" value="${options.max ?? ''}"></label>
 <label>Medicine form<select id="formField"><option value="">Any form</option>${forms.map((f) => `<option ${options.form === f ? 'selected' : ''}>${f}</option>`).join('')}</select></label>
 <label>US medicine status<select id="classification"><option value="">All products</option>${['Prescription', 'Over-the-counter'].map((c) => `<option ${options.classification === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
 <label class="flex items-center gap-3"><input type="checkbox" id="available" ${options.stock ? 'checked' : ''}> In stock at ${branches[branch]}</label>
 <div class="flex gap-3 mt-5"><button type="button" class="secondary" data-act="clearFilters">Reset</button><button class="primary flex-1">Apply filters</button></div></form>`,
  );
  $('advanced').onsubmit = (e) => {
    e.preventDefault();
    options = {
      max: $('cap').value === '' ? undefined : Number($('cap').value),
      form: $('formField').value,
      classification: $('classification').value,
      stock: $('available').checked,
    };
    if (options.form || options.classification) category = 6;
    page = 1;
    panel.close();
    draw();
  };
}
function reset(savedMode = false) {
  onlySaved = savedMode;
  query.value = '';
  category = 0;
  page = 1;
  options = {};
  $('sort').value = 'default';
  $('filters').scrollLeft = 0;
  draw();
}
function reference(p) {
  const application = p.application.replace(/\D/g, '');
  return `<div class="record"><div class="flex items-center gap-2">${icon('book-open')}US medicine reference</div>
 ${[
   ['Ingredient', p.ingredient],
   ['Strength', p.strength],
   ['Form', p.form],
   ['Route', p.route],
   ['US status', p.classification],
 ]
   .map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`)
   .join('')}
 <a href="https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=${application}" target="_blank" rel="noopener">Drugs@FDA · ${p.application} / ${p.number}</a></div>
 <p class="minor">Illustrative packaging. US records do not establish approval in Pakistan. No sales or dosing advice.</p>`;
}
function detail(p) {
  open(
    p.name,
    `<div class="visual mb-4" style="height:${p.medicine ? 115 : 175}px;aspect-ratio:auto"><div style="width:${p.medicine ? 150 : 210}px">${packageArt(p)}</div></div>
 <div class="flex items-center gap-3 justify-between mb-3"><span>${p.medicine ? 'Demo price' : p.brand + ' · ' + p.pack}</span><b>${money(p.price)}</b>${compareButton(p)}</div>
 ${p.medicine ? reference(p) : ''}
 <p class="minor">Choose a branch to explore simulated stock.</p>
 ${branches.map((b, i) => `<button class="row" data-act="pick" data-id="${i}" data-product="${p.id}"><span class="flex items-center gap-2">${icon(i === branch ? 'circle-check' : 'map-pin')}${b}</span>${status(p.stock[i])}</button>`).join('')}
 ${p.medicine ? `<button class="primary w-full mt-3" data-act="askProduct" data-id="${p.id}">${icon('sparkles')} Ask about stock</button>` : p.stock[branch] ? `<button class="primary w-full mt-4" data-act="add" data-id="${p.id}">Add to bag · ${money(p.price)}</button>` : `<p class="minor">Unavailable at ${branches[branch]}. Select an in-stock branch above.</p>`}`,
  );
}
function bag(review = false) {
  const entries = products.filter((p) => bags[branch][p.id]);
  const total = entries.reduce((s, p) => s + bags[branch][p.id] * p.price, 0);
  open(
    review ? 'Pickup list' : 'Your bag',
    `<p class="minor">${branches[branch]} · Islamabad</p>` +
      (entries.length
        ? entries
            .map((p) => {
              const n = bags[branch][p.id];
              return `<div class="row"><div><strong>${p.name}</strong><div class="minor">${n} × ${money(p.price)}</div></div>
 ${review ? `<b>${money(p.price * n)}</b>` : `<div class="flex gap-2 items-center"><button class="icon" aria-label="Remove one ${p.name}" data-act="minus" data-id="${p.id}">${icon(n === 1 ? 'trash-2' : 'minus')}</button>${n}<button class="icon disabled:opacity-40" aria-label="Add one ${p.name}" data-act="more" data-id="${p.id}" ${n >= p.stock[branch] ? 'disabled' : ''}>${icon('plus')}</button></div>`}</div>`;
            })
            .join('') +
          `<div class="row font-bold text-lg"><span>Total</span>${money(total)}</div><p class="minor">Demo only. No payment, order or reservation is made.</p>
 <button class="primary w-full" data-act="${review ? 'download' : 'review'}">${review ? 'Download pickup list' : 'Review pickup list'}</button>
 ${review ? '<button data-act="bag" class="secondary w-full mt-2">Edit bag</button>' : ''}`
        : '<p>Your bag is empty at this branch.</p><button class="secondary w-full" data-act="close">Continue browsing</button>'),
  );
}
function download() {
  let total = 0;
  const lines = [
    'DawaFind | Demo pickup list',
    branches[branch] + ' · Islamabad',
    '',
  ];
  for (const p of products) {
    const n = bags[branch][p.id];
    if (!n) continue;
    total += n * p.price;
    lines.push(n + ' x ' + p.name + ' (' + p.pack + ')  ' + money(n * p.price));
  }
  lines.push(
    '',
    'Total: ' + money(total),
    'Demo inventory. No reservation or order was placed.',
  );
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([lines.join('\n')], { type: 'text/plain' }),
  );
  a.download = 'DawaFind-list.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
const samples = [
  'Which branch has a digital thermometer and gauze?',
  'First aid under Rs. 500',
  'Paracetamol kis branch mein hai?',
  'Show the active ingredient of Advil',
];
const resultRow = (p) =>
  `<button class="row" data-act="detail" data-id="${p.id}"><span>${p.name}<small>${p.medicine ? p.strength : p.pack}</small></span><b>${money(p.price)}</b></button>`;
function coverage(result, editing = false, max = Infinity) {
  const n = result.products.length,
    full = result.locations.filter((l) => !l.missing.length);
  return `<div class="comparison"><strong>${full.length ? full.map((b) => b.branch).join(' and ') + (full.length > 1 ? ' have ' : ' has ') + (n === 1 ? 'this item' : n === 2 ? 'both items' : 'all ' + n + ' items') : 'No single branch has every item'}.</strong>
 ${result.products.map(({ id }) => `<div class="flex items-center gap-3">${resultRow(item(id))}${editing ? `<button data-act="removeCompare" data-id="${id}" class="icon" aria-label="Remove ${item(id).name}">${icon('x')}</button>` : ''}</div>`).join('')}
 ${n > 1 ? `<div class="row">Demo total · one each <b>${money(result.total_pkr)}</b></div>` : ''}
 ${result.total_pkr > max ? '<p class="text-amber-800">Above your price limit.</p>' : ''}
 ${result.locations.map((l) => `<button class="locationRow" data-act="goBranch" data-id="${branches.indexOf(l.branch)}"><span>${l.branch}<small>${l.missing.length ? 'Missing ' + l.missing.join(', ') : 'All in stock'}</small></span><b>${l.coverage}/${n}</b>${icon(l.missing.length ? 'map-pin' : 'check-circle')}</button>`).join('')}
 <p class="minor">Select a branch to browse there. This is simulated inventory.</p></div>`;
}
function comparePanel() {
  open(
    'Compare branch stock',
    compareIds.size
      ? coverage(compare([...compareIds]), true) +
          '<div class="flex gap-3"><button class="secondary" data-act="emptyCompare">Clear list</button><button class="primary flex-1" data-act="close">Keep browsing</button></div>'
      : `<p>Select Compare on up to six cards to find one branch with all your items.</p><button class="secondary w-full" data-act="sampleCompare">Try a thermometer and gauze</button>`,
  );
}
let followUp = '';
function answer(text, product) {
  const a = product ? { comparison: compare([product.id]) } : ask(text, branch);
  const host = $('answer');
  const matches =
    a.comparison?.products || a.list || (a.record ? [a.record] : []);
  const selected = matches.slice(0, 6).map((p) => p.name);
  followUp =
    selected.length > 1
      ? 'Compare simulated prices and branch coverage for ' +
        selected.join(', ') +
        '. Which location has all these products?'
      : selected.length
        ? 'Which branches stock ' + selected[0] + ' and what is the demo price?'
        : '';
  $('handoff').hidden = !followUp;

  if (a.notice) host.textContent = a.notice;
  else if (a.comparison) host.innerHTML = coverage(a.comparison, false, a.max);
  else if (a.record)
    host.innerHTML =
      '<strong>' + a.record.name + '</strong>' + reference(a.record);
  else {
    let shown = 0;
    host.innerHTML =
      '<strong>' +
      a.title +
      '</strong><div id="hits"></div><button class="secondary w-full" id="showMore">Show more</button>';
    const more = () => {
      $('hits').insertAdjacentHTML(
        'beforeend',
        a.list
          .slice(shown, shown + 6)
          .map(
            (p) =>
              `<div class="flex gap-3 items-center">${resultRow(p)}${status(p.stock[a.branch])}</div>`,
          )
          .join(''),
      );
      shown += 6;
      $('showMore').hidden = shown >= a.list.length;
    };
    $('showMore').onclick = more;
    more();
  }
  icons();
}
function assistant(text = '', product = null) {
  followUp = '';
  open(
    'DawaFind assistant',
    `<div class="tabs"><button data-act="local" aria-pressed="true">${icon('scan-search')}Local search</button><button data-act="live" aria-pressed="false">${icon('sparkles')}AI Connect</button></div>
 <div id="local"><p class="minor">A small on-device model recognizes stock, price and record requests in English and some Roman Urdu. Answers use demo data.</p>
 <form id="askForm"><input aria-label="Ask about products" required maxlength="180" id="prompt" placeholder="Which branch has my items?"><button class="primary" aria-label="Run search">${icon('search')}</button></form>
 <div id="answer" aria-live="polite"></div>
 <button id="handoff" data-act="live" class="secondary w-full" hidden>${icon('sparkles')} Follow up with AI Connect</button>
 <div id="suggestions">${samples.map((q, i) => `<button class="row" data-act="example" data-id="${i}">${q}${icon('search')}</button>`).join('')}</div></div>
 <div id="live" hidden><p class="minor">Use your connected AI account for follow-up questions. ${SITE_KEY ? '' : 'Guest responses are off until a site key is configured.'} Questions and results may reach your provider. Never enter personal or health information.</p>
 <div id="draft" hidden><div id="draftText"></div><button data-act="copyPrompt" class="secondary mt-2">Copy question</button></div><div id="chatSlot"></div></div><div class="footnote">No medical advice. Confirm details with a pharmacist.</div>`,
  );
  $('prompt').value = text;
  $('askForm').onsubmit = (e) => {
    e.preventDefault();
    answer($('prompt').value);
  };
  if (text) answer(text, product);
  else $('prompt').focus();
}
function assistantTab(live) {
  $('local').hidden = live;
  $('live').hidden = !live;
  for (const b of panel.querySelectorAll('.tabs button'))
    b.setAttribute('aria-pressed', String((b.dataset.act === 'live') === live));
  panel.scrollTop = 0;
  if (!live) return;
  $('draft').hidden = !followUp;
  $('draftText').textContent = followUp;
  if ($('chatSlot').children.length) return;
  const chat = document.createElement('aiconnect-chat');
  if (SITE_KEY) chat.setAttribute('site-key', SITE_KEY);
  chat.setAttribute('credit', '');
  chat.setAttribute('heading', 'Ask about the catalog');
  chat.setAttribute(
    'intro',
    'Compare demo branches, prices and US reference records.',
  );
  chat.setAttribute('placeholder', 'Ask in English or Roman Urdu');
  chat.setAttribute(
    'suggestions',
    JSON.stringify(followUp ? [followUp, ...samples.slice(0, 2)] : samples),
  );
  chat.setAttribute(
    'system',
    'You are a demo catalog assistant, not a clinician. Answer only price, catalog reference or simulated availability questions. Never choose, recommend, substitute, combine or suggest medicines. Decline diagnosis, dosing, symptoms, interactions and treatment questions and refer to a licensed pharmacist. Never request personal data. Call search_catalog on each requested item, then check_branches for one item, compare_list for multiple items and medicine_record for reference questions. Ask to clarify ambiguous names. Never guess products or strengths. Prioritize exact name matches. Never infer local approval from US records. Use only fresh tool results. All PKR prices and stock are fictional. Never place orders. Reply in the user language including Roman Urdu. Translate queries into simple English names for the tools. No links.',
  );
  chat.setAttribute(
    'tool-labels',
    JSON.stringify({
      search_catalog: 'Searching 1,060 products',
      check_branches: 'Checking branches',
      compare_list: 'Comparing lists',
      medicine_record: 'Reading the US record',
    }),
  );
  chat.tools = tools;
  chat.renderToolResults = (turn) => {
    const ids = new Set();
    for (const t of turn.tools || []) {
      try {
        const r = JSON.parse(t.result);
        for (const p of r.products || [r]) if (item(p.id)) ids.add(p.id);
      } catch {}
    }
    if (!ids.size) return null;
    const box = document.createElement('div');
    for (const id of [...ids].slice(0, 8)) {
      const p = item(id),
        b = document.createElement('button');
      b.type = 'button';
      b.textContent = p.name + ' · ' + money(p.price);
      b.onclick = () => detail(p);
      b.style.cssText =
        'padding:8px;margin:4px;border:1px solid #00795b;border-radius:10px;cursor:pointer;color:#00795b;background:white';
      box.append(b);
    }
    return box;
  };
  $('chatSlot').append(chat);
  if (!customElements.get('aiconnect-chat')) {
    const script = document.createElement('script');
    script.src = './aiconnect-elements.js';
    script.onerror = () =>
      (chat.textContent =
        'AI Connect could not load. Use local search instead.');
    document.head.append(script);
  }
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-act]');
  if (!button) return;
  const { act, id, product } = button.dataset,
    p = item(id);
  switch (act) {
    case 'home':
    case 'saved':
    case 'clear':
      reset(act === 'saved');
      if (act === 'home') window.scrollTo(0, 0);
      else $('catalog').scrollIntoView();
      break;
    case 'filter':
      category = +id;
      page = 1;
      if (category !== 6) {
        delete options.form;
        delete options.classification;
      }
      draw();
      $('filters').children[categoryOrder.indexOf(category)].focus({
        preventScroll: true,
      });
      break;
    case 'filters':
      filterPanel();
      break;
    case 'clearFilters':
      options = {};
      page = 1;
      panel.close();
      draw();
      break;
    case 'page':
      page = +id;
      draw();
      $('catalog').scrollIntoView();
      break;
    case 'compare':
      comparePanel();
      break;
    case 'sampleCompare':
      compareIds.add('thermo');
      compareIds.add('gauze');
      draw();
      comparePanel();
      break;
    case 'emptyCompare':
      compareIds.clear();
      draw();
      panel.close();
      break;
    case 'removeCompare':
      compareIds.delete(id);
      draw();
      comparePanel();
      break;
    case 'toggle':
      if (compareIds.has(id)) compareIds.delete(id);
      else if (compareIds.size < 6) compareIds.add(id);
      else {
        comparePanel();
        $('content').insertAdjacentHTML(
          'afterbegin',
          '<p>Six items selected. Remove one to add another.</p>',
        );
        break;
      }
      draw();
      if (panel.open) detail(p);
      break;
    case 'goBranch':
      branch = +id;
      persist();
      draw();
      panel.close();
      toast('Now browsing ' + branches[branch]);
      break;
    case 'askProduct':
      assistant('Which branch has ' + p.name + '?', p);
      break;
    case 'copyPrompt':
      Promise.resolve()
        .then(() => navigator.clipboard.writeText(followUp))
        .then(() => (button.textContent = 'Copied'))
        .catch(() => (button.textContent = 'Select the text above to copy'));
      break;
    case 'live':
      assistantTab(true);
      break;
    case 'local':
      assistantTab(false);
      break;
    case 'save':
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      draw();
      persist();
      document
        .querySelector('[data-act="save"][data-id="' + id + '"]')
        ?.focus({ preventScroll: true });
      toast(saved.has(id) ? 'Saved ' + p.name : 'Removed from saved items');
      break;
    case 'branch':
      open(
        'Choose a branch',
        '<p class="minor">Islamabad · Each demo branch has a separate bag.</p>' +
          branches
            .map(
              (b, i) =>
                `<button class="row" data-act="pick" data-id="${i}">${b}${icon(i === branch ? 'circle-check' : 'map-pin')}</button>`,
            )
            .join(''),
      );
      break;
    case 'pick':
      branch = +id;
      persist();
      draw();
      if (product) detail(item(product));
      else panel.close();
      break;
    case 'detail':
      detail(p);
      break;
    case 'add':
    case 'more':
    case 'minus':
      if (!p || p.medicine) break;
      if (act !== 'minus' && bags[branch][id] >= p.stock[branch]) {
        if (panel.open) bag();
        else toast('All available stock is already in your bag');
        break;
      }
      bags[branch][id] += act === 'minus' ? -1 : 1;
      persist();
      draw();
      if (act === 'add') {
        panel.close();
        toast(p.name + ' added to bag');
      } else bag();
      break;
    case 'bag':
    case 'review':
      bag(act === 'review');
      break;
    case 'download':
      download();
      break;
    case 'close':
      panel.close();
      break;
    case 'about':
      open(
        'How it works',
        `<p><b>Choose your branch.</b> Search by product or brand and open a product to compare stock across Islamabad.</p>
 <p><b>Build a pickup list.</b> Save favorites or add items to a branch bag. Download a list with the total in PKR. Favorites and bags stay in this browser.</p>
 <p><b>Ask AI.</b> The <a href="https://github.com/tensorpass/aiconnect" target="_blank" rel="noopener">TensorPass AI Connect SDK</a> gives your connected AI four read-only tools to search products, check stock, compare lists and look up medicine data. It cannot change your bag. Questions and tool results may reach your AI provider.</p>
 <p class="minor">US medicine records come from openFDA. Stock, branches and prices are simulated. For medical questions, speak to a licensed pharmacist.</p><button class="primary w-full" data-act="ai" data-direct="true">Explore AI Connect</button>`,
      );
      break;
    case 'ai':
      assistant(query.value.trim());
      if (button.closest('nav') || button.dataset.direct) assistantTab(true);
      break;
    case 'example':
      assistant(samples[+id]);
      break;
  }
});
panel.addEventListener('click', (e) => {
  if (e.target === panel) {
    const r = panel.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      panel.close();
  }
});
query.addEventListener('input', () => {
  page = 1;
  draw();
});
$('sort').addEventListener('change', () => {
  page = 1;
  draw();
});
$('searchForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (
    query.value.trim() &&
    (!search(query.value).length || query.value.includes('?'))
  )
    return assistant(query.value);
  draw();
  $('catalog').scrollIntoView();
});
draw();
