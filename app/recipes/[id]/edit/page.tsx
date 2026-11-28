import { PageTutorial } from '../../../ui/page-tutorial.tsx';
import { WorkspaceHeader } from "../../../ui/workspace-header.tsx";
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { requirePermission } from '../../../../src/auth/server.ts';
import { getRecipeForEdit, listLineSources } from '../../../../src/db/recipes.ts';
import { RecipeForm } from '../../recipe-form.tsx';
import { milliBaseToBaseUnits, millipercentToPercent } from '../../../../src/lib/units.ts';
import { getTranslations } from '../../../i18n/server.ts';

export default async function EditRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requirePermission('recipes.manage');
  const t = await getTranslations();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [recipe, sources] = await Promise.all([
    getRecipeForEdit(actor, id),
    listLineSources(actor, id),
  ]);
  if (!recipe) notFound();

  return (
    <>
      <WorkspaceHeader actor={actor} title={t("Edit recipe")} />

      <main className="page" id="main-content" tabIndex={-1}>
        <p>
          <Link href={`/recipes/${recipe.id}/cost`}>← {recipe.name}</Link>
        </p>
        <h1>{t("Edit ")}{recipe.name}</h1>
        <PageTutorial topic="recipeEdit" role={actor.role} />
        <p className="prose-note">{t(" Update the ingredients, usable batch yield and preparation time. Save to review the revised cost breakdown. ")}</p>

        <RecipeForm
          sources={sources}
          submitLabel={t("Save changes")}
          initial={{
            id: recipe.id,
            name: recipe.name,
            yieldUnitType: recipe.yieldUnitType,
            // Exact round trip: what is stored comes back into the box unchanged.
            yieldQty: milliBaseToBaseUnits(recipe.yieldQtyMilliBase),
            batchMinutes: recipe.batchMinutes === null ? '' : String(recipe.batchMinutes),
            notes: recipe.notes ?? '',
            lines: recipe.lines.map((l) => ({
              sourceId: l.sourceId,
              quantity: milliBaseToBaseUnits(l.quantityMilliBase),
              // No wastage is a blank box, not a nought to clear before typing.
              wastage:
                l.wastageMillipercent === 0n ? '' : millipercentToPercent(l.wastageMillipercent),
            })),
          }}
        />
      </main>
    </>
  );
}
