import type { ReactNode } from 'react';
import { navigate } from '../hooks/useHashRoute';
import { Icon, type IconName } from './Icon';
const navigation: [string, IconName, string][] = [
  ['home', 'home', 'ホーム'],
  ['concerts', 'search', '探す'],
  ['saved', 'heart', 'お気に入り'],
  ['history', 'music', '音楽史'],
];
export function AppLayout({
  page,
  sample,
  children,
}: {
  page: string;
  sample: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        本文へ移動
      </a>
      <header>
        <button className="logo link" onClick={() => navigate('home')}>
          prelude.
        </button>
        <span>関東 / CLASSICAL MUSIC</span>
      </header>
      <main id="main-content" tabIndex={-1}>
        {sample && <div className="sample">DEMO · 公演情報は架空のサンプルです</div>}
        {children}
      </main>
      <nav aria-label="メインナビゲーション">
        {navigation.map(([route, icon, label]) => (
          <button
            key={route}
            className={page === route ? 'active' : ''}
            aria-current={page === route ? 'page' : undefined}
            onClick={() => navigate(route)}
          >
            <Icon name={icon} />
            {label}
          </button>
        ))}
      </nav>
    </>
  );
}
