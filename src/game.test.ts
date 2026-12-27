import test from 'node:test';
import assert from 'node:assert/strict';
import { answerTurn, calculate, createGame, CELLS, getCell, nextTurn, randomCard, randomOperation, reducer, SPECIALS, SPECIAL_MAP, EMPTY_STATS, DEFAULT_SETTINGS, type AppState, type Game } from './game';

const players = [{ name: 'Arfan', color: 0 }, { name: 'Hanif', color: 1 }];
function question(position: number, operation: '+' | '-', card: number): Game {
  return { ...createGame(players), players: createGame(players).players.map((p, i) => i === 0 ? { ...p, position } : p), operation, card, stage: 'question' };
}

test('board contains exactly 201 unique cells from -100 to 100', () => {
  assert.equal(CELLS.length, 201); assert.equal(new Set(CELLS).size, 201); assert.equal(CELLS[0], -100); assert.equal(CELLS[200], 100);
  assert.equal(new Set(CELLS.map(n => { const c = getCell(n); return `${c.x}:${c.y}`; })).size, 201);
  const col = (n: number) => getCell(n).x / 100;
  assert.deepEqual([1, 10, 11, 20, 21, 91, 100].map(col), [0, 9, 9, 0, 0, 9, 0]);
  assert.deepEqual([-1, -10, -11, -20, -21, -91, -100].map(col), [0, 9, 9, 0, 0, 9, 0]);
  assert.equal(getCell(0).width, 1000); assert.ok(getCell(1).y < getCell(0).y && getCell(-1).y > getCell(0).y && getCell(100).y === 0);
});
test('2, 5, and 10 player games initialize correctly', () => {
  for (const count of [2, 5, 10]) { const game = createGame(Array.from({ length: count }, (_, i) => ({ name: `Pemain ${i}`, color: i }))); assert.equal(game.players.length, count); assert.ok(game.players.every(p => p.position === 0 && p.lives === 5 && !p.eliminated)); }
});
test('operation and card sampling are independent and repeatable', () => {
  assert.equal(randomOperation(() => .1), '+'); assert.equal(randomOperation(() => .9), '-');
  assert.equal(randomCard(() => 0), -15); assert.equal(randomCard(() => .49999), -1); assert.equal(randomCard(() => .5), 1); assert.equal(randomCard(() => .99999), 15);
  assert.equal(randomCard(() => .8), randomCard(() => .8));
  const values = Array.from({ length: 30 }, (_, i) => randomCard(() => (i + .5) / 30)); assert.equal(new Set(values).size, 30); assert.ok(!values.includes(0));
});
test('all 60 operation/card combinations calculate correctly', () => {
  for (const operation of ['+', '-'] as const) for (let card = -15; card <= 15; card++) if (card !== 0) for (const position of [-100, -10, -8, 0, 5, 10, 100]) {
    assert.equal(calculate(position, operation, card), operation === '+' ? position + card : position - card);
  }
});
test('all six required integer examples', () => {
  assert.equal(calculate(5, '-', -5), 10); assert.equal(calculate(5, '+', -5), 0); assert.equal(calculate(-8, '+', 12), 4); assert.equal(calculate(10, '-', 15), -5); assert.equal(calculate(-10, '-', -15), 5); assert.equal(calculate(-10, '+', -5), -15);
});
test('correct answers move once; incorrect answers cost one life', () => {
  const correct = answerTurn(question(-8, '+', 5), -3); assert.equal(correct.players[0].position, -3); assert.equal(correct.players[0].correct, 1); assert.equal(correct.players[0].lives, 5);
  const wrong = answerTurn(question(5, '-', -5), 0); assert.equal(wrong.players[0].position, 5); assert.equal(wrong.players[0].lives, 4); assert.equal(wrong.players[0].wrong, 1); assert.equal(wrong.result?.expected, 10);
  assert.equal(answerTurn(wrong, 10), wrong);
});
test('out-of-bounds results never move and never win', () => {
  const high = answerTurn(question(95, '+', 10), 105); assert.equal(high.players[0].position, 95); assert.equal(high.status, 'playing'); assert.equal(high.result?.outOfBounds, true);
  const low = answerTurn(question(-95, '-', 10), -105); assert.equal(low.players[0].position, -95); assert.equal(low.result?.outOfBounds, true);
});
test('rockets and meteors trigger only at exact starts', () => {
  assert.equal(new Set(SPECIALS.map(s => s.from)).size, SPECIALS.length);
  for (const s of SPECIALS) { assert.ok(s.type === 'rocket' ? s.to > s.from : s.to < s.from); assert.equal(SPECIAL_MAP.has(s.to), false); const g = answerTurn(question(s.from - 1, '+', 1), s.from); assert.equal(g.players[0].position, s.to); assert.equal(g.result?.effect?.type, s.type); assert.equal(g.players[0].lives, 5); }
  assert.equal(answerTurn(question(-71, '+', 2), -69).players[0].position, -69);
});
test('exact 100 wins; last active player wins after elimination', () => {
  const won = answerTurn(question(95, '+', 5), 100); assert.equal(won.status, 'finished'); assert.equal(won.winnerId, 'player-0');
  let g = question(0, '+', 1); g.players[0].lives = 1; g = answerTurn(g, 99); assert.equal(g.players[0].eliminated, true); assert.equal(g.winnerId, 'player-1'); assert.equal(g.status, 'finished');
});
test('requested cross-zero routes: rocket -5 -> +15 and meteor +10 -> -3', () => {
  const r = answerTurn(question(0, '-', 5), -5);
  assert.equal(r.players[0].position, 15); assert.equal(r.result?.effect?.type, 'rocket');
  const m = answerTurn(question(15, '-', 5), 10);
  assert.equal(m.players[0].position, -3); assert.equal(m.result?.effect?.type, 'meteor'); assert.equal(m.players[0].lives, 5);
  assert.ok(SPECIALS.some(x => x.from === -5 && x.to === 15 && x.type === 'rocket'));
  assert.ok(SPECIALS.some(x => x.from === 10 && x.to === -3 && x.type === 'meteor'));
});
test('rocket from 85 lands on 100 and wins after the boost', () => {
  const g = answerTurn(question(80, '+', 5), 85); assert.equal(g.players[0].position, 100); assert.equal(g.winnerId, 'player-0');
});
test('turns skip eliminated players and reveal transition', () => {
  const g = createGame(Array.from({ length: 3 }, (_, i) => ({ name: `P${i}`, color: i }))); g.players[1].eliminated = true; g.stage = 'result';
  const next = nextTurn(g); assert.equal(next.currentIndex, 2); assert.equal(next.stage, 'transition'); assert.equal(next.turn, 2); assert.equal(next.operation, null); assert.equal(next.card, null);
});
test('statistics record each draw and answer once', () => {
  let state: AppState = { game: null, stats: EMPTY_STATS, settings: DEFAULT_SETTINGS };
  state = reducer(state, { type: 'NEW_GAME', players, id: 'test-game' });
  state = reducer(state, { type: 'OPERATION', operation: '-' }); state = reducer(state, { type: 'OPERATION', operation: '+' });
  assert.equal(state.stats.players.arfan.minus, 1); assert.equal(state.stats.players.arfan.plus, 0);
  state = reducer(state, { type: 'CARD', card: -5 }); state = reducer(state, { type: 'CARD', card: 5 }); assert.equal(state.stats.players.arfan.negative, 1); assert.equal(state.stats.players.arfan.positive, 0);
  state = reducer(state, { type: 'ANSWER', answer: 5 }); state = reducer(state, { type: 'ANSWER', answer: 5 }); assert.equal(state.stats.players.arfan.correct, 1);
  assert.equal(state.game?.players[0].position, 5); assert.equal(state.stats.players.arfan.games, 1);
});

test('route art covers every rocket/meteor and flame streams point upward for rockets', async () => {
  const { makeTrails } = await import('./trails');
  const tr = makeTrails(SPECIALS);
  assert.equal(tr.length, SPECIALS.length);
  for (const s of SPECIALS) {
    const tr1 = tr.find(x => x.from === s.from)!;
    assert.ok(tr1 && tr1.to === s.to && tr1.type === s.type);
    assert.ok(Math.abs(tr1.anchor[0] % 100) < 1); // berada di sela vertikal bebas angka
  }
});

test('rockets point toward destination at final curve segment', async () => {
  const { makeTrails } = await import('./trails');
  for (const tr of makeTrails(SPECIALS).filter(x => x.type === 'rocket')) {
    assert.ok(tr.dirAngle < -60, `rocket ${tr.from} dirAngle ${tr.dirAngle} should point upward`);
  }
});
