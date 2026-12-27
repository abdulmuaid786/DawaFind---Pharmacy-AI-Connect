import { medicines } from './medicines.js';
import { supplies } from './essentials.js';
export const branches = ['G-8 Markaz', 'F-10 Markaz', 'Blue Area'];
export const groups = [
  'All products',
  'First aid',
  'Vitamins',
  'Devices',
  'Personal care',
  'Baby care',
  'Medicines',
  'Oral care',
];
// Fictional inventory, prices in PKR, stock in branch order.
const rows = [
  [
    'Digital Thermometer',
    'ThermaCare',
    '1 device',
    3,
    850,
    [8, 0, 5],
    'thermo',
    'temperature thermometer digital',
  ],
  [
    'Vitamin C 500 mg',
    'VitaPlus',
    '30 tablets',
    2,
    650,
    [16, 8, 2],
    'orange',
    'vitamins supplements vitamin c',
  ],
  [
    'Adhesive Bandages',
    'FlexiCare',
    '20 strips',
    1,
    220,
    [14, 0, 9],
    'box',
    'bandage plasters bandaids strips first aid',
  ],
  [
    'Hand Sanitizer',
    'PureHands',
    '100 ml',
    4,
    320,
    [10, 6, 5],
    'pump',
    'hand sanitizer sanitiser hygiene',
  ],
  [
    'Sterile Gauze Pads',
    'FlexiCare',
    '10 pads',
    1,
    280,
    [0, 19, 5],
    'gauze',
    'dressing first aid gauze',
  ],
  [
    'Baby Lotion',
    'LittleLeaf',
    '200 ml',
    5,
    560,
    [6, 0, 15],
    'baby',
    'baby lotion skin',
  ],
  [
    'Vitamin D3',
    'VitaPlus',
    '30 capsules',
    2,
    920,
    [5, 4, 0],
    'blue',
    'supplements vitamins vitamin d d3',
  ],
  [
    'Pulse Oximeter',
    'ThermaCare',
    '1 device',
    3,
    2600,
    [3, 4, 8],
    'meter',
    'oxygen monitor spo2 pulse',
  ],
  [
    'First Aid Kit',
    'FlexiCare',
    '12 pieces',
    1,
    1250,
    [4, 9, 0],
    'kit',
    'emergency kit bandages first aid',
  ],
  [
    'Gentle Hand Wash',
    'PureHands',
    '250 ml',
    4,
    420,
    [5, 8, 4],
    'wash',
    'soap hand wash hygiene',
  ],
  [
    'Baby Wipes',
    'LittleLeaf',
    '60 wipes',
    5,
    390,
    [9, 18, 4],
    'wipes',
    'baby wipes tissues',
  ],
  [
    'Multivitamins',
    'VitaPlus',
    '30 tablets',
    2,
    1150,
    [0, 5, 8],
    'multi',
    'supplements vitamins multivitamins',
  ],
];
const classic = rows.map(([name, brand, pack, g, price, stock, id, tags]) => ({
  name,
  brand,
  pack,
  category: groups[g],
  price,
  stock,
  id,
  tags,
}));
function demoStock(n) {
  return [0, 1, 2].map((i) =>
    (n * 37 + i * 11) % 7 < 2 ? 0 : 1 + ((n * 13 + i * 7) % 22),
  );
}
const more = supplies.map(([name, pack, g, price], i) => ({
  name,
  pack,
  category: groups[g],
  brand: [
    '',
    'FlexiCare',
    'VitaPlus',
    'ThermaCare',
    'PureHands',
    'LittleLeaf',
    '',
    'SmileMint',
  ][g],
  price,
  stock: demoStock(i + 32),
  id: 'care' + i,
  graphic: true,
  tags:
    {
      16: 'bp machine',
      17: 'blood sugar meter',
      18: 'nebuliser',
      19: 'weight machine',
    }[i] || '',
}));
const meds = medicines.map(
  (
    [
      name,
      ingredient,
      strength,
      form,
      route,
      classification,
      application,
      number,
    ],
    i,
  ) => ({
    name,
    ingredient,
    strength,
    form,
    route,
    classification,
    application,
    number,
    id: 'med-' + application + '-' + number,
    medicine: true,
    graphic: true,
    category: 'Medicines',
    brand: ingredient,
    pack: form,
    price: 250 + ((i * 73 + 13) % 311) * 5,
    stock: demoStock(i + 1),
    tags: ingredient === 'Acetaminophen' ? 'paracetamol apap' : '',
  }),
);
const featured = [
  meds[0],
  classic[0],
  classic[1],
  meds[1],
  classic[2],
  meds[2],
  classic[3],
  more[16],
  meds[3],
  classic[4],
  more[40],
  classic[5],
  meds[4],
  more[32],
  more[11],
  meds[5],
];
export const products = [
  ...new Set([...featured, ...classic, ...more, ...meds]),
];
const index = new Map(products.map((p) => [p.id, p]));
export const item = (id) => index.get(id);
export const money = (n) => 'Rs. ' + n.toLocaleString('en-US');
export const forms = [...new Set(meds.map((p) => p.form))].sort();
export function normalize(q) {
  return q
    .toLowerCase()
    .replace(/(\d)(mg|mcg|ml|gm)\b/g, '$1 $2')
    .replace(/[^a-z0-9.]+/g, ' ')
    .replace(/\.(?!\d)/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}
const fields = products.map((p) => ({
  p,
  words: normalize(
    [
      p.name,
      p.brand,
      p.category,
      p.tags,
      p.pack,
      p.strength,
      p.route,
      p.classification,
      p.classification === 'Prescription'
        ? 'rx'
        : p.classification
          ? 'otc'
          : '',
    ].join(' '),
  ).split(' '),
}));
export function search(query = '', category = groups[0], max = Infinity) {
  const q = normalize(query).replace(
    /\b(tablet|capsule|cream|syrup|gel)s\b/g,
    '$1',
  );
  if (!q && query.trim()) return [];
  const tokens = q.split(' ');
  const result = fields
    .filter(
      ({ p, words }) =>
        (category === groups[0] || category === p.category) &&
        p.price <= max &&
        (!q ||
          tokens.every((w) =>
            words.some((v) =>
              w.length === 1 || /^[0-9]/.test(w) ? v === w : v.startsWith(w),
            ),
          )),
    )
    .map((x) => x.p);
  if (q)
    result.sort(
      (a, b) =>
        Number(normalize(b.name) === q) - Number(normalize(a.name) === q),
    );
  return result;
}
export function compare(ids) {
  if (
    !Array.isArray(ids) ||
    !ids.length ||
    ids.length > 6 ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !item(id))
  )
    throw Error('Choose between one and six distinct catalog IDs');
  const selected = ids.map(item);
  return {
    demo: true,
    total_pkr: selected.reduce((n, p) => n + p.price, 0),
    products: selected.map((p) => ({
      id: p.id,
      name: p.name,
      price_pkr: p.price,
      strength: p.strength,
      form: p.form,
    })),
    locations: branches
      .map((branch, i) => ({
        branch,
        coverage: selected.filter((p) => p.stock[i]).length,
        missing: selected.filter((p) => !p.stock[i]).map((p) => p.name),
      }))
      .sort((a, b) => b.coverage - a.coverage),
  };
}
function summary(p, branch) {
  return {
    id: p.id,
    name: p.name,
    ingredient: p.ingredient,
    strength: p.strength,
    form: p.form,
    classification_US: p.classification,
    pack: p.pack,
    price_pkr: p.price,
    units: p.stock[branch],
  };
}
export function makeTools(getBranch) {
  const id = { type: 'string', description: 'An exact ID from search_catalog' };
  const definitions = [
    [
      'search_catalog',
      'Find demo items by product, ingredient, form or category. Use simple English keywords. Empty query searches all. Optional branch, price limit, stock filter and zero-based pagination. Up to 8 matches per call.',
      {
        query: { type: 'string', maxLength: 80 },
        branch: { type: 'string', enum: branches },
        max_pkr: { type: 'number', minimum: 0 },
        in_stock: { type: 'boolean' },
        offset: { type: 'integer', minimum: 0 },
        sort: { type: 'string', enum: ['featured', 'cheapest'] },
      },
      ['query'],
    ],
    [
      'check_branches',
      'Check stock at all three simulated branches for one exact product.',
      { id },
      ['id'],
    ],
    [
      'compare_list',
      'Find branches stocking an entire list and total the demo price of one of each product. List missing names by branch. No orders.',
      {
        ids: {
          type: 'array',
          items: id,
          minItems: 1,
          maxItems: 6,
          uniqueItems: true,
        },
      },
      ['ids'],
    ],
    [
      'medicine_record',
      'Look up the US reference ingredient, form, strength, route, US status and FDA application of a specific catalog medicine. Never infer usage or local approval.',
      { id },
      ['id'],
    ],
  ].map(([name, description, properties, required]) => ({
    name,
    description,
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties,
      required,
    },
  }));
  return {
    async listTools() {
      return structuredClone(definitions);
    },
    async callTool(name, args) {
      const def = definitions.find((d) => d.name === name);
      if (
        !def ||
        !args ||
        typeof args !== 'object' ||
        Array.isArray(args) ||
        Object.keys(args).some(
          (k) => !Object.hasOwn(def.inputSchema.properties, k),
        )
      )
        throw Error('Unsupported tool or parameters');
      const active = getBranch();
      if (name === 'search_catalog') {
        const {
          query,
          max_pkr,
          offset = 0,
          in_stock = false,
          sort = 'featured',
          branch = branches[active],
        } = args;
        const idx = branches.indexOf(branch);
        if (
          typeof query !== 'string' ||
          query.length > 80 ||
          idx < 0 ||
          typeof in_stock !== 'boolean' ||
          !['featured', 'cheapest'].includes(sort) ||
          !Number.isSafeInteger(offset) ||
          offset < 0 ||
          (max_pkr !== undefined && (!Number.isFinite(max_pkr) || max_pkr < 0))
        )
          throw Error('Invalid search parameters');
        const list = search(query, groups[0], max_pkr).filter(
          (p) => !in_stock || p.stock[idx],
        );
        if (sort === 'cheapest') list.sort((a, b) => a.price - b.price);
        return JSON.stringify({
          demo: true,
          branch,
          total: list.length,
          next_offset: list.length > offset + 8 ? offset + 8 : null,
          products: list.slice(offset, offset + 8).map((p) => summary(p, idx)),
        });
      }
      if (name === 'compare_list') return JSON.stringify(compare(args.ids));
      const p = item(args.id);
      if (!p) throw Error('Unknown product');
      if (name === 'medicine_record') {
        if (!p.medicine)
          throw Error('Only medicine records have a source application');
        return JSON.stringify({
          demo: true,
          ...summary(p, active),
          branch: branches[active],
          source: 'US Drugs@FDA',
          application: p.application,
          number: p.number,
          route: p.route,
        });
      }
      return JSON.stringify({
        demo: true,
        id: p.id,
        name: p.name,
        price_pkr: p.price,
        stock: branches.map((branch, i) => ({ branch, units: p.stock[i] })),
      });
    },
  };
}
