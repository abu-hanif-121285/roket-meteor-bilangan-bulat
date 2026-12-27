import { useState } from 'react';
import { ArrowRight, Check, Rocket as RocketIcon, Users } from 'lucide-react';
import { COLORS, DEFAULT_NAMES } from '../data';
import type { CrewMember } from '../game';
import { Astronaut } from '../components/SpaceArt';

export function Setup({ onStart, hasGame, onResume }: { onStart: (players: CrewMember[]) => void; hasGame: boolean; onResume: () => void }) {
  const [count, setCount] = useState(4);
  const [names, setNames] = useState(DEFAULT_NAMES);
  const [colors, setColors] = useState([0, 1, 2, 8, 4, 3, 5, 6, 7, 9]);
  const [girls, setGirls] = useState([false, false, false, true, true, false, true, false, true, false]);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState('');
  const changeColor = (i: number, color: number) => { setColors(prev => { const copy = [...prev]; const used = copy.indexOf(color); if (used !== -1 && used !== i) copy[used] = copy[i]; copy[i] = color; return copy; }); };
  function start() {
    const selected = names.slice(0, count).map(n => n.trim());
    if (selected.some(n => !n)) { setError('Isi nama setiap astronaut sebelum berangkat.'); return; }
    if (new Set(selected.map(n => n.toLocaleLowerCase('id-ID'))).size !== count) { setError('Gunakan nama yang berbeda untuk setiap pemain.'); return; }
    if (hasGame && !confirm) { setConfirm(true); return; }
    onStart(selected.map((name, i) => ({ name, color: colors[i], girl: girls[i] })));
  }
  return <div className="setup-content"><div className="setup-intro"><div className="setup-astronauts"><Astronaut color={0} size={80}/><Astronaut color={8} girl size={80}/><Astronaut color={2} size={80}/></div><div><span className="mini-badge"><Users size={13}/> LOCAL MULTIPLAYER</span><h3>Bentuk kru galaksimu!</h3><p>Satu perangkat, banyak petualangan. Semua pemain mulai di angka 0 dengan 5 nyawa.</p></div></div>
    <div className="setup-section-label"><span>01</span><h4>Pilih jumlah pemain</h4><small>2–10 astronaut</small></div><div className="count-picker">{Array.from({ length: 9 }, (_, i) => i + 2).map(n => <button key={n} className={count === n ? 'selected' : ''} onClick={() => { setCount(n); setConfirm(false); }}>{n}{count === n && <Check size={13}/>}</button>)}</div>
    <div className="setup-section-label"><span>02</span><h4>Kenalkan kru kamu</h4><small>Klik gambar untuk ganti karakter</small></div><div className="player-setup-list">{Array.from({ length: count }, (_, i) => <div className="player-setup-row" key={i}><button type="button" className="crew-switch" onClick={() => setGirls(prev => prev.map((g, j) => i === j ? !g : g))} aria-label={`Ganti karakter pemain ${i + 1}, sekarang ${girls[i] ? 'perempuan' : 'laki-laki'}`}><Astronaut color={colors[i]} girl={girls[i]} size={50} head/><span>Ganti</span></button><label><span>PEMAIN {i + 1}</span><input value={names[i]} onChange={e => setNames(prev => prev.map((n, j) => i === j ? e.target.value : n))} maxLength={16} placeholder={`Nama pemain ${i + 1}`} aria-label={`Nama pemain ${i + 1}`}/></label><div className="color-picker" aria-label={`Warna astronaut pemain ${i + 1}`}>{COLORS.map((c, ci) => <button key={c.name} style={{ background: c.main }} className={colors[i] === ci ? 'selected' : ''} onClick={() => changeColor(i, ci)} title={c.name} aria-label={`Pemain ${i + 1}: ${c.name}`} aria-pressed={colors[i] === ci}>{colors[i] === ci && <Check size={12}/>}</button>)}</div></div>)}</div>
    {error && <div className="inline-alert">{error}</div>}{confirm && <div className="inline-alert">Misi saat ini akan diganti. Statistik lama tetap tersimpan. Lanjutkan?</div>}
    <button className="primary-button start-game-button" onClick={start}><RocketIcon size={20}/>{confirm ? 'YA, MULAI MISI BARU' : 'MULAI PERMAINAN'}<ArrowRight size={19}/></button><div className="setup-footer"><span>✦ Tanpa akun · Tanpa koneksi · 100% lokal</span>{hasGame && <button onClick={onResume}>LANJUTKAN PERMAINAN</button>}</div>
  </div>;
}
