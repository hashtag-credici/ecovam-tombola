/* The tabellone is a single-device, offline tool. Game rules live in game.js. */
(() => {
  'use strict';
  const G = window.TombolaGame;
  const $ = (selector) => document.querySelector(selector);
  const labels = { ambo:'Ambo', terna:'Terna', quaterna:'Quaterna', cinquina:'Cinquina', tombola:'Tombola' };
  const keys = Object.keys(labels);
  const storageKey = 'ecovam-tombola-v1';
  let persistenceAvailable = true;
  let state;
  let computerEnabled = false;
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || 'null');
    state = G.normalizeState(stored && stored.game);
    computerEnabled = stored?.computerEnabled === true;
  } catch (error) {
    state = G.createState();
    try { localStorage.setItem(storageKey + '-check', '1'); localStorage.removeItem(storageKey + '-check'); } catch (_) { persistenceAvailable = false; }
  }
  const notice = (text, error = false) => {
    $('#notice').textContent = text;
    $('#notice').classList.toggle('error', error);
  };
  const persist = () => {
    try { localStorage.setItem(storageKey, JSON.stringify({game:state, computerEnabled})); }
    catch (_) { persistenceAvailable = false; }
    if (!persistenceAvailable) notice('Salvataggio non disponibile: la partita potrebbe andare persa alla chiusura del browser.', true);
  };
  function render() {
    const board = $('#board');
    board.replaceChildren();
    const last = state.drawn.at(-1);
    for (let n=1; n<=90; n++) {
      const button = document.createElement('button');
      const drawn = state.drawn.includes(n);
      button.type = 'button'; button.className = 'number' + (drawn ? ' is-drawn' : '') + (last === n ? ' is-last' : '');
      button.textContent = String(n); button.dataset.number = String(n);
      button.setAttribute('aria-label', `${n}, ${drawn ? 'estratto; seleziona per rimuovere' : 'non estratto; seleziona per segnare'}`);
      button.setAttribute('aria-pressed', String(drawn));
      board.append(button);
    }
    $('#draw-count').textContent = state.drawn.length;
    $('#undo').disabled = !state.drawn.length;
    $('#generate').disabled = !computerEnabled || state.drawn.length >= 90;
    $('#generate').title = !computerEnabled ? 'Abilita l’estrazione nelle impostazioni' : state.drawn.length >= 90 ? 'Tutti i numeri sono stati estratti' : '';
    $('#computer-enabled').checked = computerEnabled;
    const recent = $('#recent'); recent.replaceChildren();
    const latest = state.drawn.slice(-4).reverse();
    for (let i=0; i<4; i++) {
      const el = document.createElement('div');
      el.className = 'recent-number' + (latest[i] === undefined ? ' empty' : i === 0 ? ' latest' : '');
      el.textContent = latest[i] === undefined ? '·' : String(latest[i]);
      if (latest[i] === undefined) el.setAttribute('aria-hidden', 'true');
      else el.setAttribute('aria-label', `${i === 0 ? 'Ultimo estratto' : 'Estratto precedente'}: ${latest[i]}`);
      recent.append(el);
    }
    const prizes = $('#prizes'); prizes.replaceChildren();
    const controls = $('#prize-controls'); controls.replaceChildren();
    for (const key of keys) {
      const {done, total} = state.prizes[key];
      const item = document.createElement('div'); item.className = 'prize';
      const title = document.createElement('strong'); title.textContent = labels[key];
      const value = document.createElement('span'); value.className = 'prize-value'; value.append(document.createTextNode(String(done)));
      const denominator = document.createElement('span'); denominator.textContent = ` / ${total === null ? '?' : total}`; value.append(denominator);
      value.setAttribute('aria-label', `${done} assegnati su ${total === null ? 'totale da impostare' : total}`);
      item.append(title,value); prizes.append(item);
      const row = document.createElement('div'); row.className = 'prize-control';
      const name = document.createElement('strong'); name.textContent = labels[key];
      const counter = document.createElement('div'); counter.className = 'counter';
      const minus = document.createElement('button'); minus.type='button'; minus.textContent='−'; minus.dataset.action='decrement'; minus.dataset.prize=key; minus.setAttribute('aria-label', `Rimuovi un ${labels[key]} assegnato`); minus.disabled=done===0;
      const output = document.createElement('output'); output.textContent=String(done); output.setAttribute('aria-label', `${labels[key]} assegnati`);
      const plus = document.createElement('button'); plus.type='button'; plus.textContent='+'; plus.dataset.action='increment'; plus.dataset.prize=key; plus.setAttribute('aria-label', `Aggiungi un ${labels[key]} assegnato`); plus.disabled=total!==null && done>=total;
      counter.append(minus,output,plus);
      const label = document.createElement('label'); label.className='total-label'; label.append(document.createTextNode('Totale'));
      const input = document.createElement('input'); input.type='number'; input.min=String(done); input.step='1'; input.inputMode='numeric'; input.value=total===null?'':String(total); input.dataset.total=key; input.setAttribute('aria-label', `Totale ${labels[key]}`); label.append(input);
      row.append(name,counter,label); controls.append(row);
    }
  }
  function update(next, message) { state = next; persist(); render(); if (persistenceAvailable && message) notice(message); }
  function addNumber(n) {
    if (!Number.isInteger(n) || n < 1 || n > 90) { notice('Inserisci un numero intero da 1 a 90.', true); return; }
    if (state.drawn.includes(n)) { notice(`Il numero ${n} è già stato estratto.`, true); return; }
    update(G.addNumber(state,n), `Segnato il numero ${n}.`);
  }
  $('#board').addEventListener('click', event => {
    const button = event.target.closest('button[data-number]'); if (!button) return;
    const n=Number(button.dataset.number);
    if (state.drawn.includes(n)) { if (confirm(`Rimuovere il numero ${n} dagli estratti?`)) update(G.removeNumber(state,n), `Rimosso il numero ${n}.`); }
    else addNumber(n);
    const replacement = $(`[data-number="${n}"]`); if (replacement) replacement.focus();
  });
  $('#number-form').addEventListener('submit', event => { event.preventDefault(); const input=$('#number-input'); if (input.value !== '') addNumber(Number(input.value)); input.value=''; input.focus(); });
  $('#undo').addEventListener('click', () => { const n=state.drawn.at(-1); if (n !== undefined) update(G.undoLast(state), `Annullato il numero ${n}.`); });
  $('#generate').addEventListener('click', () => { if (!computerEnabled || state.drawn.length >= 90) return; const randomSource = window.crypto && typeof window.crypto.getRandomValues === 'function' ? window.crypto : Math.random; update(G.drawRandom(state,randomSource), 'Numero generato.'); });
  $('#open-settings').addEventListener('click', () => $('#settings-dialog').showModal());
  $('#open-prizes').addEventListener('click', () => $('#prizes-dialog').showModal());
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
  $('#computer-enabled').addEventListener('change', event => { computerEnabled=event.target.checked; persist(); render(); });
  $('#reset').addEventListener('click', () => { if (confirm('Iniziare una nuova partita? Numeri estratti e premi assegnati saranno cancellati.')) { update(G.newGame(state), 'Nuova partita avviata.'); $('#settings-dialog').close(); } });
  $('#prize-controls').addEventListener('click', event => { const button=event.target.closest('button[data-prize]'); if (!button) return; update(button.dataset.action==='increment' ? G.incrementPrize(state,button.dataset.prize) : G.decrementPrize(state,button.dataset.prize), 'Premi aggiornati.'); const next=$(`[data-prize="${button.dataset.prize}"][data-action="${button.dataset.action}"]`); if (next && !next.disabled) next.focus(); });
  $('#prize-controls').addEventListener('change', event => { const input=event.target.closest('input[data-total]'); if (!input) return; const raw=input.value.trim(); const value=raw===''?null:Number(raw); const current=state.prizes[input.dataset.total]; if (value !== null && (!Number.isSafeInteger(value) || value < current.done || value < 0)) { input.setCustomValidity('Inserisci un totale intero non inferiore ai premi assegnati.'); input.reportValidity(); input.value=current.total===null?'':String(current.total); input.addEventListener('input', () => input.setCustomValidity(''), {once:true}); input.focus(); return; } input.setCustomValidity(''); const key=input.dataset.total; update(G.setPrizeTotal(state,key,value), 'Totale premi aggiornato.'); $(`[data-total="${key}"]`).focus(); });
  $('#fullscreen').addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch (_) { notice('Schermo intero non disponibile: usa F11 nel browser.',true); } });
  document.addEventListener('fullscreenchange', () => { $('#fullscreen').textContent=document.fullscreenElement?'Esci da schermo intero':'Schermo intero'; });
  render();
  if (!persistenceAvailable) notice('Salvataggio non disponibile: la partita potrebbe andare persa alla chiusura del browser.', true);
})();
