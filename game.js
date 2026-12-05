(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TombolaGame = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var names = ['ambo', 'terna', 'quaterna', 'cinquina', 'tombola'];
  function createState() {
    var prizes = {};
    names.forEach(function (name) { prizes[name] = { done: 0, total: null }; });
    return { drawn: [], prizes: prizes };
  }
  function count(value) { return Number.isSafeInteger(value) && value >= 0; }
  function record(value) { return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
  function normalizeState(value) {
    if (typeof value === 'string') {
      try { value = JSON.parse(value); } catch (e) { value = {}; }
    }
    value = record(value);
    var result = createState();
    if (Array.isArray(value.drawn)) value.drawn.forEach(function (number) {
      if (Number.isInteger(number) && number >= 1 && number <= 90 && result.drawn.indexOf(number) === -1) result.drawn.push(number);
    });
    var source = record(value.prizes);
    names.forEach(function (name) {
      var item = record(source[name]);
      var total = count(item.total) ? item.total : null;
      var done = count(item.done) ? item.done : 0;
      result.prizes[name] = { done: total === null ? done : Math.min(done, total), total: total };
    });
    return result;
  }
  function addNumber(state, number) {
    var result = normalizeState(state);
    if (Number.isInteger(number) && number >= 1 && number <= 90 && result.drawn.indexOf(number) === -1) result.drawn.push(number);
    return result;
  }
  function undoLast(state) {
    var result = normalizeState(state);
    result.drawn.pop();
    return result;
  }
  function removeNumber(state, number) {
    var result = normalizeState(state);
    var index = result.drawn.indexOf(number);
    if (index !== -1) result.drawn.splice(index, 1);
    return result;
  }
  function incrementPrize(state, name) {
    var result = normalizeState(state);
    if (names.indexOf(name) !== -1) {
      var item = result.prizes[name];
      if (item.done < Number.MAX_SAFE_INTEGER && (item.total === null || item.done < item.total)) item.done++;
    }
    return result;
  }
  function decrementPrize(state, name) {
    var result = normalizeState(state);
    if (names.indexOf(name) !== -1 && result.prizes[name].done > 0) result.prizes[name].done--;
    return result;
  }
  function setPrizeTotal(state, name, total) {
    var result = normalizeState(state);
    if (names.indexOf(name) !== -1 && (total === null || (count(total) && total >= result.prizes[name].done))) result.prizes[name].total = total;
    return result;
  }
  function newGame(state) {
    var result = normalizeState(state);
    result.drawn = [];
    names.forEach(function (name) { result.prizes[name].done = 0; });
    return result;
  }
  function drawRandom(state, random) {
    var result = normalizeState(state);
    var remaining = [];
    for (var n = 1; n <= 90; n++) if (result.drawn.indexOf(n) === -1) remaining.push(n);
    if (!remaining.length) return result;
    if (random === undefined) random = Math.random;
    var index;
    if (typeof random === 'function') {
      var value = random();
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Random function must return a number in [0, 1)');
      index = Math.floor(value * remaining.length);
    } else if (random && typeof random.getRandomValues === 'function') {
      var limit = Math.floor(4294967296 / remaining.length) * remaining.length;
      var buffer = new Uint32Array(1);
      do { random.getRandomValues(buffer); } while (buffer[0] >= limit);
      index = buffer[0] % remaining.length;
    } else {
      throw new TypeError('Random source must be a function or crypto object');
    }
    result.drawn.push(remaining[index]);
    return result;
  }
  return { createState: createState, normalizeState: normalizeState,
    addNumber: addNumber, undoLast: undoLast, removeNumber: removeNumber,
    incrementPrize: incrementPrize, decrementPrize: decrementPrize,
    setPrizeTotal: setPrizeTotal, newGame: newGame, drawRandom: drawRandom };
}));
