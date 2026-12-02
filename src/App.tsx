import { useAppState } from './hooks/useAppState';
import { catalog } from './components/catalog';
import { HomePage } from './pages/HomePage';
import { HistoryPage } from './pages/HistoryPage';
import { ComposerPage } from './pages/ComposerPage';
import { WorkPage } from './pages/WorkPage';
import { ConcertPage } from './pages/ConcertPage';
import { SavedPage } from './pages/SavedPage';
import { ConcertsPage } from './pages/ConcertsPage';
export function App() {
  const {
    data,
    error,
    route,
    era,
    setEra,
    query,
    setQuery,
    area,
    setArea,
    mood,
    setMood,
    date,
    setDate,
    saved,
    go,
    toggle,
  } = useAppState();
  if (!data)
    return (
      <main>
        {error ? 'データを読み込めませんでした。' : '読み込み中…'}
        {error && <button onClick={() => location.reload()}>再試行</button>}
      </main>
    );
  const { eras, composers, works, concerts } = data;
  const [page, id] = route.split('/');
  const selected = eras.find((e) => e.id === era) || eras[0];
  const composer = composers.find((c) => c.id === id);
  const work = works.find((w) => w.id === id);
  const concert = concerts.find((c) => c.id === id);
  const { spotify, price, cards, workRows } = catalog({ composers, saved, go, toggle });
  return (
    <>
      <header>
        <button className="logo link" onClick={() => go('home')}>
          prelude.
        </button>
        <span>関東 / CLASSICAL MUSIC</span>
      </header>
      <main>
        {data.sample && <div className="sample">DEMO · 公演情報は架空のサンプルです</div>}
        {page === 'home' ? (
          <HomePage
            eras={eras}
            composers={composers}
            concerts={concerts}
            works={works}
            era={era}
            setEra={setEra}
            go={go}
            query={query}
            setQuery={setQuery}
          />
        ) : page === 'history' ? (
          <HistoryPage
            eras={eras}
            era={era}
            setEra={setEra}
            selected={selected}
            composers={composers}
            works={works}
            go={go}
          />
        ) : page === 'composer' && composer ? (
          <ComposerPage
            composers={composers}
            key={id}
            composer={composer}
            setEra={setEra}
            go={go}
            workRows={workRows}
            works={works}
            id={id}
            cards={cards}
            concerts={concerts}
          />
        ) : page === 'work' && work ? (
          <WorkPage
            work={work}
            composer={composers.find((c) => c.id === work.composerId)}
            go={go}
            spotify={spotify}
            cards={cards}
            concerts={concerts}
            id={id}
          />
        ) : page === 'concert' && concert ? (
          <ConcertPage
            spotify={spotify}
            concert={concert}
            go={go}
            price={price}
            toggle={toggle}
            id={id}
            saved={saved}
            workRows={workRows}
            works={works}
          />
        ) : page === 'saved' ? (
          <SavedPage go={go} cards={cards} concerts={concerts} saved={saved} />
        ) : page === 'concerts' ? (
          <ConcertsPage
            go={go}
            query={query}
            setQuery={setQuery}
            area={area}
            setArea={setArea}
            mood={mood}
            setMood={setMood}
            date={date}
            setDate={setDate}
            concerts={concerts}
            cards={cards}
            works={works}
            composers={composers}
          />
        ) : (
          <>
            <h1>ページが見つかりません</h1>
            <button onClick={() => go('home')}>ホームへ</button>
          </>
        )}
      </main>
      <nav>
        {[
          ['home', '⌂', 'ホーム'],
          ['concerts', '⌕', '探す'],
          ['saved', '♡', 'お気に入り'],
          ['history', '♫', '音楽史'],
        ].map(([r, i, n]) => (
          <button
            className={page === r ? 'active' : ''}
            aria-current={page === r ? 'page' : undefined}
            key={r}
            onClick={() => go(r)}
          >
            <span>{i}</span>
            {n}
          </button>
        ))}
      </nav>
    </>
  );
}
