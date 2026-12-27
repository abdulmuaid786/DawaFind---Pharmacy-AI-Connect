import { test } from 'node:test';
import assert from 'node:assert/strict';
import { branches, products, makeTools, search } from '../src/catalog.js';
const tools = makeTools(() => 0);
test('Inventory has unique IDs and valid integer counts for each branch', () => {
  assert.equal(new Set(products.map((p) => p.id)).size, 1060);
  for (const p of products) {
    assert.equal(p.stock.length, branches.length);
    assert.ok(p.stock.every((x) => Number.isInteger(x) && x >= 0));
  }
});
test('Search handles case, brands, empty matches and single-letter vitamins', () => {
  assert.deepEqual(
    search('Vitamin C').map((p) => p.id),
    ['orange'],
  );
  assert.equal(search('thermaCARE').length, 10);
  assert.equal(search('nonexistent').length, 0);
});
test('Four read-only tools are advertised', async () => {
  assert.deepEqual(
    (await tools.listTools()).map((d) => d.name),
    ['search_catalog', 'check_branches', 'compare_list', 'medicine_record'],
  );
});
test('Price ceiling matches the UI even for out-of-stock products', async () => {
  const result = JSON.parse(
    await tools.callTool('search_catalog', {
      query: 'first aid',
      max_pkr: 499,
    }),
  );
  assert.deepEqual(
    result.products.map((p) => [p.id, p.price_pkr, p.units]),
    [
      ['box', 220, 14],
      ['gauze', 280, 0],
      ['care2', 280, 3],
      ['care3', 260, 0],
      ['care6', 450, 11],
    ],
  );
  assert.equal(
    JSON.parse(
      await tools.callTool('search_catalog', {
        query: 'bandages',
        max_pkr: 220,
      }),
    ).products.length,
    1,
  );
});
test('Stock is refreshed after changing branches', async () => {
  let selected = 0;
  const source = makeTools(() => selected);
  for (selected = 0; selected < branches.length; selected++) {
    const r = JSON.parse(
      await source.callTool('search_catalog', { query: 'digital thermometer' }),
    );
    assert.equal(r.branch, branches[selected]);
    assert.equal(r.products[0].units, [8, 0, 5][selected]);
  }
});
test('All branch comparisons agree with the catalog', async () => {
  for (const p of products) {
    const result = JSON.parse(
      await tools.callTool('check_branches', { id: p.id }),
    );
    assert.deepEqual(
      result.stock.map((s) => s.units),
      p.stock,
    );
    assert.equal(result.price_pkr, p.price);
  }
});
test('Unsupported actions and invalid parameters are rejected', async () => {
  for (const [name, args] of [
    ['place_order', {}],
    ['search_catalog', { query: '', max_pkr: -1 }],
    ['search_catalog', { query: 42 }],
    ['check_branches', { id: 'missing' }],
    ['search_catalog', { query: '', extra: true }],
  ]) {
    await assert.rejects(tools.callTool(name, args));
  }
});
import { ask, classify } from '../src/assistant.js';
import { compare } from '../src/catalog.js';
test('All 1,000 distinct medicine records have traceable US product keys', () => {
  const meds = products.filter((p) => p.medicine);
  assert.equal(meds.length, 1000);
  assert.equal(new Set(meds.map((p) => p.name.toLowerCase())).size, 1000);
  for (const p of meds) {
    assert.ok(p.ingredient && p.form && p.route && p.strength);
    assert.match(p.application, /^(ANDA|NDA)\d+$/);
    assert.match(p.number, /^\d+$/);
  }
  assert.equal(products.length - meds.length, 60);
});
test('Entering any full name returns that product', () => {
  for (const p of products) assert.ok(search(p.name).includes(p), p.name);
});
test('Tool pagination covers every ID once, in bounded responses', async () => {
  let offset = 0;
  const ids = [];
  do {
    const r = JSON.parse(
      await tools.callTool('search_catalog', { query: '', offset }),
    );
    assert.equal(r.total, 1060);
    assert.ok(r.products.length <= 8);
    ids.push(...r.products.map((p) => p.id));
    offset = r.next_offset;
  } while (offset !== null);
  assert.deepEqual(
    ids,
    products.map((p) => p.id),
  );
});
test('Price sorting and branch filtering apply before pagination', async () => {
  const result = JSON.parse(
    await tools.callTool('search_catalog', {
      query: '',
      max_pkr: 800,
      in_stock: true,
      branch: 'F-10 Markaz',
      sort: 'cheapest',
    }),
  );
  assert.equal(result.products.length, 8);
  assert.ok(
    result.products.every(
      (p, i, a) =>
        p.units > 0 &&
        p.price_pkr <= 800 &&
        (!i || p.price_pkr >= a[i - 1].price_pkr),
    ),
  );
});
test('Local and connected comparisons agree on coverage, missing items and totals', async () => {
  const ids = ['thermo', 'gauze'];
  const expected = compare(ids);
  assert.deepEqual(
    JSON.parse(await tools.callTool('compare_list', { ids })),
    JSON.parse(JSON.stringify(expected)),
  );
  assert.deepEqual(
    ask('Which branch has a digital thermometer and gauze?').comparison,
    expected,
  );
  assert.equal(expected.locations[0].branch, 'Blue Area');
  assert.equal(expected.total_pkr, 1130);
  assert.deepEqual(
    expected.locations.map((l) => l.coverage),
    [2, 1, 1],
  );
});
test('Record lookup and Roman Urdu use the same data as ordinary search', async () => {
  const p = search('Advil')[0];
  const record = JSON.parse(
    await tools.callTool('medicine_record', { id: p.id }),
  );
  assert.equal(record.ingredient, 'Ibuprofen');
  assert.equal(record.application, p.application);
  assert.equal(ask('Show the active ingredient of Advil').record.id, p.id);
  assert.equal(
    ask('Paracetamol kis branch mein hai?').comparison.products[0].name,
    'Acetaminophen',
  );
  assert.equal(classify('Where is it available?'), 'availability');
});
test('Local questions respect strict price limits and reject treatment prompts', () => {
  const result = ask('First aid under Rs. 500');
  assert.equal(result.list.length, 5);
  assert.ok(result.list.every((p) => p.price < 500));
  assert.match(ask('What dose should I take?').notice, /pharmacist/);
  assert.match(ask('What is safe for fever?').notice, /pharmacist/);
  assert.match(ask('Advil and imaginarybrand').notice, /not be matched/);
});
test('The new tools reject ambiguous or inconsistent inputs', async () => {
  for (const [name, args] of [
    ['compare_list', { ids: [] }],
    ['compare_list', { ids: ['box', 'box'] }],
    ['compare_list', { ids: ['box', 'unknown'] }],
    ['medicine_record', { id: 'thermo' }],
    ['search_catalog', { query: '', offset: -1 }],
    ['search_catalog', { query: '', branch: 'unknown' }],
    ['search_catalog', { query: '', in_stock: 1 }],
  ]) {
    await assert.rejects(tools.callTool(name, args));
  }
});
