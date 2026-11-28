import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireSession } from '../src/auth/server.ts';
import { hasPermission } from '../src/lib/auth.ts';
import { listLowStock, countDeliveriesSince } from '../src/db/history.ts';
import { listIngredients } from '../src/db/ingredients.ts';
import { listRecipes } from '../src/db/recipes.ts';
import { startOfDayIST, TIMEZONE } from '../src/lib/time.ts';
import { formatINR, costPerPurchaseUnitPaise, milliBaseToPurchaseUnits } from '../src/lib/units.ts';
import { portionCostPaise } from '../src/lib/costing.ts';
import { PageTutorial } from './ui/page-tutorial.tsx';
import { WorkspaceHeader } from './ui/workspace-header.tsx';
import { getTranslations } from './i18n/server.ts';

export default async function HomePage() {
  const user = await requireSession();
  if (user.role === 'kitchen') redirect('/kitchen');
  const t = await getTranslations();
  const canView = hasPermission(user.role, 'ingredients.view');
  const canManage = hasPermission(user.role, 'ingredients.manage');
  const canCost = hasPermission(user.role, 'recipes.view');

  const [low, ingredients, deliveries, recipes] = await Promise.all([
    canView ? listLowStock(user) : [],
    canView ? listIngredients(user) : [],
    canView ? countDeliveriesSince(user, startOfDayIST()) : 0,
    canCost ? listRecipes(user) : [],
  ]);
  const uncosted = recipes.filter(r => !r.cost.ok);
  const recent = [...recipes].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()).slice(0, 3);
  const empty = canView && ingredients.length === 0;
  const showSetup = empty && canManage;
  const today = new Date().toLocaleDateString(t.intlLocale, {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: TIMEZONE,
  });

  // An oversold ingredient reduces the recorded value. An unvalued balance makes it incomplete.
  const shelfValuePaise = ingredients.reduce((total, i) => {
    if (i.weightedAvgCostMillipaisePerBase === null) return total;
    const rate = BigInt(i.weightedAvgCostMillipaisePerBase);
    const qty = BigInt(i.qtyMilliBase);
    return qty < 0n ? total - portionCostPaise(rate, -qty) : total + portionCostPaise(rate, qty);
  }, 0n);
  const unknownValue = ingredients.some(i => i.qtyMilliBase !== 0 && i.weightedAvgCostMillipaisePerBase === null);

  return <>
    <WorkspaceHeader actor={user} title={t('Overview')} />
    <main className="page overview" id="main-content" tabIndex={-1}>
      <div className="overview-heading">
        <div><h1>{t('Today')}</h1><p>{today}</p></div>
        {!showSetup && <div className="overview-actions">
          {hasPermission(user.role, 'orders.record') && <Link className="btn" href="/orders/new">{t('+ New order')}</Link>}
          {hasPermission(user.role, 'stock.record') && <Link className="btn btn--secondary" href="/stock/receipt">{t('Record a delivery')}</Link>}
          {hasPermission(user.role, 'production.record') && <Link className="btn btn--secondary" href="/production">{t('Record a batch')}</Link>}
        </div>}
      </div>

      {empty && <section className="overview-panel setup-panel">
        <h2>{t('Nothing is being tracked yet.')}</h2>
        {showSetup ? <div className="overview-actions">
          <Link className="btn" href="/ingredients/new">{t('Add the first ingredient')}</Link>
          <Link className="btn btn--secondary" href="/stock/import">{t('Import stock file')}</Link>
        </div> : <p>{t('Ask an owner or manager to add the first ingredient.')}</p>}
      </section>}

      {canView && !empty && <ul className="overview-totals" aria-label={t('Inventory')}>
        <li><Link href="/ingredients"><span>{t('Ingredients')}</span><strong>{ingredients.length}</strong>
          <small>{unknownValue ? t('Stock value incomplete') : <>{formatINR(shelfValuePaise)}{t(' at recorded quantities ')}</>}</small>
        </Link></li>
        <li><Link href="/stock/history"><span>{t('Deliveries today')}</span><strong>{deliveries}</strong>
          <small>{deliveries ? t('recorded since midnight') : t('none recorded yet')}</small>
        </Link></li>
        <li><Link href="/stock/low"><span>{t('Need reordering')}</span><strong className={low.length ? 'text-warn' : undefined}>{low.length}</strong>
          <small>{t('of {0} ingredients', { '0': ingredients.length })}</small>
        </Link></li>
      </ul>}

      <div className="overview-columns">
        {(low.length > 0 || uncosted.length > 0) && <section className="overview-panel">
          {low.length > 0 && <>
            <div className="overview-list-heading"><h2>{t('Low stock')}</h2><Link href="/stock/low">{t('View all')} ({low.length})</Link></div>
            <ul className="overview-list">{low.slice(0, 3).map(row => <li key={row.ingredientId}>
              <span><b>{row.name}</b><small>{t('reorder at {0} {1}', { '0': milliBaseToPurchaseUnits(row.lowStockThresholdMilliBase, row.purchaseUnitInBase), '1': row.purchaseUnit })}</small></span>
              <span className={row.qtyMilliBase < 0 ? 'text-danger' : ''}>{milliBaseToPurchaseUnits(row.qtyMilliBase, row.purchaseUnitInBase)} {row.purchaseUnit}
                <small>{row.qtyMilliBase < 0 ? t('Oversold') : t('On hand')}</small>
              </span>
            </li>)}</ul>
          </>}
          {low.length === 0 && <h2>{t('Needs you')}</h2>}
          {uncosted.length > 0 && <details className="overview-missing">
            <summary>{t('Missing ingredient costs')} ({uncosted.length})</summary>
            <ul className="overview-list">{uncosted.map(recipe => <li key={recipe.id}>
              <Link href={`/recipes/${recipe.id}/cost`}><b>{recipe.name}</b>
                {!recipe.cost.ok && <small>{recipe.cost.problem ? t.message(recipe.cost.problem) :
                  t('{0} have no complete recorded cost', { '0': recipe.cost.missing.map(m => m.name).join(', ') })}</small>}
              </Link>
            </li>)}</ul>
          </details>}
        </section>}
        {canCost && (!empty || recent.length > 0) && <section className="overview-panel">
          <div className="overview-list-heading"><h2>{t('Your recipes')}</h2>{recent.length > 0 && <Link href="/recipes">{t('View all')} ({recipes.length})</Link>}</div>
          {recent.length ? <ul className="overview-list">{recent.map(recipe => <li key={recipe.id}>
            <Link className="overview-recipe" href={`/recipes/${recipe.id}/cost`}>
              <span><b>{recipe.name}</b><small>{t('Yield')} · {t.quantity(recipe.yieldQtyMilliBase, recipe.yieldUnitType)}</small></span>
              <span>{recipe.cost.ok ? <>{formatINR(costPerPurchaseUnitPaise(recipe.cost.rateMillipaisePerBase, recipe.yieldUnitType === 'count' ? 1 : 1000))}
                {' / '}{t(recipe.yieldUnitType === 'count' ? 'unit' : recipe.yieldUnitType === 'weight' ? 'kg' : 'litre')}
                {!recipe.cost.overheadComplete && <small>{t('Known costs only')}</small>}</> : t('No cost yet')}</span>
            </Link>
          </li>)}</ul> : <Link className="btn btn--secondary" href="/recipes/new">{t('+ Create a recipe')}</Link>}
        </section>}
      </div>

      {canView && !empty && <form method="get" action="/ingredients" className="overview-search">
        <label htmlFor="find">{t('Find an ingredient')}</label>
        <div><input className="input" id="find" name="q" placeholder={t('Ingredient name')} autoComplete="off" />
        <button type="submit" className="btn btn--secondary">{t('Search')}</button></div>
      </form>}
      <PageTutorial topic="overview" role={user.role} />
    </main>
  </>;
}
