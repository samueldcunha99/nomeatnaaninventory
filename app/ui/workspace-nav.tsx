'use client';

import Link, { useLinkStatus } from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Route } from 'next';
import { Emblem, Wordmark } from './brand-mark.tsx';
import { useTranslations } from '../i18n/provider.tsx';

export type NavigationItem = { href: Route; label: string; group: string; icon: string };

function NavigationFeedback({ label }: { label: string }) {
  const t = useTranslations();
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return <>
    <span className="workspace-navpending" aria-hidden="true" />
    <span className="sr-only" role="status">{t("Opening ")}{label}…</span>
  </>;
}

export function WorkspaceNav({ items }: { items: NavigationItem[] }) {
  const t = useTranslations();
  const pathname = usePathname();
  const currentItem = items.filter(item => pathname === item.href || pathname.startsWith(item.href + '/'))
    .sort((a, b) => b.href.length - a.href.length)[0];
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    }
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [open]);
  return (
    <>
      <button className="workspace-menu" ref={menuButton} type="button" aria-expanded={open} aria-controls="workspace-nav" onClick={() => setOpen(!open)}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={open ? 'm6 6 12 12M6 18 18 6' : 'M4 6h16M4 12h16M4 18h16'} /></svg>
        {open ? t("Close menu") : t("Menu")}
      </button>
      <aside id="workspace-nav" className={`workspace-sidebar${open ? ' is-open' : ''}`}>
        <Link className="workspace-brand" href="/" onClick={() => setOpen(false)}>
          <span className="brand-emblem-badge"><Emblem size={26} /></span>
          <Wordmark withDescriptor={false} />
        </Link>
        <nav aria-label={t("Main navigation")}>
          {['Workspace', 'Inventory', 'Settings'].map((group) => {
            const links = items.filter((item) => item.group === group);
            if (!links.length) return null;
            const destinations = links.map((item) => {
              const active = item === currentItem;
              return <Link key={item.href} href={item.href} className="workspace-navlink" aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={item.icon} /></svg>
                {t(item.label)}
                <NavigationFeedback label={t(item.label)} />
              </Link>;
            });
            if (group === 'Workspace') return <div key={group} className="workspace-primary">{destinations}</div>;
            return <details key={group} className="workspace-navgroup" open={currentItem?.group === group}>
              <summary>{t(group)}</summary>
              <div>{destinations}</div>
            </details>;
          })}
        </nav>
      </aside>
    </>
  );
}
