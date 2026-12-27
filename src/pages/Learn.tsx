import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronRight, Lightbulb, Play, RotateCcw, Sparkles } from 'lucide-react';
import { LESSONS, QUIZ } from '../data';
import { calculate, formatCard, type Operation } from '../game';
import { Astronaut } from '../components/SpaceArt';

export function Learn() {
  const [lesson, setLesson] = useState(0);
  const [start, setStart] = useState(-8);
  const [operation, setOperation] = useState<Operation>('+');
  const [card, setCard] = useState(5);
  const [marker, setMarker] = useState(-8);
  const [running, setRunning] = useState(false);
  const [ran, setRan] = useState(false);
  const [quizMode, setQuizMode] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState('');
  const [quizResult, setQuizResult] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const current = LESSONS[lesson];
  const result = calculate(start, operation, card);
  const low = Math.min(-15, start - 2, result - 2); const high = Math.max(15, start + 2, result + 2);
  const step = Math.ceil((high - low) / 20); const min = Math.floor(low / step) * step; const max = Math.ceil(high / step) * step;
  const ticks = Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, i) => min + i * step);
  const percent = (n: number) => ((n - min) / (max - min)) * 100;
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  function run(s = start, o = operation, c = card) {
    timers.current.forEach(clearTimeout); timers.current = [];
    const end = calculate(s, o, c); setMarker(s); setRunning(true); setRan(true);
    const distance = Math.abs(end - s);
    for (let i = 1; i <= distance; i++) timers.current.push(setTimeout(() => setMarker(s + Math.sign(end - s) * i), i * 110));
    timers.current.push(setTimeout(() => setRunning(false), distance * 110 + 150));
  }
  function preset(s: number, o: Operation, c: number) { setStart(s); setOperation(o); setCard(c); run(s, o, c); }
  function checkQuiz() { if (quizResult !== null || !/^-?\d+$/.test(quizAnswer)) return; const correct = Number(quizAnswer) === QUIZ[quizIndex].answer; setQuizResult(correct); if (correct) setScore(s => s + 1); }
  return <div className="learn-layout"><aside className="lesson-nav"><div className="lesson-nav-title"><BookOpen size={17}/> MATERI MISI</div>{LESSONS.map((l, i) => <button key={l.id} className={lesson === i && !quizMode ? 'active' : ''} onClick={() => { setLesson(i); setQuizMode(false); }}><span className="lesson-icon">{l.icon}</span><span>{l.title}</span><ChevronRight size={13}/></button>)}<button className={`quiz-nav ${quizMode ? 'active' : ''}`} onClick={() => setQuizMode(true)}><Sparkles size={18}/> Latihan cepat <span>5 soal</span></button></aside>
    <div className="learn-main">{quizMode ? <div className="quiz-content"><span className="mini-badge">LATIHAN CEPAT</span><h3>Uji kemampuanmu, astronaut!</h3><p>Soal {quizIndex + 1} dari {QUIZ.length} · Skor {score}/{QUIZ.length}</p><div className="quiz-progress">{QUIZ.map((_, i) => <i key={i} className={i <= quizIndex ? 'filled' : ''}/>)}</div><div className="quiz-equation">{QUIZ[quizIndex].question}</div><form onSubmit={e => { e.preventDefault(); checkQuiz(); }}><input value={quizAnswer} onChange={e => setQuizAnswer(e.target.value)} placeholder="Jawabanmu..." aria-label="Jawaban latihan" disabled={quizResult !== null}/><button className="primary-button" disabled={quizResult !== null || !quizAnswer.trim()}><Check size={18}/> PERIKSA</button></form>{quizResult !== null && <div className={`quiz-feedback ${quizResult ? 'correct' : 'wrong'}`}><strong>{quizResult ? 'Hebat! Jawabanmu benar.' : `Jawaban yang tepat: ${QUIZ[quizIndex].answer}`}</strong><p>{QUIZ[quizIndex].explanation}</p></div>}{quizResult !== null && <button className="secondary-button" onClick={() => { if (quizIndex === QUIZ.length - 1) { setQuizIndex(0); setScore(0); } else setQuizIndex(i => i + 1); setQuizAnswer(''); setQuizResult(null); }}>{quizIndex === QUIZ.length - 1 ? 'Ulangi latihan' : 'Soal berikutnya'}<ArrowRight size={17}/></button>}</div> : <><div className="lesson-content"><div className="lesson-number">MODUL {String(lesson + 1).padStart(2, '0')}</div><h3>{current.title}</h3><p className="lesson-subtitle">{current.subtitle}</p><div className="concept-card"><Lightbulb size={24}/><p>{current.concept}</p></div><p>{current.explanation}</p><div className="lesson-example"><span>CONTOH</span><strong>{current.example}</strong><small>{current.result}</small></div><div className="lesson-steps">{current.steps.map((s, i) => <div key={s}><span>{i + 1}</span><p>{s}</p></div>)}</div><div className="tip-box"><Sparkles size={17}/>{current.tip}</div></div><section className="simulation"><div className="simulation-heading"><h4>Garis bilangan interaktif</h4><span><i className="live-dot"/> COBA SENDIRI</span></div><div className="simulation-inputs"><label>Posisi awal<input type="number" min={-100} max={100} value={start} onChange={e => { setStart(Math.max(-100, Math.min(100, Number(e.target.value)))); setRan(false); }}/></label><label>Operasi<select value={operation} onChange={e => { setOperation(e.target.value as Operation); setRan(false); }}><option value="+">+ Tambah</option><option value="-">− Kurang</option></select></label><label>Nilai kartu<input type="number" min={-15} max={15} value={card} onChange={e => { const n = Number(e.target.value); setCard(Math.max(-15, Math.min(15, n === 0 ? 1 : n))); setRan(false); }}/></label><button className="primary-button" onClick={() => run()} disabled={running}><Play size={16}/> JALANKAN</button></div><div className="number-line"><div className="line-track"/>{ticks.map(n => <div className={`line-tick ${n === 0 ? 'zero-tick' : ''}`} key={n} style={{ left: `${percent(n)}%` }}><i/><span>{n}</span></div>)}<div className="line-astronaut" style={{ left: `${percent(marker)}%` }}><Astronaut color={0} size={36} head/><span>{marker}</span></div></div><div className="simulation-result"><strong>{start} {operation} {formatCard(card)} = <span>{ran ? marker : '?'}</span></strong><small>{running ? 'Astronaut sedang bergerak...' : ran ? `${Math.abs(result - start)} langkah ke ${result >= start ? 'kanan' : 'kiri'}` : 'Klik Jalankan untuk melihat pergerakan'}</small></div><div className="simulation-presets"><span>Coba contoh:</span><button onClick={() => preset(-8, '+', 5)}>−8 + 5</button><button onClick={() => preset(5, '-', 8)}>5 − 8</button><button onClick={() => preset(5, '-', -5)}>5 − (−5)</button><button onClick={() => { timers.current.forEach(clearTimeout); setMarker(start); setRunning(false); setRan(false); }} aria-label="Reset simulasi"><RotateCcw size={15}/></button></div></section></>}
    </div></div>;
}
