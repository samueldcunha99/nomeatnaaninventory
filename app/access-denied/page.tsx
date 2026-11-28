import Link from 'next/link';
import { requireSession } from '../../src/auth/server.ts';
import { getTranslations } from '../i18n/server.ts';
import { WorkspaceHeader } from '../ui/workspace-header.tsx';
import { PageTutorial } from '../ui/page-tutorial.tsx';

export default async function AccessDeniedPage() {
  const actor = await requireSession();
  const t = await getTranslations();
  return <>
    <WorkspaceHeader actor={actor} title={t('Access restricted')} />
    <main className="page" id="main-content" tabIndex={-1}>
      <h1>{t('Access restricted')}</h1>
      <PageTutorial topic="accessDenied" role={actor.role} />
      {actor.role === 'kitchen'
        ? <Link className="btn" href="/kitchen">{t('Kitchen board')}</Link>
        : <Link className="btn" href="/">{t('Back to overview')}</Link>}
    </main>
  </>;
}
