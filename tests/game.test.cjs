'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const game = require('../game.js');
const prizes = ['ambo', 'terna', 'quaterna', 'cinquina', 'tombola'];
const fresh = () => ({ drawn: [], prizes: Object.fromEntries(prizes.map(p => [p, { done: 0, total: null }])) });

test('game module exists', () => {
  assert.ok(fs.existsSync(path.join(__dirname, '../game.js')));
});

test('creates independent default states with unknown totals', () => {
  assert.equal(typeof game.createState, 'function');
  const a = game.createState();
  assert.deepEqual(a, fresh());
  a.prizes.ambo.done = 2;
  assert.deepEqual(game.createState(), fresh());
});

test('normalizes malformed persisted values without mutating input', () => {
  assert.equal(typeof game.normalizeState, 'function');
  const input = { drawn: [4, 1, 4, 90, 0, 91, '3', 2.5, null, 2], prizes: {
    ambo: { done: 9, total: 3 }, terna: { done: 2, total: null },
    quaterna: { done: -1, total: 0 }, cinquina: { done: 2, total: -1 },
    tombola: { done: 1.5, total: '7' }, ignored: { done: 5, total: 5 }
  } };
  const original = JSON.stringify(input);
  assert.deepEqual(game.normalizeState(input), { drawn: [4, 1, 90, 2], prizes: {
    ambo: { done: 3, total: 3 }, terna: { done: 2, total: null },
    quaterna: { done: 0, total: 0 }, cinquina: { done: 2, total: null },
    tombola: { done: 0, total: null }
  } });
  assert.equal(JSON.stringify(input), original);
});

test('normalizes absent, invalid, JSON and partial persisted states', () => {
  for (const value of [undefined, null, 2, [], '{bad', 'null']) {
    assert.deepEqual(game.normalizeState(value), fresh());
  }
  const expected = fresh(); expected.drawn = [7]; expected.prizes.ambo = { done: 0, total: 0 };
  assert.deepEqual(game.normalizeState('{"drawn":[7,7],"prizes":{"ambo":{"total":0}}}'), expected);
  assert.deepEqual(game.normalizeState({drawn: {}, prizes: {ambo: null}}), fresh());
});

test('adds only unique integer numbers from 1 through 90 immutably', () => {
  assert.equal(typeof game.addNumber, 'function');
  const initial = game.createState();
  const first = game.addNumber(initial, 90);
  assert.deepEqual(initial, fresh());
  const second = game.addNumber(first, 1);
  assert.deepEqual(second.drawn, [90, 1]);
  for (const n of [90, 0, 91, -1, 1.5, '2', null, NaN, Infinity]) {
    assert.deepEqual(game.addNumber(second, n), second);
  }
  assert.deepEqual(first.drawn, [90]);
});

test('undo and arbitrary removal preserve order and no-op safely', () => {
  assert.equal(typeof game.undoLast, 'function');
  assert.equal(typeof game.removeNumber, 'function');
  const original = { ...fresh(), drawn: [7, 42, 3] };
  assert.deepEqual(game.undoLast(original).drawn, [7, 42]);
  assert.deepEqual(game.removeNumber(original, 42).drawn, [7, 3]);
  assert.deepEqual(game.removeNumber(original, 8), original);
  assert.deepEqual(game.undoLast(fresh()), fresh());
  assert.deepEqual(original.drawn, [7, 42, 3]);
});

test('prize counts respect zero, known totals and unknown totals', () => {
  assert.equal(typeof game.incrementPrize, 'function');
  assert.equal(typeof game.decrementPrize, 'function');
  let state = fresh();
  state = game.incrementPrize(state, 'ambo');
  assert.deepEqual(state.prizes.ambo, {done: 1, total: null});
  state = game.setPrizeTotal(state, 'ambo', 2);
  state = game.incrementPrize(state, 'ambo');
  state = game.incrementPrize(state, 'ambo');
  assert.deepEqual(state.prizes.ambo, {done: 2, total: 2});
  state = game.decrementPrize(state, 'ambo');
  state = game.decrementPrize(state, 'ambo');
  state = game.decrementPrize(state, 'ambo');
  assert.deepEqual(state.prizes.ambo, {done: 0, total: 2});
  assert.deepEqual(game.incrementPrize(state, '__proto__'), state);
  assert.deepEqual(game.decrementPrize(state, 'missing'), state);
  state = game.setPrizeTotal(state, 'ambo', 0);
  assert.deepEqual(game.incrementPrize(state, 'ambo').prizes.ambo, {done: 0, total: 0});
  state.prizes.terna.done = Number.MAX_SAFE_INTEGER;
  assert.equal(game.incrementPrize(state, 'terna').prizes.terna.done, Number.MAX_SAFE_INTEGER);
});

test('setting totals rejects invalid values or totals below done', () => {
  assert.equal(typeof game.setPrizeTotal, 'function');
  let state = game.incrementPrize(fresh(), 'cinquina');
  for (const n of [0, -1, 1.5, '2', NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, undefined]) {
    assert.deepEqual(game.setPrizeTotal(state, 'cinquina', n), state);
  }
  assert.deepEqual(game.setPrizeTotal(state, 'missing', 4), state);
  state = game.setPrizeTotal(state, 'cinquina', 1);
  assert.deepEqual(state.prizes.cinquina, {done: 1, total: 1});
  state = game.setPrizeTotal(state, 'cinquina', null);
  assert.deepEqual(state.prizes.cinquina, {done: 1, total: null});
});

test('new game clears numbers and counts without losing totals', () => {
  assert.equal(typeof game.newGame, 'function');
  let state = game.addNumber(fresh(), 20);
  state = game.setPrizeTotal(state, 'ambo', 3);
  state = game.incrementPrize(state, 'ambo');
  state = game.incrementPrize(state, 'terna');
  state = game.setPrizeTotal(state, 'tombola', 0);
  const reset = game.newGame(state);
  assert.deepEqual(reset.drawn, []);
  assert.deepEqual(reset.prizes.ambo, {done: 0, total: 3});
  assert.deepEqual(reset.prizes.terna, {done: 0, total: null});
  assert.deepEqual(reset.prizes.tombola, {done: 0, total: 0});
  assert.deepEqual(state.drawn, [20]);
  assert.equal(state.prizes.ambo.done, 1);
});

test('random draw selects uniformly indexed remaining numbers without mutation', () => {
  assert.equal(typeof game.drawRandom, 'function');
  const state = {...fresh(), drawn: [2, 4]};
  assert.deepEqual(game.drawRandom(state, () => 0).drawn, [2, 4, 1]);
  assert.deepEqual(game.drawRandom(state, () => 0.999999999).drawn, [2, 4, 90]);
  for (let i = 0; i < 88; i++) {
    const result = game.drawRandom(state, () => (i + 0.5) / 88);
    const remaining = Array.from({length: 90}, (_, n) => n + 1).filter(n => n !== 2 && n !== 4);
    assert.equal(result.drawn[2], remaining[i]);
  }
  assert.deepEqual(state.drawn, [2, 4]);
});

test('crypto draw uses rejection sampling to avoid modulo bias', () => {
  let calls = 0;
  const crypto = { getRandomValues(array) { array[0] = calls++ === 0 ? 0xffffffff : 91; return array; } };
  assert.deepEqual(game.drawRandom(fresh(), crypto).drawn, [2]);
  assert.equal(calls, 2);
});

test('random draw handles exhausted board and rejects invalid random sources', () => {
  const full = {...fresh(), drawn: Array.from({length: 90}, (_, n) => n + 1)};
  assert.deepEqual(game.drawRandom(full, () => { throw Error('must not call'); }), full);
  for (const rng of [() => 1, () => -0.1, () => NaN, () => '0.5', null, {}]) {
    assert.throws(() => game.drawRandom(fresh(), rng), /random/i);
  }
  assert.equal(game.drawRandom(fresh()).drawn.length, 1);
});

test('exposes same API as browser global without CommonJS', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../game.js'), 'utf8'), context);
  assert.ok(context.TombolaGame);
  assert.deepEqual(Object.keys(context.TombolaGame).sort(), Object.keys(game).sort());
});
