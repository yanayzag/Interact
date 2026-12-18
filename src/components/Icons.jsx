const P = (d) => (props) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>{d}</svg>
);
export const IconDucks = P(<><path d="M4 14c0 3.5 3 6 8 6s8-2 8-5c0-2-1.5-3-3-3H13" /><circle cx="15" cy="7" r="3.2" /><path d="M18 7h3l-2 1.5" /><path d="M4 14c-.5-2 0-4 1-5 1 2 3 3 6 3" /></>);
export const IconSwap = P(<><path d="M7 4 3 8l4 4" /><path d="M3 8h14" /><path d="m17 12 4 4-4 4" /><path d="M21 16H7" /></>);
export const IconBoard = P(<><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" /></>);
export const IconTrophy = P(<><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" /><path d="M12 13v4M9 20h6M10 17h4" /></>);
export const IconInfo = P(<><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>);
export const IconCamera = P(<><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>);
export const IconQr = P(<><rect x="4" y="4" width="6" height="6" /><rect x="14" y="4" width="6" height="6" /><rect x="4" y="14" width="6" height="6" /><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" /></>);
export const IconClose = P(<><path d="M6 6l12 12M18 6 6 18" /></>);
export const IconShare = P(<><path d="M12 4v11" /><path d="m7 9 5-5 5 5" /><path d="M5 14v5h14v-5" /></>);
