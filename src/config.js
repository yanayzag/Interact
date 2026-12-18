// ---- Event & community settings (edit here) ----
export const EVENT = {
  name: 'כנס LearnIN',
  dateISO: '2026-12-24T09:00:00+02:00',
  dateLabel: '24.12',
  place: 'כפר המכביה',
};

// Link to the LearnIN community on LinkedIn (used by the selfie "share to community" button)
export const COMMUNITY_URL = 'https://www.linkedin.com/groups/13078401/';
export const HASHTAGS = '#LearnIN #ברווזיLearnIN';

export const LOGO_URL = '/logo.png';

export const START_DUCKS = 10;

// 10 duck colours (sampled from the duck art in public/ducks). base = body colour, beak = beak colour of the vector fallback.
export const COLORS = [
  { id: 0, name: 'צהוב', plural: 'צהובים', base: '#F4C403', beak: '#F28C18' },
  { id: 1, name: 'כתום', plural: 'כתומים', base: '#F97F02', beak: '#D9480F' },
  { id: 2, name: 'אדום', plural: 'אדומים', base: '#E81816', beak: '#F5A524' },
  { id: 3, name: 'ורוד', plural: 'ורודים', base: '#F7639C', beak: '#F28C18' },
  { id: 4, name: 'סגול', plural: 'סגולים', base: '#9132A9', beak: '#F5A524' },
  { id: 5, name: 'כחול', plural: 'כחולים', base: '#0460CB', beak: '#F5A524' },
  { id: 6, name: 'טורקיז', plural: 'טורקיז', base: '#0BC6BD', beak: '#F28C18' },
  { id: 7, name: 'ירוק', plural: 'ירוקים', base: '#47C016', beak: '#F5A524' },
  { id: 8, name: 'שחור', plural: 'שחורים', base: '#2A2A30', beak: '#F5A524' },
  { id: 9, name: 'לבן', plural: 'לבנים', base: '#ECE9E4', beak: '#F28C18' },
];
