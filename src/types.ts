export type Era = {
  representativeWorkIds: string[];
  id: string;
  name: string;
  years: string;
  description: string;
  contextTitle?: string;
  context?: string;
  sound?: string;
  headline?: string;
  story?: string;
  timeline?: string[];
  listen?: string;
  sources?: { title: string; url: string }[];
};
export type Composer = {
  id: string;
  name: string;
  eraId: string;
  birth: number;
  birthApproximate?: boolean;
  death: number;
  portrait?: string;
  profile?: string;
  relationships?: { id: string; label: string }[];
};
export type WorkArticle = {
  background: string;
  titleOrigin?: string;
  movements?: { title: string; description: string }[];
  listening: string;
  episode?: string;
  sources?: { title: string; url: string }[];
};
export type Work = {
  id: string;
  composerId: string;
  title: string;
  guide?: string;
  article?: WorkArticle;
  compositionYear?: number;
  compositionPeriod?: string;
  featured?: boolean;
};
export type Concert = {
  id: string;
  title: string;
  date: string;
  venue: string;
  area: string;
  price: number | null;
  workIds: string[];
  composerIds?: string[];
  mood: string;
  sourceUrl?: string;
  time?: string;
  ticketUrl?: string;
  program?: string[];
};
export type Data = {
  eras: Era[];
  composers: Composer[];
  works: Work[];
  concerts: Concert[];
  sample: boolean;
};
