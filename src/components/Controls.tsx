import { useEffect, useRef, useState } from 'react';
import { Check, Heart } from 'lucide-react';
import { equation, pretty, signed, type Game } from '../game';
import { COLORS } from '../data';
import { Astronaut } from './SpaceArt';

export function Hearts({ lives, size = 16 }: { lives: number; size?: number }) { return <span className="hearts" role="img" aria-label={`${lives} nyawa`}>{Array.from({ length: 5 }, (_, i) => <Heart key={i} size={size} className={i < lives ? 'heart-full' : 'heart-empty'} fill="currentColor"/>)}</span>; }

interface TurnPanelProps { game: Game; preview: boolean; rolling: boolean; drawing: boolean; onOperation: () => void; onCard: () => void; onAnswer: (answer: number) => void; onNext: () => void; onSetup: () => void; onVictory: () => void }
export function TurnPanel({ game, preview, rolling, drawing, onOperation, onCard, onAnswer, onNext, onSetup, onVictory }: TurnPanelProps) {
  const player = game.players[game.currentIndex];
  const { result, stage } = game;
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const canAnswer = stage === 'question' && !preview;
  useEffect(() => { setAnswer(''); setError(''); if (canAnswer) input.current?.focus({ preventScroll: true }); }, [game.turn, game.id, canAnswer]);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canAnswer) return;
    const value = answer.trim().replace(/[−–]/g, '-');
    if (!/^[+-]?\d+$/.test(value)) { setError('Tulis bilangan bulat, misalnya −5 atau 0.'); return; }
    onAnswer(Number(value));
  }
  const operation = game.operation === '-' ? '−' : game.operation;
  const question = game.operation && game.card !== null ? equation(player.position, game.operation, game.card) : `${player.position} ${game.operation ?? '?'} ?`;
  const hint = preview ? 'Tekan Mainkan Game untuk mulai' : stage === 'operation' ? 'Tekan Acak Operasi' : stage === 'card' ? 'Tekan Ambil Kartu Angka' : 'Masukkan jawaban...';
  return <aside className="turn-panel">
    <h2>Giliran Pemain</h2>
    <div className="current-player"><Astronaut color={player.color} girl={player.girl} size={128} head/><div>
      <strong className="name-pill">{player.name}</strong>
      <div className="position-pill"><span>Posisi :</span><b>{pretty(player.position)}</b></div>
      <div className="lives-row"><span>Nyawa :</span><Hearts lives={player.lives} size={25}/></div>
    </div></div>
    <div className="draw-row">
      <button className={`draw-box ${stage === 'operation' || preview ? 'ready' : ''}`} onClick={preview ? onSetup : onOperation} disabled={!preview && (stage !== 'operation' || rolling)}><span className="draw-title">Acak Operasi</span><span className="draw-stage purple"><span className={`tile ${rolling ? 'rolling' : ''} ${game.operation === '+' ? 'plus' : 'minus'}`}>{rolling ? <span className="reel"><i>+</i><i>−</i><i>+</i></span> : operation ? <i key={game.turn} className="pop">{operation}</i> : <i>±</i>}</span></span></button>
      <button className={`draw-box ${stage === 'card' ? 'ready' : ''}`} onClick={preview ? onSetup : onCard} disabled={!preview && (stage !== 'card' || drawing)}><span className="draw-title small">Ambil Kartu Angka</span><span className="draw-stage"><span className={`tile card ${drawing ? 'flipping' : ''} ${game.card === null ? '' : game.card < 0 ? 'card-negative' : 'card-positive'}`}>{game.card !== null ? <i key={game.turn} className="pop">{pretty(signed(game.card))}</i> : <i>?</i>}</span></span></button>
    </div>
    <div className={`question ${result ? result.correct ? 'right' : 'wrong' : ''}`} aria-live="polite">
      {result ? <>
        <h3>{result.correct ? 'HEBAT! JAWABAN KAMU BENAR!' : 'YAH, JAWABAN KURANG TEPAT!'}</h3>
        <div className="equation">{pretty(equation(result.from, game.operation!, game.card!))} = {pretty(result.expected)}</div>
        <p>{pretty(result.explanation)}</p>
        <p className="outcome">{result.correct ? result.outOfBounds ? 'Hasil di luar batas papan, astronaut tidak bergerak.' : result.effect ? `${result.effect.type === 'rocket' ? 'Roket' : 'Meteor'}: ${pretty(signed(result.effect.from))} → ${pretty(signed(result.to))}` : `Astronaut bergerak ke ${pretty(signed(result.to))}.` : result.eliminated ? `Nyawa habis. ${player.name} GUGUR.` : 'Nyawa kamu berkurang 1.'}</p>
        <button className="answer-button" onClick={game.status === 'finished' ? onVictory : onNext}>{game.status === 'finished' ? 'Lihat Pemenang' : 'Giliran Berikutnya'}</button>
      </> : <form onSubmit={submit}>
        <h3>Pertanyaan:</h3>
        <div className="equation">{pretty(question)} = ...</div>
        <input ref={input} aria-label="Jawaban matematika" type="text" autoComplete="off" placeholder={hint} value={answer} onChange={e => setAnswer(e.target.value)} disabled={!canAnswer}/>
        {error && <p className="input-error" role="alert">{error}</p>}
        <button type="submit" className="answer-button" disabled={!canAnswer || !answer.trim()}><Check size={36} strokeWidth={5}/>Jawab</button>
      </form>}
    </div>
  </aside>;
}

export function PlayerStrip({ game, onPlayer }: { game: Game; onPlayer: (id: string) => void }) {
  const many = game.players.length > 5;
  return <section className="players-panel"><h3>Daftar Pemain ({game.players.length})</h3><div className={`players-grid ${many ? 'many' : ''}`} style={{ '--count': many ? 5 : Math.max(4, game.players.length) } as React.CSSProperties}>
    {game.players.map((p, i) => <button key={p.id} className={`player-card ${i === game.currentIndex ? 'current' : ''} ${p.eliminated ? 'out' : ''}`} style={{ '--main': COLORS[p.color].main, '--dark': COLORS[p.color].dark } as React.CSSProperties} onClick={() => onPlayer(p.id)}><Astronaut color={p.color} girl={p.girl} size={many ? 38 : 72} head/><span className="player-text"><strong>{p.name}</strong>{p.eliminated ? <em>GUGUR</em> : <Hearts lives={p.lives} size={many ? 11 : 18}/>}<span className="player-position">Posisi : {pretty(p.position)}</span></span></button>)}
  </div></section>;
}
