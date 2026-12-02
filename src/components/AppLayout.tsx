import type { ReactNode } from 'react';
import { navigate } from '../hooks/useHashRoute';
const navigation = [
  ['home', '⌂', 'ホーム'],
  ['concerts', '⌕', '探す'],
  ['saved', '♡', 'お気に入り'],
  ['history', '♫', '音楽史'],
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
      <header>
        <button className="logo link" onClick={() => navigate('home')}>
          prelude.
        </button>
        <span>関東 / CLASSICAL MUSIC</span>
      </header>
      <main>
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
            <span>{icon}</span>
            {label}
          </button>
        ))}
      </nav>
    </>
  );
}
