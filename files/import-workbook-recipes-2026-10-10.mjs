// Local, create-only workbook import. Prices and stock do not come from recipe sheets.
import { readFileSync, writeFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { z } from 'zod';
import { buildPlan } from './recipe-import-plan.mjs';
import { assertAcyclicWithinDepth } from '../src/lib/costing.ts';

const args = process.argv.slice(2);
const value = flag => args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined;
if (!args.includes('--tenant') || value('--tenant') !== 'NoMeatNaan') {
  throw new Error('Pass --tenant NoMeatNaan explicitly.');
}
const commit = args.includes('--commit');
const verifyOnly = args.includes('--verify-only');
const workbook = 'C:/Users/samue/Downloads/No Meat Naan shop Product Recipe.xlsx';
const sourceHash = createHash('sha256').update(readFileSync(workbook)).digest('hex');
const blocks = JSON.parse(readFileSync(new URL('./recipe-workbook-blocks-2026-10-10.json', import.meta.url)));
const plan = buildPlan(blocks);
const runDate = value('--run-date') ?? '2026-10-10';
if (!/^\d{4}-\d{2}-\d{2}$/.test(runDate)) throw new Error('Invalid run date');
if (value('--only-key')) {
  const selected = plan.recipes.filter(r => r.key === value('--only-key'));
  assert.equal(selected.length, 1, 'Selected recipe is not complete');
  plan.recipes = selected;
  const needed = new Set(selected.flatMap(r => r.lines.map(l => l.ingredientKey).filter(Boolean)));
  plan.ingredients = plan.ingredients.filter(i => needed.has(i.key));
}
const reportPath = new URL(`./recipe-import-${verifyOnly ? 'verification' : 'result'}-${runDate}.json`, import.meta.url);
const unit = z.enum(['weight', 'volume', 'count']);
const integer = z.string().regex(/^[1-9]\d*$/).max(16)
  .refine(s => BigInt(s) <= BigInt(Number.MAX_SAFE_INTEGER), 'Quantity exceeds exact integer range');
const name = z.string().trim().min(1).max(120);
const Ingredient = z.object({ name, unitType: unit, brand: z.null(),
  purchaseUnit: z.enum(['g', 'ml', 'unit']), purchaseUnitInBase: z.literal(1),
  lowStockThresholdMilliBase: z.literal(0) });
const Recipe = z.object({ name, yieldUnitType: unit,
  yieldQtyMilliBase: z.bigint().positive().max(BigInt(Number.MAX_SAFE_INTEGER)),
  batchMinutes: z.null(), notes: z.string().max(2000),
  lines: z.array(z.object({ ingredientId: z.string().uuid().nullable(),
    subRecipeId: z.string().uuid().nullable(), entryUnitType: unit,
    quantityMilliBase: z.bigint().positive().max(BigInt(Number.MAX_SAFE_INTEGER)),
    wastageMillipercent: z.literal(0n) }).refine(l => Boolean(l.ingredientId) !== Boolean(l.subRecipeId)))
    .min(1) });

// Validate the whole plan BEFORE opening a connection or making any change.
for (const i of plan.ingredients) { name.parse(i.name); unit.parse(i.unitType); }
const graph = new Map(plan.recipes.map(r => [r.key, { id: r.key, name: r.displayName,
  yieldUnitType: unit.parse(r.yield.unitType), yieldQtyMilliBase: BigInt(integer.parse(r.yield.milliBase)),
  lines: r.lines.map(l => ({ ingredientId: l.ingredientKey ?? null, subRecipeId: l.recipeKey ?? null,
    quantityMilliBase: BigInt(integer.parse(l.milliBase)), wastageMillipercent: 0n })) }]));
for (const id of graph.keys()) assertAcyclicWithinDepth(id, graph);
for (const r of plan.recipes) name.parse(r.displayName);

// Select runtime settings only; migration and bootstrap passwords never enter this process.
const privateEnv = parseEnv(readFileSync(new URL('../.env.supabase.local', import.meta.url), 'utf8'));
for (const key of Object.keys(process.env)) {
  if (/^(DATABASE_MIGRATION_URL|APP_DB_PASSWORD|OWNER_|SEED_|BOOTSTRAP_)/.test(key)) delete process.env[key];
}
for (const key of ['DATABASE_URL', 'DATABASE_SSL_CA']) process.env[key] = privateEnv[key];
process.env.DATABASE_MAX_CONNECTIONS = '1';
process.env.NODE_ENV = 'production';
const connection = new URL(process.env.DATABASE_URL);
if (decodeURIComponent(connection.username) !== 'cafe_app.oqvedplcgidrvbggimnr' ||
    connection.hostname !== 'aws-0-ap-southeast-1.pooler.supabase.com') {
  throw new Error('Unexpected database destination or privileged role.');
}
const { db, sql } = await import('../src/db/client.ts');
const { and, eq, isNull, count } = await import('drizzle-orm');
const { tenants, users, ingredients, recipes, stockMovements, menuItems } = await import('../src/db/schema.ts');
const { createIngredient, listIngredients } = await import('../src/db/ingredients.ts');
const { saveRecipe, loadRecipeGraph, listRecipes } = await import('../src/db/recipes.ts');
const result = { source: plan.source, sourceHash, runDate, commit, createdIngredients: [], createdRecipes: [] };
const persist = () => writeFileSync(reportPath, JSON.stringify(result, null, 2) + '\n');
const notes = r => [
  `Source: ${plan.source}; sheet: ${r.sheet}; title row: ${r.titleRow}.`,
  `Original title: ${r.name}. Workbook SHA256: ${sourceHash}.`,
  `Yield as written: ${r.rows.filter(x => /^(yield|yeild)$/i.test(x.quantity)).map(x => x.referenceRs).join('; ')}.`,
  'Quantities preserved. Workbook RS values are references, not recorded purchase prices.',
  'Batch time and overhead remain unset. No wastage allowance was supplied.',
  ...r.rows.filter(x => x.name && x.quantity === '0' && x.referenceRs === '0').map(x => `Omitted declared zero: row ${x.row}, ${x.name}.`),
  ...r.lines.map(l => `Row ${l.row}: ${l.sourceName}, ${l.asWritten}.`),
  ...r.lines.filter(l => l.conversionSourceRow && l.conversionSourceRow !== l.row)
    .map(l => `Row ${l.row} uses the explicit measurement for this ingredient from row ${l.conversionSourceRow} in this recipe.`),
].join('\n');
const signature = lines => lines.map(l => [l.ingredientId ?? '', l.subRecipeId ?? '',
  String(l.quantityMilliBase), String(l.wastageMillipercent)].join('|')).sort();

try {
  const cafe = await db.select({ id: tenants.id, name: tenants.name }).from(tenants)
    .where(eq(tenants.name, 'NoMeatNaan'));
  assert.equal(cafe.length, 1, 'Expected exactly the selected cafe');
  const owners = await db.select({ id: users.id, tenantId: users.tenantId, role: users.role })
    .from(users).where(and(eq(users.tenantId, cafe[0].id), eq(users.email, 'support@nomeatnaan.com'),
      eq(users.role, 'owner'), eq(users.isActive, true), isNull(users.deletedAt)));
  assert.equal(owners.length, 1, 'Expected the active owner');
  const actor = owners[0];
  result.tenant = cafe[0].name;
  const existingIngredients = await db.select({ id: ingredients.id, name: ingredients.name,
    unitType: ingredients.unitType, isActive: ingredients.isActive, deletedAt: ingredients.deletedAt })
    .from(ingredients).where(eq(ingredients.tenantId, actor.tenantId));
  const existingRecipes = await db.select({ id: recipes.id, name: recipes.name, notes: recipes.notes,
    deletedAt: recipes.deletedAt }).from(recipes).where(eq(recipes.tenantId, actor.tenantId));
  const existingGraph = await loadRecipeGraph(actor);
  const ingredientIds = new Map();
  const recipeIds = new Map();
  const lower = s => s.toLowerCase();
  const ingredientInputs = plan.ingredients.map(i => ({ ...i, input: Ingredient.parse({ name: i.name,
    unitType: i.unitType, brand: null, purchaseUnit: i.unitType === 'weight' ? 'g' : i.unitType === 'volume' ? 'ml' : 'unit',
    purchaseUnitInBase: 1, lowStockThresholdMilliBase: 0 }) }));
  for (const i of ingredientInputs) {
    const matches = existingIngredients.filter(x => lower(x.name) === lower(i.name));
    assert.ok(matches.length <= 1, `Duplicate existing ingredient: ${i.name}`);
    if (matches.length) {
      const x = matches[0];
      assert.ok(!x.deletedAt && x.isActive && x.unitType === i.unitType, `Incompatible existing ingredient: ${i.name}`);
      ingredientIds.set(i.key, x.id);
    }
  }
  for (const r of plan.recipes) {
    assert.ok(notes(r).length <= 2000, `Notes too long: ${r.displayName}`);
    const matches = existingRecipes.filter(x => lower(x.name) === lower(r.displayName));
    assert.ok(matches.length <= 1, `Duplicate existing recipe: ${r.displayName}`);
    if (matches.length) {
      const x = matches[0];
      // HTML textarea submission uses CRLF. Compare text after newline normalization.
      assert.ok(!x.deletedAt && x.notes?.replace(/\r\n/g, '\n') === notes(r), `Existing recipe differs; refusing overwrite: ${r.displayName}`);
      recipeIds.set(r.key, x.id);
    }
  }
  const stockCount = async () => (await db.select({ n: count() }).from(stockMovements)
    .where(eq(stockMovements.tenantId, actor.tenantId)))[0].n;
  const menuCount = async () => (await db.select({ n: count() }).from(menuItems)
    .where(eq(menuItems.tenantId, actor.tenantId)))[0].n;
  const before = { stockMovements: await stockCount(), menuItems: await menuCount() };
  result.before = { ...before, ingredients: existingIngredients.length, recipes: existingRecipes.length };
  console.log(JSON.stringify({ mode: verifyOnly ? 'verify only' : commit ? 'commit' : 'dry run', tenant: cafe[0].name,
    readyRecipes: plan.recipes.length, neededIngredients: ingredientInputs.length,
    newIngredients: ingredientInputs.length - ingredientIds.size,
    newRecipes: plan.recipes.length - recipeIds.size, pending: plan.pending.length, before: result.before }));
  if (!commit && !verifyOnly) {
    result.dryRunPassed = true;
    persist();
  } else {
    if (verifyOnly) {
      assert.equal(ingredientIds.size, ingredientInputs.length, 'Verification cannot create ingredients');
      assert.equal(recipeIds.size, plan.recipes.length, 'Verification cannot create recipes');
    }
    // Each creation uses the ordinary app writer, including its role check and audit.
    for (const i of ingredientInputs) {
      if (ingredientIds.has(i.key)) continue;
      const row = await createIngredient(actor, Ingredient.parse(i.input));
      ingredientIds.set(i.key, row.id);
      result.createdIngredients.push({ key: i.key, name: i.name, id: row.id });
      persist();
      if (result.createdIngredients.length % 10 === 0) console.log(`Created ${result.createdIngredients.length} ingredients`);
    }
    const remaining = [...plan.recipes];
    while (remaining.length) {
      const index = remaining.findIndex(r => r.lines.every(l => !l.recipeKey || recipeIds.has(l.recipeKey)));
      assert.ok(index >= 0, 'Unresolved preparation dependency');
      const [r] = remaining.splice(index, 1);
      const input = Recipe.parse({ name: r.displayName, yieldUnitType: r.yield.unitType,
        yieldQtyMilliBase: BigInt(r.yield.milliBase), batchMinutes: null, notes: notes(r),
        lines: r.lines.map(l => ({ ingredientId: l.recipeKey ? null : ingredientIds.get(l.ingredientKey),
          subRecipeId: l.recipeKey ? recipeIds.get(l.recipeKey) : null, entryUnitType: l.unitType,
          quantityMilliBase: BigInt(l.milliBase), wastageMillipercent: 0n })) });
      if (recipeIds.has(r.key)) {
        const existing = existingGraph.get(recipeIds.get(r.key));
        assert.ok(existing && existing.yieldUnitType === input.yieldUnitType &&
          existing.yieldQtyMilliBase === input.yieldQtyMilliBase && existing.batchMinutes === null,
        `Existing recipe differs: ${r.displayName}`);
        assert.deepEqual(signature(existing.lines), signature(input.lines), r.displayName);
      } else {
        const id = await saveRecipe(actor, Recipe.parse(input));
        recipeIds.set(r.key, id);
        result.createdRecipes.push({ key: r.key, name: r.displayName, id });
        persist();
        console.log(`Saved ${result.createdRecipes.length}: ${r.displayName}`);
      }
    }
    const verifiedGraph = await loadRecipeGraph(actor);
    for (const r of plan.recipes) {
      const saved = verifiedGraph.get(recipeIds.get(r.key));
      assert.equal(saved.name, r.displayName);
      assert.equal(saved.yieldUnitType, r.yield.unitType);
      assert.equal(saved.yieldQtyMilliBase, BigInt(r.yield.milliBase));
      assert.deepEqual(signature(saved.lines), signature(r.lines.map(l => ({
        ingredientId: l.recipeKey ? null : ingredientIds.get(l.ingredientKey),
        subRecipeId: l.recipeKey ? recipeIds.get(l.recipeKey) : null,
        quantityMilliBase: BigInt(l.milliBase), wastageMillipercent: 0n }))), r.displayName);
    }
    assert.equal(await stockCount(), before.stockMovements, 'Import must not create stock or prices');
    assert.equal(await menuCount(), before.menuItems, 'Import must not create selling prices');
    const costing = await listRecipes(actor);
    const imported = costing.filter(r => [...recipeIds.values()].includes(r.id));
    assert.equal(imported.length, plan.recipes.length);
    if (before.stockMovements === 0) assert.ok(imported.every(r => !r.cost.ok), 'Without purchases every recipe must remain uncosted');
    result.after = { ingredients: (await listIngredients(actor, { activeOnly: false })).length,
      recipes: verifiedGraph.size, stockMovements: await stockCount(), menuItems: await menuCount() };
    result.verified = true;
    persist();
    console.log(JSON.stringify({ verified: true, createdIngredients: result.createdIngredients.length,
      createdRecipes: result.createdRecipes.length, after: result.after }));
  }
} finally {
  await sql.end();
}
