import { upcomingConcerts } from './catalog';
import type { Data } from './types';
import type { useAppState } from './hooks/useAppState';
import { HomePage } from './pages/HomePage';
import { HistoryPage } from './pages/HistoryPage';
import { ComposerPage } from './pages/ComposerPage';
import { WorkPage } from './pages/WorkPage';
import { ConcertPage } from './pages/ConcertPage';
import { SavedPage } from './pages/SavedPage';
import { ConcertsPage } from './pages/ConcertsPage';
type Props = { data: Data; app: ReturnType<typeof useAppState> };
export function AppRoutes({ data, app }: Props) {
  const { eras, composers, works, concerts } = data;
  const { route, era, setEra, go, filters, updateFilter, clearFilters } = app;
  const [page, id] = route.split('/');
  const upcoming = upcomingConcerts(concerts, app.today);
  switch (page) {
    case 'home':
      return (
        <HomePage
          eras={eras}
          composers={composers}
          works={works}
          concerts={upcoming}
          era={era}
          setEra={setEra}
          go={go}
          query={filters.query}
          setQuery={(value) => updateFilter('query', value)}
        />
      );
    case 'history':
      return (
        <HistoryPage
          eras={eras}
          era={era}
          setEra={setEra}
          selected={eras.find((item) => item.id === era) ?? eras[0]}
          composers={composers}
          works={works}
          go={go}
        />
      );
    case 'composer': {
      const composer = composers.find((item) => item.id === id);
      if (composer)
        return (
          <ComposerPage
            key={composer.id}
            composer={composer}
            composers={composers}
            view={app.composerViews[composer.id] ?? { tab: 'works', category: '' }}
            onViewChange={(view) => app.setComposerView(composer.id, view)}
            go={go}
            works={works}
            concerts={upcoming}
          />
        );
      break;
    }
    case 'work': {
      const work = works.find((item) => item.id === id);
      if (work)
        return (
          <WorkPage
            work={work}
            composer={composers.find((item) => item.id === work.composerId)}
            go={go}
            concerts={upcoming}
          />
        );
      break;
    }
    case 'concert': {
      const concert = concerts.find((item) => item.id === id);
      if (concert)
        return <ConcertPage concert={concert} composers={composers} go={go} works={works} />;
      break;
    }
    case 'saved':
      return <SavedPage go={go} concerts={concerts} today={app.today} />;
    case 'concerts':
      return (
        <ConcertsPage
          today={app.today}
          go={go}
          filters={filters}
          updateFilter={updateFilter}
          clearFilters={clearFilters}
          concerts={concerts}
          works={works}
          composers={composers}
        />
      );
  }
  return (
    <>
      <h1>ページが見つかりません</h1>
      <button onClick={() => go('home')}>ホームへ</button>
    </>
  );
}
