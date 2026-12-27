/** Ikon menu bergaya solid dan berwarna, mengikuti gambar rancangan. */
const paths = {
  home: <><path d="M4 23L24 5L44 23H37V42H28V30H20V42H11V23Z" fill="#111a3a" stroke="#111a3a" strokeWidth="3" strokeLinejoin="round"/></>,
  learn: <><path d="M24 12Q14 5 3 9V38Q14 34 24 41Q34 34 45 38V9Q34 5 24 12Z" fill="#fff" stroke="#123a86" strokeWidth="2.5" strokeLinejoin="round"/><path d="M24 12V41M9 16Q15 15 19 18M9 23Q15 22 19 25M9 30Q15 29 19 32M39 16Q33 15 29 18M39 23Q33 22 29 25M39 30Q33 29 29 32" stroke="#4b86d8" strokeWidth="2.5" fill="none"/></>,
  play: <><path d="M14 11H34Q42 11 45 28Q47 40 40 40Q36 40 32 32H16Q12 40 8 40Q1 40 3 28Q6 11 14 11Z" fill="#fff" stroke="#3c1476" strokeWidth="2"/><path d="M15 17V27M10 22H20" stroke="#6a28c4" strokeWidth="4" strokeLinecap="round"/><circle cx="32" cy="25" r="2.8" fill="#6a28c4"/><circle cx="37" cy="19" r="2.8" fill="#6a28c4"/></>,
  stats: <><path d="M5 30H13V43H5ZM17 24H25V43H17ZM29 17H37V43H29Z" fill="#fff"/><path d="M5 22L17 14L25 17L41 5M33 5H42V13" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>,
  results: <><path d="M13 9H4Q4 23 16 24M35 9H44Q44 23 32 24" stroke="#ffc428" strokeWidth="4.5" fill="none"/><path d="M12 5H36V17Q36 30 24 30T12 17Z" fill="#ffd53d" stroke="#a45a06" strokeWidth="2"/><path d="M21 29H27V36H34V43H14V36H21Z" fill="#ffb51f" stroke="#a45a06" strokeWidth="2"/><path d="M17 9V17Q17 21 19 23" stroke="#fff6bd" strokeWidth="3" fill="none" strokeLinecap="round"/></>,
  instructions: <><path d="M10 5H38Q44 5 44 11V30Q44 36 38 36H27L17 45V36H10Q4 36 4 30V11Q4 5 10 5Z" fill="#fff" stroke="#7d1028" strokeWidth="2"/><path d="M18 16Q18 11 24 11T30 17Q30 20 24 22V25" stroke="#c3203f" strokeWidth="4.5" fill="none" strokeLinecap="round"/><circle cx="24" cy="31" r="2.7" fill="#c3203f"/></>,
  settings: <><g fill="#fff">{[0, 45, 90, 135].map(a => <rect key={a} x="19" y="3" width="10" height="42" rx="3" transform={`rotate(${a} 24 24)`}/>)}<circle cx="24" cy="24" r="15"/></g><circle cx="24" cy="24" r="7" fill="#159447"/></>,
  music: <path d="M17 36V11L39 6V31" stroke="#fff" strokeWidth="5" fill="none" strokeLinejoin="round"/>,
  sound: <><path d="M5 18H13L25 8V40L13 30H5Z" fill="#fff" stroke="#fff" strokeWidth="2" strokeLinejoin="round"/><path d="M31 17Q35 24 31 31M37 11Q45 24 37 37" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round"/></>,
};
export type IconName = keyof typeof paths;
export function GameIcon({ name, size = 48, off = false }: { name: IconName; size?: number; off?: boolean }) {
  return <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">{paths[name]}{name === 'music' && <><ellipse cx="11" cy="37" rx="7" ry="5.5" fill="#fff"/><ellipse cx="33" cy="32" rx="7" ry="5.5" fill="#fff"/></>}{off && <path d="M6 6L42 42" stroke="#ff4d5e" strokeWidth="5" strokeLinecap="round"/>}</svg>;
}
