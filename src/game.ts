export type Operation = '+' | '-';
export type Stage = 'operation' | 'card' | 'question' | 'result' | 'transition' | 'finished';
export type Special = { from: number; to: number; type: 'rocket' | 'meteor' };
export interface Player {
  id: string;
  name: string;
  color: number;
  girl?: boolean;
  position: number;
  lives: number;
  correct: number;
  wrong: number;
  rockets: number;
  meteors: number;
  plus: number;
  minus: number;
  positive: number;
  negative: number;
  eliminated: boolean;
}
export interface TurnResult {
  correct: boolean;
  expected: number;
  submitted: number;
  from: number;
  to: number;
  outOfBounds: boolean;
  explanation: string;
  effect?: Special;
  eliminated: boolean;
}
export interface TurnRecord {
  playerId: string;
  name: string;
  position: number;
  operation: Operation;
  card: number;
  answer: number;
  correct: boolean;
  result: number;
  effect?: 'rocket' | 'meteor';
  time: number;
}
export interface DrawRecord { playerId: string; name: string; turn: number; operation: Operation | null; card: number | null; time: number }
export interface CrewMember { name: string; color: number; girl?: boolean }
export interface Game {
  version: number;
  id: string;
  players: Player[];
  currentIndex: number;
  turn: number;
  stage: Stage;
  operation: Operation | null;
  card: number | null;
  result: TurnResult | null;
  status: 'playing' | 'finished';
  winnerId: string | null;
  history: TurnRecord[];
  draws: DrawRecord[];
  startedAt: number;
  endedAt?: number;
}
export interface PlayerStats {
  name: string;
  color: number;
  girl?: boolean;
  games: number;
  wins: number;
  losses: number;
  correct: number;
  wrong: number;
  plus: number;
  minus: number;
  positive: number;
  negative: number;
  rockets: number;
  meteors: number;
  gameIds: string[];
}
export interface MatchRecord {
  id: string;
  date: number;
  winner: string | null;
  turns: number;
  players: { name: string; color: number; girl?: boolean; position: number; lives: number; correct: number; wrong: number; rockets: number; meteors: number }[];
  draws?: DrawRecord[];
}
export interface Statistics { players: Record<string, PlayerStats>; matches: MatchRecord[] }
export interface Settings { sound: boolean; music: boolean; volume: number; motion: boolean }
export interface AppState { game: Game | null; stats: Statistics; settings: Settings }
export type Action =
  | { type: 'NEW_GAME'; players: CrewMember[]; id: string }
  | { type: 'OPERATION'; operation: Operation }
  | { type: 'CARD'; card: number }
  | { type: 'ANSWER'; answer: number }
  | { type: 'NEXT' }
  | { type: 'START_TURN' }
  | { type: 'SETTINGS'; settings: Partial<Settings> }
  | { type: 'RESET' }
  | { type: 'RESET_STATS' };

export const SPECIALS: Special[] = [
  { from: -5, to: 15, type: 'rocket' },
  { from: 50, to: 76, type: 'rocket' },
  { from: 85, to: 100, type: 'rocket' },
  { from: -31, to: -11, type: 'rocket' },
  { from: -45, to: -25, type: 'rocket' },
  { from: 10, to: -3, type: 'meteor' },
  { from: 35, to: 15, type: 'meteor' },
  { from: 95, to: 75, type: 'meteor' },
  { from: 66, to: 46, type: 'meteor' },
  { from: -6, to: -26, type: 'meteor' },
  { from: -56, to: -76, type: 'meteor' },
  { from: -70, to: -90, type: 'meteor' },
];
export const SPECIAL_MAP = new Map(SPECIALS.map(s => [s.from, s]));
export const EMPTY_STATS: Statistics = { players: {}, matches: [] };
export const DEFAULT_SETTINGS: Settings = { sound: true, music: false, volume: 0.55, motion: true };
export const STORAGE_KEY = 'rocket-meteor-adventure-v1';
/** Naikkan bila aturan papan berubah, agar misi lama yang tidak cocok tidak dilanjutkan. */
export const GAME_VERSION = 4;
export const START_POSITION = 0;
/** Ukuran logis papan (piksel); tampilan diskalakan dari ukuran ini. */
export const BOARD = { width: 1000, height: 632, cellWidth: 100, positiveHeight: 32, zeroTop: 323, zeroHeight: 42, negativeTop: 368, negativeHeight: 26.4 };

export function pretty(text: string | number): string { return String(text).replace(/-/g, '−'); }
export function signed(n: number): string { return n > 0 ? `+${n}` : String(n); }
export function formatCard(n: number): string { return n < 0 ? `(${n})` : String(n); }
export function equation(position: number, operation: Operation, card: number): string {
  return `${position} ${operation} ${formatCard(card)}`;
}
export function calculate(position: number, operation: Operation, card: number): number {
  return operation === '+' ? position + card : position - card;
}
export function randomOperation(random = Math.random): Operation { return random() < 0.5 ? '+' : '-'; }
export function randomCard(random = Math.random): number {
  const cards = Array.from({ length: 30 }, (_, i) => i < 15 ? i - 15 : i - 14);
  return cards[Math.min(29, Math.max(0, Math.floor(random() * 30)))];
}
export function createPlayer(name: string, color: number, index: number, girl = false): Player {
  return { id: `player-${index}`, name: name.trim() || `Pemain ${index + 1}`, color, girl, position: START_POSITION, lives: 5, correct: 0, wrong: 0, rockets: 0, meteors: 0, plus: 0, minus: 0, positive: 0, negative: 0, eliminated: false };
}
export function createGame(players: CrewMember[], id = `mission-${Date.now()}`): Game {
  return { version: GAME_VERSION, id, players: players.map((p, i) => createPlayer(p.name, p.color, i, p.girl)), currentIndex: 0, turn: 1, stage: 'operation', operation: null, card: null, result: null, status: 'playing', winnerId: null, history: [], draws: [], startedAt: Date.now() };
}
export function previewGame(): Game {
  return createGame([{ name: 'Arfan', color: 0 }, { name: 'Hanif', color: 1 }, { name: 'Budi', color: 2 }, { name: 'Siti', color: 8, girl: true }], 'preview');
}
/** Letak kotak: 0 adalah bilah di tengah, positif zigzag ke atas, negatif zigzag ke bawah. */
export function getCell(n: number): { x: number; y: number; width: number; height: number } {
  if (n === 0) return { x: 0, y: BOARD.zeroTop, width: BOARD.width, height: BOARD.zeroHeight };
  const index = Math.abs(n) - 1;
  const row = Math.floor(index / 10);
  const column = row % 2 === 0 ? index % 10 : 9 - index % 10;
  const y = n > 0 ? (9 - row) * BOARD.positiveHeight : BOARD.negativeTop + row * BOARD.negativeHeight;
  return { x: column * BOARD.cellWidth, y, width: BOARD.cellWidth, height: n > 0 ? BOARD.positiveHeight : BOARD.negativeHeight };
}
export const CELLS = Array.from({ length: 201 }, (_, i) => i - 100);
export function explanation(position: number, op: Operation, card: number): string {
  if (op === '-' && card < 0) return `Mengurangi ${card} sama dengan menambahkan ${Math.abs(card)}. Jadi ${position} + ${Math.abs(card)} = ${calculate(position, op, card)}.`;
  if (op === '+' && card < 0) return `Menambahkan bilangan negatif berarti bergerak ${Math.abs(card)} langkah ke kiri. Hasilnya ${calculate(position, op, card)}.`;
  return `${op === '+' ? 'Tambahkan' : 'Kurangi'} ${Math.abs(card)} dari ${position}: bergerak ${Math.abs(card)} langkah ke ${op === '+' ? 'kanan' : 'kiri'}. Hasilnya ${calculate(position, op, card)}.`;
}
export function answerTurn(game: Game, answer: number): Game {
  if (game.stage !== 'question' || game.operation === null || game.card === null || game.status === 'finished') return game;
  const player = game.players[game.currentIndex];
  const expected = calculate(player.position, game.operation, game.card);
  const correct = Number.isInteger(answer) && answer === expected;
  const outOfBounds = correct && (expected < -100 || expected > 100);
  let to = player.position;
  let effect: Special | undefined;
  if (correct && !outOfBounds) { to = expected; effect = SPECIAL_MAP.get(to); if (effect) to = effect.to; }
  const lives = player.lives - (correct ? 0 : 1);
  const updated = { ...player, position: to, lives, eliminated: lives === 0, correct: player.correct + (correct ? 1 : 0), wrong: player.wrong + (correct ? 0 : 1), rockets: player.rockets + (effect?.type === 'rocket' ? 1 : 0), meteors: player.meteors + (effect?.type === 'meteor' ? 1 : 0) };
  const players = game.players.map((p, i) => i === game.currentIndex ? updated : p);
  const active = players.filter(p => !p.eliminated);
  const winner = to === 100 && correct ? updated : active.length === 1 ? active[0] : undefined;
  const result: TurnResult = { correct, expected, submitted: answer, from: player.position, to, outOfBounds, explanation: explanation(player.position, game.operation, game.card), effect, eliminated: lives === 0 };
  return { ...game, players, stage: 'result', result, history: [...game.history, { playerId: player.id, name: player.name, position: player.position, operation: game.operation, card: game.card, answer, correct, result: to, effect: effect?.type, time: Date.now() }], status: winner ? 'finished' : 'playing', winnerId: winner?.id ?? null, endedAt: winner ? Date.now() : undefined };
}
export function nextTurn(game: Game): Game {
  if (game.stage !== 'result') return game;
  if (game.status === 'finished') return { ...game, stage: 'finished' };
  let next = (game.currentIndex + 1) % game.players.length;
  while (game.players[next].eliminated) next = (next + 1) % game.players.length;
  return { ...game, currentIndex: next, turn: game.turn + 1, operation: null, card: null, result: null, stage: 'transition' };
}
function statsKey(name: string): string { return name.trim().toLocaleLowerCase('id-ID'); }
function emptyPlayerStats(player: Player): PlayerStats { return { name: player.name, color: player.color, girl: player.girl, games: 0, wins: 0, losses: 0, correct: 0, wrong: 0, plus: 0, minus: 0, positive: 0, negative: 0, rockets: 0, meteors: 0, gameIds: [] }; }
function updateStats(stats: Statistics, player: Player, update: (s: PlayerStats) => PlayerStats): Statistics {
  const key = statsKey(player.name);
  return { ...stats, players: { ...stats.players, [key]: update(Object.prototype.hasOwnProperty.call(stats.players, key) ? stats.players[key] : emptyPlayerStats(player)) } };
}
export function reducer(state: AppState, action: Action): AppState {
  if (action.type === 'SETTINGS') return { ...state, settings: { ...state.settings, ...action.settings } };
  if (action.type === 'RESET_STATS') return { ...state, stats: { players: {}, matches: [] } };
  if (action.type === 'RESET') return { ...state, game: null };
  if (action.type === 'NEW_GAME') {
    const game = createGame(action.players, action.id);
    let stats = state.stats;
    for (const p of game.players) stats = updateStats(stats, p, s => ({ ...s, name: p.name, color: p.color, girl: p.girl, games: s.games + 1, gameIds: [...s.gameIds, game.id] }));
    return { ...state, game, stats };
  }
  const game = state.game;
  if (!game) return state;
  const player = game.players[game.currentIndex];
  switch (action.type) {
    case 'OPERATION': {
      if (game.stage !== 'operation') return state;
      const players = game.players.map((p, i) => i === game.currentIndex ? { ...p, plus: p.plus + (action.operation === '+' ? 1 : 0), minus: p.minus + (action.operation === '-' ? 1 : 0) } : p);
      return { ...state, game: { ...game, players, operation: action.operation, stage: 'card', draws: [...(game.draws ?? []), { playerId: player.id, name: player.name, turn: game.turn, operation: action.operation, card: null, time: Date.now() }] }, stats: updateStats(state.stats, player, s => ({ ...s, plus: s.plus + (action.operation === '+' ? 1 : 0), minus: s.minus + (action.operation === '-' ? 1 : 0) })) };
    }
    case 'CARD': {
      if (game.stage !== 'card' || !Number.isInteger(action.card) || action.card === 0 || Math.abs(action.card) > 15) return state;
      const players = game.players.map((p, i) => i === game.currentIndex ? { ...p, positive: p.positive + (action.card > 0 ? 1 : 0), negative: p.negative + (action.card < 0 ? 1 : 0) } : p);
      return { ...state, game: { ...game, players, card: action.card, stage: 'question', draws: (game.draws ?? []).map((d, i, all) => i === all.length - 1 && d.playerId === player.id && d.turn === game.turn ? { ...d, card: action.card } : d) }, stats: updateStats(state.stats, player, s => ({ ...s, positive: s.positive + (action.card > 0 ? 1 : 0), negative: s.negative + (action.card < 0 ? 1 : 0) })) };
    }
    case 'ANSWER': {
      const updated = answerTurn(game, action.answer);
      if (updated === game || !updated.result) return state;
      const r = updated.result;
      let stats = updateStats(state.stats, player, s => ({ ...s, correct: s.correct + (r.correct ? 1 : 0), wrong: s.wrong + (r.correct ? 0 : 1), rockets: s.rockets + (r.effect?.type === 'rocket' ? 1 : 0), meteors: s.meteors + (r.effect?.type === 'meteor' ? 1 : 0) }));
      if (updated.status === 'finished' && !stats.matches.some(m => m.id === updated.id)) {
        for (const p of updated.players) stats = updateStats(stats, p, s => ({ ...s, wins: s.wins + (p.id === updated.winnerId ? 1 : 0), losses: s.losses + (p.id !== updated.winnerId ? 1 : 0) }));
        stats = { ...stats, matches: [{ id: updated.id, date: Date.now(), winner: updated.players.find(p => p.id === updated.winnerId)?.name ?? null, turns: updated.turn, draws: updated.draws, players: updated.players.map(p => ({ name: p.name, color: p.color, girl: p.girl, position: p.position, lives: p.lives, correct: p.correct, wrong: p.wrong, rockets: p.rockets, meteors: p.meteors })) }, ...stats.matches].slice(0, 100) };
      }
      return { ...state, game: updated, stats };
    }
    case 'NEXT': return { ...state, game: nextTurn(game) };
    case 'START_TURN': return game.stage === 'transition' ? { ...state, game: { ...game, stage: 'operation' } } : state;
    default: return state;
  }
}
export function loadState(): AppState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') return { game: parsed.game && parsed.game.version === GAME_VERSION && Array.isArray(parsed.game.players) && parsed.game.players.length >= 2 && parsed.game.players.length <= 10 && parsed.game.players.every((p: Player) => typeof p.name === 'string' && Number.isInteger(p.position) && p.position >= -100 && p.position <= 100 && p.lives >= 0 && p.lives <= 5) && parsed.game.currentIndex >= 0 && parsed.game.currentIndex < parsed.game.players.length ? parsed.game : null, stats: parsed.stats?.players && Array.isArray(parsed.stats?.matches) ? parsed.stats : EMPTY_STATS, settings: { ...DEFAULT_SETTINGS, ...parsed.settings } };
    }
  } catch { /* Private browsing and unavailable storage are safe. */ }
  return { game: null, stats: EMPTY_STATS, settings: DEFAULT_SETTINGS };
}
export function saveState(state: AppState): boolean {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; } catch { return false; }
}
