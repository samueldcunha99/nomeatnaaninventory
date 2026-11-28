import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { correctName, parseAmount, buildPlan } from './recipe-import-plan.mjs';

const block = (name, titleRow, yieldText, entries = [['Butter', '10 gm']]) => ({
  sheet: 'Cloud kitchen dessert', name, titleRow,
  rows: [...entries.map(([name, quantity], i) => ({ row: titleRow + i + 1, name, quantity, referenceRs: '' })),
    { row: titleRow + 10, name: '', quantity: 'Yield', referenceRs: yieldText }],
});

test('corrects Brownies and clear spelling mistakes without changing chocolate strength', () => {
  assert.equal(correctName('WALNUT browni'), 'Walnut brownies');
  assert.equal(correctName('Cinnemon roll'), 'Cinnamon roll');
  assert.equal(correctName('BAKEING POWER'), 'Baking powder');
  assert.equal(correctName('VANHOUTTON CHOCOLATE (46.5% )'), 'Van houten chocolate (46.5%)');
});
test('converts quantities exactly, including fractions of a gram', () => {
  assert.deepEqual(parseAmount('0.4 gm'), { unitType: 'weight', milliBase: '400' });
  assert.deepEqual(parseAmount('1 kg'), { unitType: 'weight', milliBase: '1000000' });
  assert.deepEqual(parseAmount('1.5 lit'), { unitType: 'volume', milliBase: '1500000' });
  assert.throws(() => parseAmount('0.0001 g'));
});
test('refuses missing units, guessed conversions and conflicting yields', () => {
  for (const text of ['800', '1 cup', '1 pinch', '1/2 TSP', 'Half kg-2pcs', '40 GM EACH']) {
    assert.throws(() => parseAmount(text, { yieldOnly: true }), text);
  }
});
test('keeps duplicate recipe versions separate', () => {
  const p = buildPlan([block('Plain browni', 1, '9 pcs'), block('Plain brownie', 20, '12 pcs')]);
  assert.deepEqual(p.recipes.map(r => r.displayName), ['Plain brownies (version 1)', 'Plain brownies (version 2)']);
  assert.deepEqual(p.recipes.map(r => r.yield.milliBase), ['9000', '12000']);
});
test('an incomplete line holds the whole recipe instead of dropping an ingredient', () => {
  const p = buildPlan([block('Cake', 1, '9 pcs', [['Butter', '10 gm'], ['Salt', '']])]);
  assert.equal(p.recipes.length, 0);
  assert.match(p.pending[0].reasons.join(), /Salt/);
});
test('preparation spelling aliases retain dependency on the incomplete preparation', () => {
  const p = buildPlan([block('Belgium cho ghanash', 1, '1500'),
    block('Cheesecake', 20, '9 pcs', [['Chocolate ganache belgium', '100 gm']])]);
  assert.equal(p.recipes.length, 0);
  assert.equal(p.ingredients.length, 0);
  assert.match(p.pending[1].reasons.join(), /Belgium chocolate ganache needs a complete recipe/);
});
test('holds ambiguous recipe versions and mismatched sub-recipe units', () => {
  const ambiguous = buildPlan([block('Ganache', 1, '1 kg'), block('Ganache', 20, '2 kg'),
    block('Cake', 40, '9 pcs', [['Ganache', '10 gm']])]);
  assert.match(ambiguous.pending[0].reasons.join(), /Choose the version/);
  const mismatch = buildPlan([block('Ganache', 1, '2 cake loaf'), block('Cake', 20, '9 pcs', [['Ganache', '10 gm']])]);
  assert.equal(mismatch.recipes.length, 1);
  assert.match(mismatch.pending[0].reasons.join(), /weight units/);
});
test('qualifies both ingredient records when the workbook measures them differently', () => {
  const p = buildPlan([block('Drink', 1, '500 ml', [['Water', '400 ml']]),
    block('Cake', 20, '9 pcs', [['Water', '80 gm']])]);
  assert.deepEqual(p.ingredients.map(i => i.name), ['Water (measured in ml)', 'Water (measured in g)']);
});
test('workbook preserves all 245 blocks and only imports complete explicit-unit recipes', () => {
  const blocks = JSON.parse(readFileSync(new URL('./recipe-workbook-blocks-2026-10-10.json', import.meta.url)));
  const p = buildPlan(blocks);
  assert.equal(p.recipes.length + p.pending.length, 245);
  assert.equal(p.recipes.length, 20);
  assert.equal(p.ingredients.length, 60);
  assert.equal(p.recipes.filter(r => /brownies/i.test(r.displayName)).length, 3);
  assert.ok(p.recipes.every(r => r.lines.length && r.yield && !r.reasons.length));
});

test('reuses an explicitly written yeast measurement only inside the same recipe', () => {
  const p = buildPlan([block('Focaccia', 1, '4 bread', [['Yeast', '1/4 TSP, 2 GM'], ['YEAST', '1/4 TSP']])]);
  assert.equal(p.recipes.length, 1);
  assert.deepEqual(p.recipes[0].lines.map(l => l.milliBase), ['2000', '2000']);
  assert.deepEqual(p.recipes[0].lines.map(l => l.conversionSourceRow), [2, 2]);
});
test('does not reuse spoon weights across ingredients or across recipes', () => {
  const otherIngredient = buildPlan([block('Focaccia', 1, '4 bread', [['Yeast', '1/4 TSP, 2 GM'], ['Salt', '1/4 TSP']])]);
  assert.equal(otherIngredient.recipes.length, 0);
  const otherRecipe = buildPlan([block('Focaccia', 1, '4 bread', [['Yeast', '1/4 TSP, 2 GM']]),
    block('Bread', 20, '4 bread', [['Yeast', '1/4 TSP']])]);
  assert.equal(otherRecipe.recipes.length, 1);
  assert.match(otherRecipe.pending[0].reasons.join(), /Unclear quantity/);
});
test('does not scale a spoon weight or hide contradictory measurements', () => {
  const differentSpoon = buildPlan([block('Focaccia', 1, '4 bread', [['Yeast', '1/4 TSP, 2 GM'], ['Yeast', '1/2 TSP']])]);
  assert.equal(differentSpoon.recipes.length, 0);
  const conflict = buildPlan([block('Focaccia', 1, '4 bread', [['Yeast', '1/4 TSP, 2 GM'], ['Yeast', '1/4 TSP, 3 GM']])]);
  assert.equal(conflict.recipes.length, 0);
  assert.match(conflict.pending[0].reasons.join(), /Conflicting explicit measurements/);
});
test('source focaccia has its explicit yield and both yeast entries preserved', () => {
  const blocks = JSON.parse(readFileSync(new URL('./recipe-workbook-blocks-2026-10-10.json', import.meta.url)));
  const r = buildPlan(blocks).recipes.find(r => r.key === 'Cloud kitchen dessert:1060');
  assert.equal(r.yield.milliBase, '4000');
  assert.equal(r.lines.length, 11);
  assert.deepEqual(r.lines.filter(l => l.sourceName === 'Yeast').map(l => [l.row, l.milliBase, l.conversionSourceRow]),
    [[1064, '2000', 1064], [1069, '2000', 1064]]);
});
