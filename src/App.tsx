import { useAppState } from './hooks/useAppState';
import { FavoritesProvider } from './components/FavoritesProvider';
import { AppLayout } from './components/AppLayout';
import { AppRoutes } from './AppRoutes';
export function App() {
  const app = useAppState();
  if (app.state.status !== 'ready')
    return (
      <main>
        <p role="status">
          {app.state.status === 'error' ? 'データを読み込めませんでした。' : '読み込み中…'}
        </p>
        {app.state.status === 'error' && <button onClick={app.retry}>再試行</button>}
      </main>
    );
  return (
    <FavoritesProvider>
      <AppLayout page={app.route.split('/')[0]} sample={app.state.data.sample}>
        <AppRoutes data={app.state.data} app={app} />
      </AppLayout>
    </FavoritesProvider>
  );
}
