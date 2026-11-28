import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseDecimalToInteger } from '../src/lib/units.ts';

export function correctName(text) {
  let s = text.normalize('NFKC').replace(/\s+/g, ' ').trim().replace(/\.$/, '').toLowerCase();
  const replacements = [
    [/\bbrowni(?:e)?\b/g, 'brownies'], [/\bcinnemon\b/g, 'cinnamon'],
    [/\bcaram(?:al|le)\b/g, 'caramel'], [/\b(?:ghanash|ganash|ganach)\b/g, 'ganache'],
    [/\b(?:cho|cholate|choclate)\b/g, 'chocolate'], [/\bcoco\b/g, 'cocoa'],
    [/\bstrowberry\b/g, 'strawberry'], [/\bbakeing\b/g, 'baking'],
    [/\bmashroom\b/g, 'mushroom'], [/\bpapper\b/g, 'pepper'],
    [/\besence\b/g, 'essence'], [/\bvanulla\b/g, 'vanilla'],
    [/\b(?:tiramissu|titamissu)\b/g, 'tiramisu'], [/\bexpresso\b/g, 'espresso'],
    [/\bdurty\b/g, 'dirty'], [/\bcapcicum\b/g, 'capsicum'],
    [/\b(?:castor|custor)\b/g, 'caster'], [/\bvineger\b/g, 'vinegar'],
    [/\b(?:craker|crakers)\b/g, 'crackers'], [/\bgramham\b/g, 'graham'],
    [/\balmound\b/g, 'almond'], [/\b(?:cookis|cookise)\b/g, 'cookies'],
    [/\bmeredian\b/g, 'meridian'], [/\btress leches\b/g, 'tres leches'],
    [/\bapple fealing\b/g, 'apple filling'], [/\btreadishnon weeding\b/g, 'traditional wedding'],
    [/\bpinut\b/g, 'peanut'], [/\bpinuts\b/g, 'peanuts'],
    [/\bvegitables?\b/g, 'vegetables'], [/\bwhole wheet\b/g, 'whole wheat'],
    [/\b(?:origano|thyem)\b/g, m => m === 'origano' ? 'oregano' : 'thyme'],
    [/\bcuserd powder1\b/g, 'custard powder'],
    [/\bmilet\b/g, 'millet'], [/\bots flour\b/g, 'oat flour'],
    [/\bbaking power\b/g, 'baking powder'], [/\bmilk maid\b/g, 'condensed milk'],
    [/\bcheese cake\b/g, 'cheesecake'],
    [/\bcheese cream\b/g, 'cream cheese'], [/\bwhite nemlaka\b/g, 'white chocolate namelaka'],
    [/\bnemlaka\b/g, 'namelaka'], [/\bvanilla esence\b/g, 'vanilla essence'],
    [/\bflex seeds\b/g, 'flax seeds'], [/\bchilly powder\b/g, 'chilli powder'],
    [/\bchat masala\b/g, 'chaat masala'], [/\bnachni ata\b/g, 'nachni atta'],
    [/\b(?:elichi|elichee) powder\b/g, 'cardamom powder'], [/\bpista\b/g, 'pistachio'],
    [/\b(?:vanhoutton|vanhouten)\b/g, 'van houten'],
    [/\bgraham crackers\b/g, 'graham cracker'],
    [/\bchocolate ganache belgium\b/g, 'belgium chocolate ganache'],
    [/\b(?:cafe|café|matcha) late\b/g, m => m.replace(/late$/, 'latte')],
    [/\bvietnanamese\b/g, 'vietnamese'], [/\bbrazillian\b/g, 'brazilian'],
    [/\borio\b/g, 'oreo'], [/\bvargin\b/g, 'virgin'],
    [/\brajma been\b/g, 'rajma bean'], [/\bold scool\b/g, 'old school'],
    [/\bmonstar\b/g, 'monster'], [/\bclasic\b/g, 'classic'],
    [/\bchutny\b/g, 'chutney'], [/\bblue berry\b/g, 'blueberry'],
    [/\bcoffe\b/g, 'coffee'], [/\bsandwh?ich\b/g, 'sandwich'],
    [/\bkorian\b/g, 'korean'], [/\bspojnge\b/g, 'sponge'],
    [/\bbanoffe\b/g, 'banoffee'], [/\bfoccacia\b/g, 'focaccia'],
    [/\bfainal\b/g, 'final'], [/\bbashqe\b/g, 'basque'],
    [/\bhumas\b/g, 'hummus'], [/\bmuhammra\b/g, 'muhammara'],
    [/\btost\b/g, 'toast'], [/\bglase\b/g, 'glaze'],
    [/\bcompot\b/g, 'compote'], [/\bcoateing\b/g, 'coating'],
    [/\bjasmin\b/g, 'jasmine'], [/\baadrak\b/g, 'adrak'],
    [/\blemoned\b/g, 'lemonade'], [/\bspied americano\b/g, 'spiced americano'],
    [/\bcho(?=\d)/g, 'chocolate '],
  ];
  for (const [pattern, replacement] of replacements) s = s.replace(pattern, replacement);
  s = s.replace(/\s+\)/g, ')');
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

export function parseAmount(text, { yieldOnly = false } = {}) {
  const t = text.trim().toLowerCase().replace(/\.$/, '');
  const units = '(g|gm|grams?|kg|ml|lit|litre|liter|l|pcs?|pce|nos|units?|biscuit|bread|tart shell|shell|small cheesecake|cake loaf|loaf|lofe|pair)';
  const m = new RegExp(`^(?:for )?(\\d+(?:\\.\\d+)?)\\s*${units}$`).exec(t);
  if (!m) throw new RangeError(`Unclear ${yieldOnly ? 'yield' : 'quantity'}: "${text}"`);
  const [, amount, unit] = m;
  const type = /^(g|gm|grams?|kg)$/.test(unit) ? 'weight' : /^(ml|lit|litre|liter|l)$/.test(unit) ? 'volume' : 'count';
  const scale = /^(kg|lit|litre|liter|l)$/.test(unit) ? 1_000_000n : 1000n;
  const value = parseDecimalToInteger(amount, scale);
  if (value <= 0n) throw new RangeError('Quantity must be positive');
  return { unitType: type, milliBase: value.toString() };
}

// Reuse a measurement only when this recipe explicitly supplies it for this
// ingredient and the exact same spoon amount. Never infer a kitchen-wide factor.
function quantityResolver(rows) {
  const spoonKey = text => text.toLowerCase().replace(/\s+/g, '');
  const annotation = text => /^([1-9]\d*\/[1-9]\d*|\d+(?:\.\d+)?)\s*tsp\s*,\s*(\d+(?:\.\d+)?\s*(?:g|gm|grams?|kg))$/i.exec(text.trim());
  const measurements = new Map();
  for (const row of rows) {
    const match = annotation(row.quantity);
    if (!match || !row.name) continue;
    const key = `${correctName(row.name)}:${spoonKey(`${match[1]} tsp`)}`;
    const values = measurements.get(key) ?? [];
    values.push({ ...parseAmount(match[2]), conversionSourceRow: row.row });
    measurements.set(key, values);
  }
  return row => {
    try { return parseAmount(row.quantity); } catch (err) {
      const match = annotation(row.quantity);
      const measure = match ? `${match[1]} tsp` : row.quantity;
      const values = measurements.get(`${correctName(row.name)}:${spoonKey(measure)}`);
      if (!values) throw err;
      if (new Set(values.map(v => `${v.unitType}:${v.milliBase}`)).size !== 1) {
        throw new RangeError('Conflicting explicit measurements in this recipe');
      }
      return values[0];
    }
  };
}

export function buildPlan(blocks) {
  const all = blocks.map(b => ({ ...b, key: `${b.sheet}:${b.titleRow}`, baseName: correctName(b.name), reasons: [], lines: [] }));
  for (const b of all) {
    const siblings = all.filter(x => x.baseName === b.baseName);
    b.displayName = siblings.length > 1 ? `${b.baseName} (version ${siblings.indexOf(b) + 1})` : b.baseName;
    const yields = b.rows.filter(r => /^(yield|yeild)$/i.test(r.quantity)).map(r => r.referenceRs).filter(Boolean);
    if (yields.length !== 1) b.reasons.push('Missing or conflicting batch yield');
    else {
      try { b.yield = parseAmount(yields[0], { yieldOnly: true }); }
      catch { b.reasons.push(`Yield needs an explicit unit: ${yields[0]}`); }
    }
    const entries = b.rows.filter(r => r.name && !/^(ingredients?|mixing dough)$/i.test(r.name) && !/^(total|yield|yeild|each|nos)$/i.test(r.quantity));
    const resolveQuantity = quantityResolver(entries);
    for (const row of entries) {
      const name = correctName(row.name);
      // A declared zero is omitted with provenance; a missing quantity is never zero.
      if (row.quantity === '0' && row.referenceRs === '0') continue;
      try {
        const qty = resolveQuantity(row);
        if (/^(Sponge|Masala)$/.test(name)) throw new RangeError('Specify which preparation or purchased product this uses');
        let candidates = all.filter(x => x.baseName === name && x.key !== b.key);
        const sameSheet = candidates.filter(x => x.sheet === b.sheet);
        if (sameSheet.length) candidates = sameSheet;
        if (candidates.length > 1) throw new RangeError(`Choose the version of ${name}`);
        b.lines.push({ sourceName: name, row: row.row, asWritten: row.quantity, ...qty,
          ...(candidates.length ? { recipeKey: candidates[0].key } : {}) });
      } catch (err) { b.reasons.push(`Row ${row.row}, ${name}: ${err.message}`); }
    }
    if (!b.lines.length) b.reasons.push('No complete ingredient lines');
  }
  // Resolve dependencies transitively; never substitute a purchased ingredient for an
  // existing preparation whose recipe is incomplete or measured in another unit.
  let changed = true;
  while (changed) {
    changed = false;
    for (const b of all.filter(x => !x.reasons.length)) {
      for (const line of b.lines.filter(x => x.recipeKey)) {
        const sub = all.find(x => x.key === line.recipeKey);
        if (sub.reasons.length || sub.yield.unitType !== line.unitType) {
          b.reasons.push(`Row ${line.row}: ${sub.displayName} needs a complete recipe in ${line.unitType} units`);
          changed = true;
          break;
        }
      }
    }
  }
  const ready = all.filter(x => !x.reasons.length);
  const needed = new Map();
  for (const b of ready) for (const l of b.lines.filter(x => !x.recipeKey)) {
    const key = `${l.sourceName}:${l.unitType}`;
    needed.set(key, { key, name: l.sourceName, unitType: l.unitType });
    l.ingredientKey = key;
  }
  const sourceNames = [...needed.values()].map(i => ({ name: i.name, unitType: i.unitType }));
  for (const i of needed.values()) {
    if (sourceNames.some(x => x.name === i.name && x.unitType !== i.unitType)) {
      i.name += ` (measured in ${i.unitType === 'weight' ? 'g' : i.unitType === 'volume' ? 'ml' : 'units'})`;
    }
  }
  return { source: 'No Meat Naan shop Product Recipe.xlsx', policy: 'Explicit yield units only; no guessed quantities or purchase prices',
    recipes: ready, ingredients: [...needed.values()], pending: all.filter(x => x.reasons.length) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const blocks = JSON.parse(readFileSync(new URL('./recipe-workbook-blocks-2026-10-10.json', import.meta.url), 'utf8'));
  const plan = buildPlan(blocks);
  writeFileSync(new URL('./recipe-import-plan-2026-10-10.json', import.meta.url), JSON.stringify(plan, null, 2) + '\n');
  console.log(JSON.stringify({ total: blocks.length, ready: plan.recipes.length, ingredients: plan.ingredients.length,
    recipes: plan.recipes.map(r => ({ name: r.displayName, yield: r.yield, lines: r.lines.length })), pending: plan.pending.length,
    explicitButBlocked: plan.pending.filter(r => r.yield).map(r => ({ name: r.displayName, reasons: r.reasons })) }));
}
