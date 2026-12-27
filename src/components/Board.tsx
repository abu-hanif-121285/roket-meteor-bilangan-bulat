import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw, X } from 'lucide-react';
import { BOARD, CELLS, SPECIALS, SPECIAL_MAP, getCell, pretty, signed, type Game } from '../game';
import { Astronaut } from './SpaceArt';
import { makeTrails } from '../trails';
import rocketUrl from '../assets/rocket.webp';
import meteorUrl from '../assets/meteor.webp';

export const STEP_MS = 75;
const LANDINGS = new Map(SPECIALS.map(s => [s.to, s.type]));
const TRAILS = makeTrails(SPECIALS);

function tokenSpot(position: number, index: number, count: number) {
  const cell = getCell(position), bottom = cell.y + cell.height - 1;
  if (position === 0) {
    const perSide = Math.ceil(count / 2), side = index < perSide ? -1 : 1, step = side < 0 ? perSide - index : index - perSide + 1;
    return { x: 500 + side * step * 84, y: bottom, size: 48 };
  }
  if (count <= 2) return { x: cell.x + (index === 0 ? 20 : 80), y: bottom, size: 40 };
  const perRow = Math.min(4, count), row = Math.floor(index / perRow);
  return { x: cell.x + (index % perRow + .5) * (100 / perRow), y: bottom - row * 14, size: count <= 4 ? 30 : 23 };
}

export function Board({ game, preview, compact }: { game: Game; preview: boolean; compact: boolean }) {
  const [zoom, setZoom] = useState(.8);
  const [selected, setSelected] = useState<number | null>(null);
  const [positions, setPositions] = useState<Record<string, number>>(() => Object.fromEntries(game.players.map(p => [p.id, p.position])));
  const [moving, setMoving] = useState<string | null>(null);
  const known = useRef({ id: game.id, positions: Object.fromEntries(game.players.map(p => [p.id, p.position])) as Record<string, number> });
  const scroller = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const result = useRef(game.result); result.current = game.result;
  const scale = compact ? zoom : 1;

  useEffect(() => {
    const next = Object.fromEntries(game.players.map(p => [p.id, p.position]));
    const before = known.current;
    known.current = { id: game.id, positions: next };
    timers.current.forEach(clearTimeout); timers.current = [];
    setMoving(null);
    const mover = before.id === game.id ? game.players.find(p => before.positions[p.id] !== p.position) : undefined;
    if (!mover) { setPositions(next); return; }
    const from = before.positions[mover.id], landing = result.current?.effect?.from ?? mover.position;
    const steps = Math.abs(landing - from);
    setMoving(mover.id);
    const later = (run: () => void, delay: number) => timers.current.push(setTimeout(run, delay));
    for (let i = 1; i <= steps; i++) later(() => setPositions(p => ({ ...p, [mover.id]: from + Math.sign(landing - from) * i })), i * STEP_MS);
    if (landing !== mover.position) {
      for (let i = 1; i <= 6; i++) later(() => setPositions(p => ({ ...p, [mover.id]: Math.round(landing + (mover.position - landing) * i / 6) })), steps * STEP_MS + 90 + i * 60);
      later(() => setPositions(next), steps * STEP_MS + 500);
    }
    later(() => setMoving(null), steps * STEP_MS + (landing !== mover.position ? 550 : 200));
  }, [game.id, game.players]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const current = game.players[game.currentIndex];
  const focus = positions[current.id] ?? current.position;
  useEffect(() => {
    const box = scroller.current; if (!box || !compact) return;
    const cell = getCell(focus);
    box.scrollTo({ left: (cell.x + cell.width / 2) * zoom - box.clientWidth / 2, top: (cell.y + cell.height / 2) * zoom - box.clientHeight / 2, behavior: 'smooth' });
  }, [focus, zoom, compact, game.turn]);

  const chosen = selected === null ? undefined : SPECIAL_MAP.get(selected);
  return <section className="board-panel" aria-label="Papan permainan bilangan bulat">
    {compact && <div className="zoom-controls"><span>Geser papan untuk melihat semua kotak</span><button onClick={() => setZoom(z => Math.max(.35, +(z - .15).toFixed(2)))} aria-label="Perkecil papan"><Minus size={18}/></button><button onClick={() => setZoom(z => Math.min(1.7, +(z + .15).toFixed(2)))} aria-label="Perbesar papan"><Plus size={18}/></button><button onClick={() => setZoom(.8)} aria-label="Ukuran awal papan"><RotateCcw size={16}/></button></div>}
    <div className="board-scroll" ref={scroller}><div style={{ width: BOARD.width * scale, height: BOARD.height * scale }}>
      <div className="board" style={{ width: BOARD.width, height: BOARD.height, transform: scale === 1 ? undefined : `scale(${scale})` }}>
        {CELLS.map(n => {
          const cell = getCell(n), landing = LANDINGS.get(n);
          return <button key={n} className={`cell ${n < 0 ? 'negative' : n > 0 ? 'positive' : 'zero'} ${n === 100 ? 'finish' : n === -100 ? 'lowest' : ''} ${landing ? `landing ${landing}` : ''} ${!preview && focus === n ? 'here' : ''}`} style={{ left: cell.x, top: cell.y, width: cell.width, height: cell.height }} onClick={() => setSelected(selected === n ? null : n)} aria-label={`Kotak ${n}${SPECIAL_MAP.get(n) ? `, ${SPECIAL_MAP.get(n)!.type === 'rocket' ? 'roket' : 'meteor'} ke ${SPECIAL_MAP.get(n)!.to}` : ''}`}><span className="num">{pretty(signed(n))}</span></button>;
        })}
        <svg className="flames" viewBox={`0 0 ${BOARD.width} ${BOARD.height}`} aria-hidden="true">
          <defs>
            <filter id="flame-soft" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="8"/></filter>
            <filter id="flame-body-soft" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="1.25"/></filter>
            <filter id="flame-inner-soft" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation=".9"/></filter>
            {TRAILS.map(t => {
              const p = t.start, e = t.end;
              const body = t.type === 'rocket' ? ['#0d4df5', '#158dff', '#28b6ff'] : ['#e83800', '#ff6800', '#ff8f00'];
              const inner = t.type === 'rocket' ? ['#1f9eff', '#54cbff', '#8de8ff'] : ['#ff8c00', '#ffb31c', '#ffcf3d'];
              return <g key={t.from}>
                <linearGradient id={`fb-${t.from}`} gradientUnits="userSpaceOnUse" x1={p[0]} y1={p[1]} x2={e[0]} y2={e[1]}><stop offset="0" stopColor={body[0]}/><stop offset=".5" stopColor={body[1]}/><stop offset="1" stopColor={body[2]}/></linearGradient>
                <linearGradient id={`fi-${t.from}`} gradientUnits="userSpaceOnUse" x1={p[0]} y1={p[1]} x2={e[0]} y2={e[1]}><stop offset="0" stopColor={inner[0]}/><stop offset=".5" stopColor={inner[1]}/><stop offset="1" stopColor={inner[2]}/></linearGradient>
                <linearGradient id={`fc-${t.from}`} gradientUnits="userSpaceOnUse" x1={p[0]} y1={p[1]} x2={e[0]} y2={e[1]}><stop offset="0" stopColor={t.type === 'rocket' ? '#7ee6ff' : '#ffd23d'}/><stop offset=".5" stopColor={t.type === 'rocket' ? '#d8faff' : '#ffe67a'}/><stop offset="1" stopColor={t.type === 'rocket' ? '#80e2ff' : '#ffba26'}/></linearGradient>
              </g>;
            })}
          </defs>
          <g filter="url(#flame-soft)" opacity=".95" style={{ mixBlendMode: 'screen' }}>{TRAILS.map(t => <path key={`o-${t.from}`} d={t.outer} fill={t.type === 'rocket' ? '#1288ff' : '#ff5500'}/>)}</g>
          <g filter="url(#flame-body-soft)">{TRAILS.map(t => <path key={`b-${t.from}`} d={t.body} fill={`url(#fb-${t.from})`} opacity=".9"/>)}</g>
          <g filter="url(#flame-inner-soft)">{TRAILS.map(t => <path key={`i-${t.from}`} d={t.inner} fill={`url(#fi-${t.from})`} opacity=".88"/>)}</g>
          {TRAILS.map(t => <path key={`k-${t.from}`} d={t.core} fill={`url(#fc-${t.from})`} opacity=".88"/>)}
        </svg>
        <div className="route-labels">
          {TRAILS.map(t => <span key={`l-${t.from}`} className={`route-tag ${t.type}`} style={{ left: t.label[0], top: t.label[1] }}>{pretty(t.from)}→{pretty(t.to)}</span>)}
        </div>
        {TRAILS.map(t => {
          const size = t.iconSize, w = t.type === 'rocket' ? size : size * (296 / 260);
          const ax = (t.type === 'rocket' ? 116 : 77.7) * size / 260, ay = (t.type === 'rocket' ? 138 : 185.2) * size / 260;
          return <span key={`ic-${t.from}`} className={`special-icon ${t.type}`} style={{ left: t.anchor[0], top: t.anchor[1], transform: `rotate(${t.deg}deg)` }}><img src={t.type === 'rocket' ? rocketUrl : meteorUrl} width={w} height={size} alt="" draggable={false} style={{ position: 'absolute', left: -ax, top: -ay, width: w, height: size, maxWidth: 'none' }}/></span>;
        })}
        <svg className="finish-flag" viewBox="0 0 60 52" aria-hidden="true"><path d="M8 50L16 6" stroke="#241a12" strokeWidth="4" strokeLinecap="round"/><path d="M16 6Q30 0 38 6T58 5L54 27Q44 32 34 27T12 28Z" fill="#fff" stroke="#14182c" strokeWidth="2"/>{[[17, 7], [31, 5], [45, 7], [23, 14], [37, 15], [15, 20], [29, 20], [43, 22]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="7" height="6.5" fill="#14182c" transform={`rotate(4 ${x} ${y})`}/>)}</svg>
        {game.players.map((p, i) => {
          const position = positions[p.id] ?? p.position, stack = game.players.filter(o => (positions[o.id] ?? o.position) === position);
          const spot = tokenSpot(position, stack.indexOf(p), stack.length);
          return <div key={p.id} className={`token ${moving === p.id ? 'moving' : ''} ${i === game.currentIndex ? 'active' : ''} ${p.eliminated ? 'out' : ''}`} style={{ left: spot.x, top: spot.y, zIndex: i === game.currentIndex ? 30 : 20 }} title={`${p.name} · ${signed(position)}`}><Astronaut color={p.color} girl={p.girl} size={spot.size}/></div>;
        })}
      </div>
    </div></div>
    {selected !== null && <div className="cell-info"><span><b>{pretty(signed(selected))}</b> {chosen ? `${chosen.type === 'rocket' ? 'Roket naik' : 'Meteor mundur'} ke ${pretty(signed(chosen.to))}` : selected === 0 ? 'Titik awal semua pemain' : selected === 100 ? 'Tujuan akhir' : selected < 0 ? 'Bilangan negatif' : 'Bilangan positif'}</span><button onClick={() => setSelected(null)} aria-label="Tutup informasi kotak"><X size={18}/></button></div>}
  </section>;
}
