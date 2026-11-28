'use client';

import type { Role } from '../../src/lib/auth.ts';
import { getPageTutorial, type TutorialTopic } from '../../src/lib/page-tutorials.ts';
import { useTranslations } from '../i18n/provider.tsx';

/** Native disclosure: works before hydration and never submits or resets a form. */
export function PageTutorial({ topic, role }: { topic: TutorialTopic; role?: Role }) {
  const t = useTranslations();
  const guide = getPageTutorial(topic, role);
  return <aside className="page-tutorial no-print" aria-label={t('How this page works')} data-tutorial={topic}>
    <details>
      <summary>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="12" cy="12" r="9" /><path d="M9.5 8.5a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4M12 16v1" />
        </svg>
        {t('How this page works')}
      </summary>
      <div className="page-tutorial__body">
        <p className="page-tutorial__description">{t(guide.description)}</p>
        <ol className="page-tutorial__steps">{guide.steps.map(text => <li key={text}>{t(text)}</li>)}</ol>
        <p className="page-tutorial__result"><strong>{t('What happens next')}</strong>{' '}{t(guide.result)}</p>
      </div>
    </details>
  </aside>;
}
