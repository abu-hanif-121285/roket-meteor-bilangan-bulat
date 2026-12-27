import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { ArrowRight, Check, Play, Rocket as RocketIcon, Users, X } from 'lucide-react';
import { answerTurn, loadState, previewGame, randomCard, randomOperation, reducer, saveState, signed, type CrewMember } from './game';
import { COLORS } from './data';
import { configureAudio, playSound, stopAudio } from './audio';
import { Astronaut, Dish, Logo, MascotBoy, MascotGirl, Meteor, Rocket, SpaceBackdrop } from './components/SpaceArt';
import { GameIcon, type IconName } from './components/NavIcons';
import { STAGE, useStage } from './useStage';
import { Board, STEP_MS } from './components/Board';
import { Hearts, PlayerStrip, TurnPanel } from './components/Controls';
import { Modal } from './components/Modal';
import { Setup } from './pages/Setup';
import { Learn } from './pages/Learn';
import { Stats } from './pages/Stats';
import { Instructions, SettingsPanel, Splash, Victory } from './pages/Info';

type View = 'home' | 'setup' | 'learn' | 'stats' | 'results' | 'instructions' | 'settings' | 'victory' | 'splash' | 'reset' | 'player';
const NAV: { id: View; icon: IconName; label: string }[] = [
  { id: 'home', icon: 'home', label: 'Beranda' },
  { id: 'learn', icon: 'learn', label: 'Belajar Bilangan Bulat' },
  { id: 'setup', icon: 'play', label: 'Mainkan Game' },
  { id: 'stats', icon: 'stats', label: 'Statistik' },
  { id: 'results', icon: 'results', label: 'Hasil Permainan' },
  { id: 'instructions', icon: 'instructions', label: 'Petunjuk' },
  { id: 'settings', icon: 'settings', label: 'Pengaturan' },
];

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [view, setView] = useState<View>('home');
  const [rolling, setRolling] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [toast, setToast] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null);
  const [effect, setEffect] = useState<'rocket' | 'meteor' | null>(null);
  const { compact, scale } = useStage();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const busy = useRef(false);
  const preview = useMemo(previewGame, []);
  const game = state.game ?? preview;
  const isPreview = !state.game;
  const closeModal = useCallback(() => setView('home'), []);
  const notify = useCallback((message: string) => { setToast(message); const t = setTimeout(() => setToast(''), 3500); timers.current.push(t); }, []);
  useEffect(() => { saveState(state); }, [state]);
  useEffect(() => { configureAudio(state.settings); return () => stopAudio(); }, [state.settings]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { if (state.game?.stage === 'finished' && state.game.winnerId) { setView('victory'); playSound('win'); } }, [state.game?.stage]);
  useEffect(() => { if (effect) { const t = setTimeout(() => setEffect(null), 2100); return () => clearTimeout(t); } }, [effect]);
  function navigate(next: View) { playSound('click'); setView(next); }
  function startGame(players: CrewMember[]) {
    timers.current.forEach(clearTimeout); timers.current = []; busy.current = false; setRolling(false); setDrawing(false); setEffect(null);
    dispatch({ type: 'NEW_GAME', players, id: `mission-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` });
    setView('home'); playSound('card'); notify('Kru siap! Semua astronaut mulai dari angka 0.');
  }
  function drawOperation() {
    if (isPreview) { navigate('setup'); return; }
    if (game.stage !== 'operation' || busy.current) return;
    busy.current = true; setRolling(true); playSound('operation'); const operation = randomOperation();
    timers.current.push(setTimeout(() => { dispatch({ type: 'OPERATION', operation }); setRolling(false); busy.current = false; }, 750));
  }
  function drawCard() {
    if (isPreview) { navigate('setup'); return; }
    if (game.stage !== 'card' || busy.current) return;
    busy.current = true; setDrawing(true); playSound('card'); const card = randomCard();
    timers.current.push(setTimeout(() => { dispatch({ type: 'CARD', card }); setDrawing(false); busy.current = false; }, 700));
  }
  function submitAnswer(answer: number) {
    if (isPreview || game.stage !== 'question') return;
    const next = answerTurn(game, answer); if (next === game || !next.result) return;
    dispatch({ type: 'ANSWER', answer }); playSound(next.result.correct ? 'correct' : 'wrong');
    const effectType = next.result.effect?.type;
    if (effectType) {
      const landing = Math.abs(next.result.effect!.from - next.result.from) * STEP_MS + 100;
      timers.current.push(setTimeout(() => { setEffect(effectType); playSound(effectType); }, landing));
    }
  }
  function nextTurn() { if (game.status === 'finished') { dispatch({ type: 'NEXT' }); setView('victory'); playSound('win'); } else dispatch({ type: 'NEXT' }); }
  function saveGame() { const saved = saveState(state); notify(saved ? 'Permainan berhasil disimpan di perangkat ini!' : 'Penyimpanan tidak tersedia. Periksa izin browser.'); playSound('card'); }
  function resetGame() { timers.current.forEach(clearTimeout); timers.current = []; busy.current = false; setRolling(false); setDrawing(false); dispatch({ type: 'RESET' }); setView('home'); notify('Misi direset. Statistik lama tetap tersimpan.'); }
  const player = game.players.find(p => p.id === selectedPlayer) ?? game.players[game.currentIndex];
  const modalTitle = view === 'setup' ? 'Atur kru & mulai petualangan' : view === 'learn' ? 'Belajar bilangan bulat' : view === 'stats' ? 'Statistik & evaluasi' : view === 'results' ? 'Hasil permainan' : view === 'instructions' ? 'Petunjuk permainan' : view === 'settings' ? 'Pengaturan galaksi' : view === 'victory' ? 'Galaksi ditaklukkan!' : view === 'splash' ? 'Selamat datang, astronaut!' : view === 'reset' ? 'Reset permainan?' : `Astronaut ${player.name}`;
  return <div className={`app ${!state.settings.motion ? 'reduce-motion' : ''}`}>
    <SpaceBackdrop/>
    <div className={compact ? 'compact' : 'stage-fit'} style={compact ? undefined : { width: STAGE.width * scale, height: STAGE.height * scale }}>
      <div className={compact ? 'layout' : 'layout stage'} style={compact ? undefined : { transform: `scale(${scale})` }}>
        <header className="masthead"><MascotBoy/><span className="head-rocket"><Rocket size={138}/></span><button className="brand" onClick={() => navigate('splash')} aria-label="Halaman pembuka Rocket & Meteor"><Logo/><span className="tagline">Hitung Angkanya, Hindari Meteornya, Taklukkan Galaksi!</span></button><span className="head-meteor"><Meteor size={140}/></span><MascotGirl/></header>
        <nav className="sidebar" aria-label="Navigasi utama">{NAV.map(n => <button key={n.id} className={`nav-button nav-${n.icon}`} aria-current={view === n.id ? 'page' : undefined} onClick={() => navigate(n.id)}><GameIcon name={n.icon} size={compact ? 32 : 50}/><span>{n.label}</span></button>)}</nav>
        <div className="dish"><Dish size={190}/></div>
        <Board game={game} preview={isPreview} compact={compact}/>
        <TurnPanel game={game} preview={isPreview} rolling={rolling} drawing={drawing} onOperation={drawOperation} onCard={drawCard} onAnswer={submitAnswer} onNext={nextTurn} onSetup={() => navigate('setup')} onVictory={() => navigate('victory')}/>
        <PlayerStrip game={game} onPlayer={id => { setSelectedPlayer(id); navigate('player'); }}/>
        <section className="legend-panel"><h3>Keterangan:</h3><div><button onClick={() => navigate('instructions')}><Rocket size={72}/><span><strong>Roket</strong>(naik ke angka lebih tinggi)</span></button><button onClick={() => navigate('instructions')}><Meteor size={72}/><span><strong>Meteor</strong>(mundur ke angka lebih rendah)</span></button></div></section>
        <div className="audio-panel"><button onClick={() => { dispatch({ type: 'SETTINGS', settings: { music: !state.settings.music } }); notify(state.settings.music ? 'Musik latar dimatikan' : 'Musik latar dinyalakan'); }} aria-label={state.settings.music ? 'Matikan musik' : 'Nyalakan musik'}><GameIcon name="music" off={!state.settings.music}/></button><button onClick={() => { dispatch({ type: 'SETTINGS', settings: { sound: !state.settings.sound } }); notify(state.settings.sound ? 'Efek suara dimatikan' : 'Efek suara dinyalakan'); }} aria-label={state.settings.sound ? 'Matikan suara' : 'Nyalakan suara'}><GameIcon name="sound" off={!state.settings.sound}/></button></div>
        <p className="credit">ROCKET & METEOR – INTEGER ADVENTURE · Created by <b>Wiyanto Abu Hanif</b></p>
      </div>
    </div>
    {effect && <div className={`board-effect ${effect}`} aria-live="polite">{effect === 'rocket' ? <Rocket size={130}/> : <Meteor size={130}/>}<div className="effect-astronaut"><Astronaut color={game.players[game.currentIndex].color} girl={game.players[game.currentIndex].girl} size={70}/></div><h3>{effect === 'rocket' ? 'ROCKET BOOST!' : 'AWAS! METEOR!'}</h3><p>{effect === 'rocket' ? 'Kamu mendapatkan dorongan roket!' : 'Kamu terkena serangan meteor!'}</p></div>}
    {toast && <div className="toast" role="status"><span><Check size={17}/></span>{toast}<button onClick={() => setToast('')} aria-label="Tutup notifikasi"><X size={16}/></button></div>}
    {view !== 'home' && <Modal title={modalTitle} onClose={closeModal} wide={['learn', 'stats', 'results', 'instructions'].includes(view)} className={`${view}-modal`}>
      {view === 'setup' && <Setup onStart={startGame} hasGame={!!state.game && state.game.status === 'playing'} onResume={() => { setView('home'); notify('Misi dilanjutkan. Selamat berpetualang!'); }}/>} 
      {view === 'learn' && <Learn/>}
      {(view === 'stats' || view === 'results') && <Stats stats={state.stats} game={state.game} results={view === 'results'} onSetup={() => setView('setup')} onReset={() => { dispatch({ type: 'RESET_STATS' }); notify('Statistik direset. Misi aktif tetap tersimpan.'); }}/>} 
      {view === 'instructions' && <Instructions onSetup={() => setView('setup')}/>} 
      {view === 'settings' && <SettingsPanel settings={state.settings} onChange={settings => dispatch({ type: 'SETTINGS', settings })} game={state.game} onSave={saveGame} onResume={() => setView('home')} onReset={() => setView('reset')}/>} 
      {view === 'victory' && state.game && <Victory game={state.game} onAgain={() => setView('setup')} onMenu={() => setView('home')} onStats={() => setView('stats')}/>} 
      {view === 'splash' && <Splash onStart={() => setView('setup')}/>} 
      {view === 'reset' && <div className="reset-confirm"><div className="empty-icon"><RotateReset/></div><h3>Mulai petualangan dari awal?</h3><p>Misi yang sedang berjalan akan dihapus. Statistik dan riwayat permainan sebelumnya tetap tersimpan.</p><div><button className="secondary-button" onClick={() => setView('settings')}>Batal</button><button className="danger-button" onClick={resetGame}>Ya, reset permainan</button></div></div>}
      {view === 'player' && <div className="player-detail"><Astronaut color={player.color} girl={player.girl} size={130}/><h3>{player.name}</h3><span className={`status-badge ${player.eliminated ? 'eliminated' : ''}`}>{player.eliminated ? 'GUGUR' : 'ASTRONAUT AKTIF'}</span><Hearts lives={player.lives} size={23}/><div className="player-detail-stats"><div><strong>{signed(player.position)}</strong><small>Posisi</small></div><div><strong>{player.correct}</strong><small>Benar</small></div><div><strong>{player.wrong}</strong><small>Salah</small></div><div><strong>{player.rockets}</strong><small>Roket</small></div><div><strong>{player.meteors}</strong><small>Meteor</small></div></div><p>Operasi +: {player.plus} · Operasi −: {player.minus}<br/>Kartu positif: {player.positive} · Kartu negatif: {player.negative}</p><button className="primary-button" onClick={() => setView('stats')}>Lihat statistik lengkap <ArrowRight size={18}/></button></div>}
    </Modal>}
    {state.game?.stage === 'transition' && view === 'home' && <Modal title="Giliran berikutnya!" onClose={closeModal} closeable={false} className="transition-modal"><div className="transition-content"><div className="transition-astronaut"><Astronaut color={game.players[game.currentIndex].color} girl={game.players[game.currentIndex].girl} size={150} head/></div><span className="mini-badge"><Users size={14}/> BERIKAN PERANGKAT</span><h3>Sekarang giliran <span style={{ color: COLORS[game.players[game.currentIndex].color].accent }}>{game.players[game.currentIndex].name}</span>!</h3><p>Silakan berikan perangkat kepada <b>{game.players[game.currentIndex].name}</b>.<br/>Siap untuk petualangan berikutnya?</p><div className="transition-info"><span>Posisi <b>{signed(game.players[game.currentIndex].position)}</b></span><Hearts lives={game.players[game.currentIndex].lives}/></div><button className="primary-button" onClick={() => { dispatch({ type: 'START_TURN' }); playSound('card'); }}><Play size={18}/> MULAI GILIRAN <ArrowRight size={18}/></button></div></Modal>}
  </div>;
}
function RotateReset() { return <RocketIcon size={38}/>; }
