import { branches, normalize, search, compare } from './catalog.js';
// A small multinomial Naive Bayes intent classifier. No patient data or network input.
// Ranking selects a display mode. Product names, amounts and branch facts always come from the catalog.
const training = {
  availability: [
    'where can i find this',
    'which branch has stock',
    'is it available at a branch',
    'check availability across branches',
    'where is this in stock',
    'kis branch mein hai',
    'kahan milay ga',
    'kahan available hai',
    'check branches',
    'is there any stock',
  ],
  budget: [
    'cheapest price first',
    'show affordable items',
    'what is the price',
    'under my budget',
    'cost less than',
    'how much does it cost',
    'kitne ka hai',
    'kam qeemat mein',
    'rupay se kam',
    'sasti cheezein',
    'sab se sasta',
  ],
  record: [
    'what is the ingredient',
    'what form is listed',
    'show me the product record',
    'what is the generic name',
    'show fda details',
    'which strength is listed',
    'show medicine details',
    'what is the active ingredient',
    'reference information',
  ],
  browse: [
    'search for products',
    'list all medicines',
    'browse items',
    'show all the options',
    'find me some supplies',
    'find tablets',
    'show me items',
    'products please',
    'show me devices',
    'mujhe dikhao',
  ],
};
const vocab = new Set();
const models = Object.entries(training).map(([intent, examples]) => {
  const tokens = normalize(examples.join(' ')).split(' '),
    counts = new Map();
  for (const t of tokens) {
    vocab.add(t);
    counts.set(t, 1 + (counts.get(t) || 0));
  }
  return { intent, counts, total: tokens.length };
});
export function classify(message) {
  const tokens = normalize(message)
    .split(' ')
    .filter((t) => vocab.has(t));
  if (!tokens.length) return 'browse';
  return models
    .map((m) => ({
      intent: m.intent,
      score: tokens.reduce(
        (score, token) =>
          score +
          Math.log((1 + (m.counts.get(token) || 0)) / (m.total + vocab.size)),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score)[0].intent;
}
const stop = new Set(
  'show me the a an to inventory stock in across all where which branch branches at is this it there any can i find what are that have has do you get for list search check availability of price prices cost how much available please near buy want need give my compare total cheapest affordable items products options under less than below upto up budget over within around pkr rs rupees rupee rupay rupey rupees sasta sasti cheap first cheapest ingredient ingredients detail details record fda active generic information about reference name listed form strength number with both product shop supplies mujhe dikhao ka ki ko kya kitne kitna hai hain kahan milega milay mil sakta sakti kis mein main mai me se kam qeemat aur ga chahiye markaz'.split(
    ' ',
  ),
);
const clinical =
  /\b(dose|dosage|take|treat|treatment|recommend|recommendation|safe|safety|effects?|interactions?|interact|allergic|pregnan\w*|breastfeeding|symptoms?|fever|pain|headache|sick|cure|diagnos\w*|prescribe|should|mix|substitute|alternative|bukhar|dard|khuraak|ilaj|ilaaj|kaise|kitni|use|uses|used|khani|khaun|suitable|better|best medicine|combine)\b/i;
const nonCommerce =
  'I can check catalog records, prices and stock. Please ask a licensed pharmacist about treatment, doses or interactions.';
function terms(segment) {
  return normalize(segment)
    .split(' ')
    .filter((w) => w && !stop.has(w))
    .join(' ');
}
export function ask(text, branch = 0) {
  const clean = text
    .trim()
    .toLowerCase()
    .replace(/(\d),(?=\d{3}\b)/g, '$1');
  if (!clean) return { notice: 'Enter an item name or try a question below.' };
  if (clinical.test(clean)) return { notice: nonCommerce };
  const intent = classify(clean);
  let s = clean.replace(/\b(g[ -]?8|f[ -]?10|blue area)\b/g, (part) => {
    branch = part[0] === 'g' ? 0 : part[0] === 'f' ? 1 : 2;
    return ' ';
  });
  let max = Infinity;
  s = s
    .replace(
      /\b(under|below|less than|up to|upto|within|max|maximum|budget)\s*(?:rs\.?|pkr)?\s*([\d]+)\b/g,
      (_, op, n) => {
        max = +n - (['under', 'below', 'less than'].includes(op) ? 1 : 0);
        return ' ';
      },
    )
    .replace(/\b(\d+)\s*(?:rs\.?|rupay|rupey|rupees)?\s*se kam\b/g, (_, n) => {
      max = +n - 1;
      return ' ';
    });
  s = s.replace(/\b(?:rs\.?|pkr)\s*([0-9]+)\b/g, (_, n) => {
    max = +n;
    return ' ';
  });
  const parts = s
    .split(/\s+(?:and|aur|plus|vs|with)\s+|[,+\n]/)
    .map(terms)
    .filter(Boolean);
  if (parts.length > 6) return { notice: 'Compare up to six items at once.' };
  if (!parts.length && max === Infinity)
    return {
      notice:
        'Add a product or category, such as “Where is loratadine available?”',
    };
  if (parts.length > 1) {
    const matches = [];
    for (const part of parts) {
      const list = search(part);
      const p =
        list.find((p) => normalize(p.name) === part) ||
        (list.length === 1 ? list[0] : null);
      if (!p)
        return list.length
          ? {
              title: 'Several items match. Use the full name to compare.',
              list,
              branch,
            }
          : {
              notice:
                'One or more items could not be matched. Try exact product names separated by commas.',
            };
      if (!matches.includes(p.id)) matches.push(p.id);
    }
    const result = compare(matches);
    return { comparison: result, max };
  }
  const q = parts[0] || '';
  let list = search(q, undefined, max);
  const exact = list.find((p) => normalize(p.name) === q);
  if (exact && ['record', 'availability'].includes(intent)) list = [exact];
  if (/\bin stock\b/.test(s) && list.length > 1)
    list = list.filter((p) => p.stock[branch]);
  if (!list.length)
    return {
      notice:
        'No matching items. Check the spelling or try a higher price limit.',
    };
  if (intent === 'budget' || Number.isFinite(max))
    list.sort((a, b) => a.price - b.price);
  if (list.length === 1 && intent === 'record' && list[0].medicine)
    return { record: list[0] };
  if (list.length === 1) return { comparison: compare([list[0].id]), branch };
  return {
    title:
      list.length.toLocaleString('en-US') + ' matches at ' + branches[branch],
    list,
    branch,
  };
}
