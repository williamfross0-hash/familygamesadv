const game = Blackthorn;
const byId = id => document.getElementById(id);
const key = 'lantern.blackthorn.prototype.2';
const recordKey = 'lantern.blackthorn.best-time';
let state = loadRun();
let panel = {id: 'intro'};
let journalIndex = 0;
let journalOpen = false;
let previousFocus = null;
let deathReplayTimeout = 0;

function loadRun() {
  try { return game.restore(JSON.parse(localStorage.getItem(key))); }
  catch { return game.newRun(); }
}

function saveRun() {
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch { /* Continue the current run if storage is unavailable. */ }
}

function act(type, target) {
  const next = game.transition(state, {type, target});
  if (next === state) return;
  const justFinished = next.finished !== null && state.finished === null;
  state = next;
  if (justFinished && state.mode === 'race') {
    const elapsed = Math.max(0, state.finished - state.started);
    try { if (elapsed < bestTime()) localStorage.setItem(recordKey, String(elapsed)); }
    catch { /* A private browsing session can still display the finish time. */ }
  }
  saveRun();
}

function bestTime() {
  try { return Number(localStorage.getItem(recordKey) ?? Infinity); }
  catch { return Infinity; }
}

function clockText(milliseconds) {
  const seconds = Math.floor(Math.max(0, milliseconds) / 1000);
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

function renderClock() {
  const clock = byId('race-clock');
  clock.hidden = state.mode !== 'race';
  byId('trap-clock').hidden = clock.hidden;
  if (clock.hidden) return;
  const elapsed = (state.finished ?? Date.now()) - state.started;
  const best = bestTime();
  clock.textContent = (state.finished ? 'Finished ' : 'Time ') + clockText(elapsed) +
    (Number.isFinite(best) ? ' · Best ' + clockText(best) : '');
  byId('trap-clock').textContent = 'Time ' + clockText(elapsed);
}

function button(label, handler, primary = false) {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = label;
  if (primary) control.classList.add('gold');
  control.addEventListener('click', handler);
  return control;
}

function choice(label, callback, primary = false) {
  byId('choices').append(button(label, callback, primary));
}

function show(id, message, moveFocus = true) {
  if (moveFocus && !document.body.classList.contains('detail-open')) previousFocus = document.activeElement;
  journalOpen = false;
  panel = {id, message};
  document.body.classList.toggle('detail-open', moveFocus);
  render();
  if (moveFocus) byId('detail-title').focus();
}

function visit(room) {
  if (state.room === room) return;
  act('travel', room);
  if (state.encounter) { render(); return; }
  show('intro', '', false);
  byId('location').focus();
}

function inspect(id) {
  act('inspect', id);
  if (state.encounter) { render(); return; }
  show(id);
}

function update(type, target, id = panel.id, message = '') {
  act(type, target);
  show(id, message);
}

function photo(src, alt, caption) {
  const figure = document.createElement('figure');
  figure.className = 'visual photograph';
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  const text = document.createElement('figcaption');
  text.textContent = caption;
  figure.append(img, text);
  byId('detail-visual').append(figure);
}

function ledger() {
  const figure = document.createElement('figure');
  figure.className = 'visual parish-page';
  const list = document.createElement('ol');
  list.className = 'ledger';
  ['Alder', 'Sallow', 'Venn', 'Moss', 'Whitethorn', 'Hale', 'Reed'].forEach((name, index) => {
    const row = document.createElement('li');
    const label = document.createElement(index === 6 ? 's' : 'span');
    label.textContent = name;
    const mark = document.createElement('span');
    mark.textContent = game.houseMarks[index].join('  ');
    if (index === 6) row.classList.add('struck');
    row.append(label, mark);
    list.append(row);
  });
  figure.append(list);
  byId('detail-visual').append(figure);
}

function narrate() {
  const f = state.flags;
  if (state.room === 'nave' && state.lastDeath) {
    const {id, option} = state.lastDeath;
    return game.traps[id].choices.find(([choice]) => choice === option)[2] + ' You come to in the nave.';
  }
  if (state.room === 'choir' && f.freed) return 'The gauntlet opens. The boy slips free of the hollow armor, leaving two wet footprints on the stair to the belfry well.';
  if (state.room === 'belfry' && f.silenced) return 'The last stroke sounds like a knuckle against a door. The boy gets both hands around a lantern and carries it toward the gate.';
  if (state.room === 'gate' && f.remembered) return 'A seventh flame answers from the valley. The boy counts the windows this time. When he reaches seven, he says his own name without anyone’s voice coming out of his mouth.';
  return game.rooms[state.room].prose;
}

function sceneArt() {
  if (state.room === 'choir' && state.flags.freed) return 'art/freed.jpg';
  if (state.room === 'choir' && state.catch === 'weight') return 'art/slack.jpg';
  return game.rooms[state.room].art;
}

function renderScene() {
  const room = game.rooms[state.room];
  byId('scene').dataset.room = state.room;
  const illustration = byId('illustration');
  illustration.alt = state.room === 'choir' && state.flags.freed ? 'Empty armor and the cut rope lie beside the grate' :
    state.room === 'choir' && state.catch === 'weight' ? 'The rope hangs slack between the wrist loop and the wall' : room.alt;
  if (illustration.getAttribute('src') !== sceneArt()) illustration.src = sceneArt();
  byId('location').textContent = room.title;
  byId('narration').textContent = narrate();
  byId('objective').textContent = state.flags.remembered ? 'Quest complete · The Reed name is restored.' :
    state.flags.silenced ? 'Quest complete · The bell is silent. Reward earned · Bellkeeper’s Lantern.' :
      state.lastDeath ? 'Back at the nave. Your discoveries and points are safe.' :
      'Still the drowned bell before it summons the village dead.';
  const score = game.points(state);
  byId('earned-points').hidden = score === 0;
  byId('earned-points').textContent = score + ' pts';
  const targets = byId('targets');
  const objects = byId('objects');
  targets.replaceChildren();
  objects.replaceChildren();
  for (const [id, [name, x, y]] of Object.entries(room.spots)) {
    const spot = button('', () => inspect(id));
    spot.className = 'hotspot';
    spot.style.left = x + '%';
    spot.style.top = y + '%';
    spot.title = name;
    spot.setAttribute('aria-label', 'Examine ' + name.toLowerCase());
    spot.setAttribute('aria-pressed', String(panel.id === id));
    targets.append(spot);
    const shortcut = button(name, () => inspect(id));
    shortcut.setAttribute('aria-pressed', String(panel.id === id));
    objects.append(shortcut);
  }
  const person = game.witness(state);
  if (person) objects.append(button('Speak to ' + person.name.split(',')[0], () => update('listen', null, 'witness')));
  const story = button('Read scene', () => show('prose'));
  story.className = 'compact-story';
  objects.append(story);
  const travel = byId('travel');
  travel.replaceChildren();
  for (const id of game.roomOrder) {
    if (!game.available(state, id) && state.room !== id) continue;
    const link = button(game.rooms[id].title, () => visit(id));
    if (id === state.room) {
      link.setAttribute('aria-current', 'location');
      link.disabled = true;
    }
    travel.append(link);
  }
}

function detail(label, title, body) {
  byId('detail-label').textContent = label;
  byId('detail-title').textContent = title;
  byId('detail-body').textContent = body;
}

function renderPanel() {
  const f = state.flags;
  byId('detail-visual').replaceChildren();
  byId('choices').replaceChildren();
  switch (panel.id) {
    case 'candles':
      detail('EVIDENCE', 'One socket empty', 'Six flames, seven fittings. The last socket is empty. In front of it a narrow scar shows where someone pried a plate out of the oak.');
      photo('art/candles.jpg', 'Six candles and one empty socket on a wooden rail', 'The village keeps one candle for each household.');
      if (!f.register) choice('Read the parish register', () => visit('vestry'), true);
      break;
    case 'register':
      detail('EVIDENCE', 'The seventh entry', 'Someone struck out the last name with two deliberate strokes. The little house mark is still legible.');
      ledger();
      break;
    case 'warning':
      detail('EVIDENCE', 'The flood warning', 'The note is signed “the keeper’s boy.” It says he rang three quick strokes when the water took the lower road. He stayed until the upstairs windows were lit, so he could count who was awake.');
      break;
    case 'decree':
      detail('EVIDENCE', 'The unpaid levy', 'The steward’s order calls for the Reed nameplate to be lifted and its line struck out for one winter’s unpaid levy. The next line tells the candle keeper to say the seventh candle was lost in the flood.');
      break;
    case 'witness': {
      const person = game.witness(state);
      detail(person.place.toUpperCase(), person.name, person.account);
      break;
    }
    case 'catch': {
      const descriptions = {
        bell: 'The rope bears hard against the wall ring. The three settings are etched beside the catch. The counterweight hangs from a separate chain and has enough travel to take the load.',
        grate: 'The grate rises a finger’s width. The wrist loop tightens. You ease the handle back against its stop and the knight steadies himself.',
        weight: 'The iron weight descends in its channel. The catch seats against its stop, taking the bell’s pull. The wrist loop drops loose.',
      };
      detail('ROPE MECHANISM', f.freed ? 'The catch holds' : 'Iron wall catch', f.freed ? 'The weight holds the bell line while the short cut end hangs from the ring.' : descriptions[state.catch]);
      if (!f.freed) {
        for (const [id, label] of [['bell', 'Bell line'], ['grate', 'Grate'], ['weight', 'Counterweight']]) {
          if (id !== state.catch) choice('Set to ' + label.toLowerCase(), () => update('set-catch', id));
        }
        if (state.catch === 'weight') choice('Examine the loose wrist loop', () => inspect('wrist'), true);
      }
      break;
    }
    case 'wrist':
      detail('EVIDENCE', f.freed ? 'The discarded gauntlet' : 'The knight’s wrist', 'A forked reed is stamped on the boy’s leather wrist strap. You copy the mark into your journal. ' +
        (f.freed ? 'The wet footprints start right beside it.' : state.catch === 'weight' ? 'Your pocketknife can now slide beneath the slack knot with the blade turned away from his hand.' : 'The rope is too tight to get your pocketknife beneath it safely.'));
      if (!f.freed && state.catch === 'weight') choice('Cut the loose wrist loop', () => update('cut', null, 'freed'), true);
      if (!f.freed && state.catch !== 'weight') choice('Inspect the wall catch', () => inspect('catch'));
      break;
    case 'freed':
      detail('CHOIR', 'The boy is free', 'The armor settles against the flagstones. The boy says, “It’s the clapper. I tried using my hands.” Then he goes down into the well.');
      choice('Follow to the belfry well', () => visit('belfry'), true);
      break;
    case 'felt':
      detail('COLLECTED', 'Folded choir felt', 'The wool is thick, with a worn red seam. The boy had it ready beside the bell. You fold it around one palm to see how well it cushions a blow.');
      if (!f.silenced) choice('Look inside the bell', () => inspect('clapper'), true);
      break;
    case 'underbell':
      detail('BELFRY', 'Under the bell', 'The boy points out a folded square of wool on the stone lip. Behind him the clapper swings from its iron link.');
      photo('art/bellfelt.jpg', 'A folded strip of wool on a stone ledge beside the bell’s iron clapper', 'The clapper hits bare bronze. The wool is thick enough to cushion it.');
      if (!f.felt) choice('Collect the choir felt', () => inspect('felt'), true);
      else choice('Look inside the bell', () => inspect('clapper'), true);
      break;
    case 'clapper':
      detail('BELFRY', f.silenced ? 'The last note' : 'The clapper', f.silenced ? 'You fold the felt around the bronze and tuck it against the worn strap. The last stroke makes a soft, ordinary sound.' :
        'The suspended clapper swings a small arc. The boy holds it at the end of its swing, leaving enough room to wrap its bronze head.');
      if (f.silenced) choice('Meet the sexton at the gate', () => visit('gate'), true);
      else if (f.felt) choice('Muffle the clapper with felt', () => update('muffle', null), true);
      else choice('Collect the choir felt', () => inspect('felt'));
      break;
    case 'sexton':
      detail('VILLAGE GATE', f.remembered ? 'The seventh window' : 'The sexton’s account',
        f.remembered ? '“Reed,” says the sexton. He writes it back into the book, then takes a candle to the dark house. The boy lets go of your sleeve as its window lights.' +
          (game.truth.every(([, learned]) => learned(state)) ? ' At his door the sexton tells the waiting neighbors who rang the flood warning. This time he counts the boy first.' : '') :
        f.linked ? 'The sexton looks from the forked mark to the boy. “We let a debt outlive a family,” he says. He opens the register to the crossed-out line.' :
        panel.message || '“Six lights,” the sexton says. “That was the count I was given.” He glances at the one dark house. The boy watches your face.');
      if (f.remembered) break;
      if (f.linked) choice('Ask him to restore the name', () => update('remember', null), true);
      else if (game.hasEvidence(state)) {
        for (const name of game.householdNames) {
          choice('Name the ' + name + ' household', () => {
            update('name', name, 'sexton', name === 'Reed' ? '' :
              'The sexton shakes his head. “That family still has a candle. What does the mark on his wrist match in the register?”');
          });
        }
      } else byId('detail-body').append(' You can return to the chapel to check the candle rail, the register, or the wrist strap.');
      break;
    case 'hint':
      detail('HINT', 'Where to look', game.hint(state));
      break;
    case 'prose':
      detail('STORY', game.rooms[state.room].title, narrate());
      break;
    default:
      detail('EXAMINE', state.room === 'gate' ? 'The bell is silent' : game.rooms[state.room].title,
        state.room === 'nave' ? 'Inspect the candle rail or ask who has been counting the flames.' :
        state.room === 'gate' ? 'Speak to the sexton about what happened in the chapel.' :
        'Use the marked object in the scene or its named control below the illustration.');
  }
  byId('detail-title').tabIndex = -1;
  byId('announcement').textContent = byId('detail-title').textContent + '. ' + byId('detail-body').textContent;
}

function renderJournal() {
  const entries = game.journalOrder.filter(id => state.flags[id]).map(id => game.notes[id]);
  for (const [id, option] of Object.entries(state.clearedTraps)) {
    if (option) entries.push(game.traps[id].choices.find(([choice]) => choice === option)[2]);
  }
  for (const room of state.heard) {
    const person = game.witness(state, room);
    if (person) entries.push(person.account);
  }
  journalIndex = Math.max(0, Math.min(journalIndex, entries.length - 1));
  byId('journal-entry').textContent = entries[journalIndex] ?? 'Evidence and witness accounts appear here as you find them.';
  byId('entry-count').textContent = entries.length ? (journalIndex + 1) + ' / ' + entries.length : '0 entries';
  byId('previous-entry').disabled = journalIndex === 0;
  byId('next-entry').disabled = journalIndex >= entries.length - 1;
  byId('journal-panel').hidden = !journalOpen;
  byId('inspection').hidden = journalOpen;
}

function renderTruth() {
  const meter = byId('truth-meter');
  const lights = game.truth.map(([label, learned]) => {
    const light = document.createElement('span');
    const on = Boolean(learned(state));
    light.className = on ? 'truth-light lit' : 'truth-light';
    light.title = on ? label : 'Undiscovered truth';
    light.setAttribute('aria-label', light.title);
    return light;
  });
  const score = lights.filter(light => light.classList.contains('lit')).length;
  const text = document.createElement('strong');
  text.textContent = score === lights.length ? 'The whole truth' : 'Truth';
  const total = document.createElement('span');
  total.textContent = score + ' / ' + lights.length;
  meter.setAttribute('aria-label', 'Truth meter, ' + score + ' of ' + lights.length + ' discoveries');
  meter.replaceChildren(text, ...lights, total);
}

function render() {
  renderScene();
  renderPanel();
  renderJournal();
  renderTruth();
  renderClock();
  renderTrap();
}

const trapDialog = byId('trap-dialog');
let visibleTrap = '';

function renderTrap() {
  const encounter = state.encounter;
  if (!encounter) {
    if (trapDialog.open) trapDialog.close();
    if (visibleTrap) BlackthornMotion.stop();
    visibleTrap = '';
    return;
  }
  const signature = [encounter.id, encounter.status, encounter.option].join(':');
  if (signature === visibleTrap) return;
  byId('death-replay').hidden = true;
  clearTimeout(deathReplayTimeout);
  visibleTrap = signature;
  const trap = game.traps[encounter.id];
  const deciding = encounter.status === 'decision';
  const illustration = byId('trap-art');
  if (illustration.getAttribute('src') !== trap.art) illustration.src = trap.art;
  illustration.alt = trap.title + '. ' + trap.warning;
  byId('trap-title').textContent = trap.title;
  byId('trap-label').textContent = deciding ? 'DANGER' : 'SAFE PASSAGE';
  byId('trap-warning').textContent = trap.warning;
  byId('trap-warning').hidden = !deciding;
  byId('trap-outcome').textContent = deciding ? '' : trap.choices.find(([id]) => id === encounter.option)[2];
  byId('trap-outcome').hidden = deciding;
  const choices = byId('trap-choices');
  choices.replaceChildren();
  if (deciding) {
    for (const [id, label] of trap.choices) {
      choices.append(button(label, () => {
        act('trap-choice', id);
        if (!state.lastDeath) { render(); return; }
        show('intro', '', false);
        byId('announcement').textContent = 'Fatal choice. Back at the nave. Your discoveries and points are safe.';
        byId('location').focus();
        playDeathReplay();
      }));
    }
  } else {
    choices.append(button('Continue', () => {
      act('trap-continue');
      show(trap.destination ? 'intro' : 'underbell', '', !trap.destination);
      if (trap.destination) byId('location').focus();
    }, true));
  }
  if (!trapDialog.open) trapDialog.showModal();
  BlackthornMotion.show(byId('trap-motion'), illustration, encounter);
  byId('trap-title').focus();
}

function playDeathReplay() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const event = state.lastDeath;
  const replay = byId('death-replay');
  const photo = byId('death-art');
  photo.src = game.traps[event.id].art;
  replay.hidden = false;
  BlackthornMotion.show(byId('death-motion'), photo, {...event, status: 'failed'});
  clearTimeout(deathReplayTimeout);
  deathReplayTimeout = setTimeout(() => {
    replay.hidden = true;
    if (!state.encounter) BlackthornMotion.stop();
  }, 1350);
}

trapDialog.addEventListener('cancel', event => event.preventDefault());

byId('hint').addEventListener('click', () => show('hint'));
byId('show-journal').addEventListener('click', () => {
  previousFocus = byId('show-journal');
  journalOpen = true;
  document.body.classList.add('detail-open');
  renderJournal();
  byId('journal-heading').focus();
});
byId('previous-entry').addEventListener('click', () => { journalIndex--; renderJournal(); });
byId('next-entry').addEventListener('click', () => { journalIndex++; renderJournal(); });
byId('back-to-scene').addEventListener('click', () => {
  document.body.classList.remove('detail-open');
  journalOpen = false;
  renderJournal();
  (previousFocus?.isConnected ? previousFocus : byId('location')).focus();
});
const restartDialog = byId('restart-dialog');
byId('restart').addEventListener('click', () => restartDialog.showModal());
restartDialog.addEventListener('close', () => {
  const mode = restartDialog.returnValue;
  restartDialog.returnValue = '';
  if (mode !== 'race' && mode !== 'explore') return;
  state = game.newRun(Math.random, state.cast, mode);
  saveRun();
  journalIndex = 0;
  show('intro', '', false);
  byId('location').focus();
});
byId('illustration').addEventListener('error', event => {
  const img = event.currentTarget;
  if (img.getAttribute('src') !== game.rooms[state.room].art) img.src = game.rooms[state.room].art;
});
saveRun();
render();
setInterval(renderClock, 250);
