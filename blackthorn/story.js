const Blackthorn = (() => {
  const rooms = {
    nave: {
      title: 'Flooded nave', art: 'art/nave.webp',
      alt: 'Flooded stone chapel with candles burning on its pews',
      prose: 'The first thing through the chapel door is a pew. Six candles burn in its brass rail. From somewhere beneath the water a bell tolls, and the sexton outside takes off his hat.',
      spots: {candles: ['Candle rail', 14, 73]},
    },
    vestry: {
      title: 'Vestry', art: 'art/vestry.jpg',
      alt: 'An open parish register on an oak desk in the stone vestry',
      prose: 'Someone carried the parish register above the flood line. The outer edge has swollen. A dry thumbprint marks the last page the sexton turned.',
      spots: {register: ['Parish register', 59, 61]},
    },
    choir: {
      title: 'Drowned choir', art: 'art/choir.webp',
      alt: 'A kneeling knight with a rope running from his gauntlet to an iron wall fitting',
      prose: 'Each time the bell pulls, the knight’s wrist jerks toward the wall. From inside the visor comes a boy’s voice. “Could you hold my hand still?”',
      spots: {catch: ['Wall catch', 93, 27], wrist: ['Knight’s gauntlet', 49, 68]},
    },
    stair: {
      title: 'Blind choir stair', art: 'art/stair.jpg',
      alt: 'A stone stair ending at a bricked arch, with a note resting on a shelf',
      prose: 'The choir stair ends at a bricked arch. On the ledge, a stone holds down a scrap of paper. Someone has folded and unfolded it until the crease feels like cloth.',
      spots: {warning: ['Folded note', 64, 61]},
    },
    belfry: {
      title: 'Belfry well', art: 'art/belfry.webp',
      alt: 'A boy shelters under an overturned bronze bell beside a lit lantern',
      prose: 'The boy holds the rim of the overturned bell. With each stroke he opens his mouth and a villager’s voice comes out. A strip of thick choir felt lies folded on the stone beside him.',
      spots: {underbell: ['Under the bell', 77, 58]},
    },
    ossuary: {
      title: 'Ossuary alcove', art: 'art/ossuary.jpg',
      alt: 'A blind stone alcove with an old rolled order resting on a low chest',
      prose: 'The short passage ends at a stone chest. Someone pushed a rolled order under the shelter of its lid before the water rose.',
      spots: {decree: ['Sealed parish order', 65, 61]},
    },
    gate: {
      title: 'Village gate', art: 'art/gate.jpg',
      alt: 'The sexton waits at an iron gate above the village at twilight',
      prose: 'Six windows glow across the valley. The sexton waits at the gate with a box of matches in one hand. The boy holds your lantern with both of his.',
      spots: {sexton: ['Sexton', 34, 53]},
    },
  };
  const houseMarks = [
    ['○', 'Ring'], ['×', 'Cross'], ['≈', 'Wave'], ['△', 'Peak'],
    ['∥', 'Twin lines'], ['□', 'Square'], ['⋔', 'Forked reed'],
  ];
  const householdNames = ['Alder', 'Reed', 'Whitethorn'];
  const witnesses = {
    nave: [
      {name: 'Mara, the candle keeper', place: 'At the chapel door', account: 'Mara counts the flames every night because her mother lives in one of the houses they stand for. She says the last socket was scraped clean by hand. The flood could not have done that.'},
      {name: 'Iven, the ferryman', place: 'At the chapel door', account: 'Iven ferried the families out and wants someone to remember who was left. He set out seven tallow bundles that night. The sexton returned the last one unopened.'},
      {name: 'Ansel, the mason', place: 'At the chapel door', account: 'Ansel reset the rail after the flood and fears the village will blame him for the missing flame. He points out scratches inside the last socket, left by someone prying out its nameplate.'},
    ],
    vestry: [
      {name: 'Nell, the parish scribe', place: 'Beside the register', account: 'Nell wants the record corrected. A former steward made her cross out the household, then ordered her to scrape away its mark. She left the mark legible and has been waiting for someone to ask why.'},
      {name: 'Oren, the retired steward', place: 'Beside the register', account: 'Oren wants to know whether the boy survived. He signed the order striking out the household when it stopped paying for the bell. He says now that a debt should never have erased a name.'},
      {name: 'Sabine, the laundress', place: 'Beside the register', account: 'Sabine wants to deliver a dry shirt she made for the boy. She remembers him sewing the same little house mark into his sleeve after someone crossed his family out of the parish book.'},
    ],
    choir: [
      {name: 'Bess, the bell founder', place: 'On the choir stair', account: 'Bess cast the replacement counterweight and stayed to see whether it would hold. She says the wall catch can transfer the bell’s pull to the iron weight, giving the boy room to move.'},
      {name: 'Tomas, the watchman', place: 'On the choir stair', account: 'Tomas owes the boy his life for showing him the stairs during the flood. He saw the wrist rope ease when a falling beam briefly took its weight. The iron counterweight can do the same job.'},
      {name: 'Ada, the rope maker', place: 'On the choir stair', account: 'Ada will not leave until her rope is off the boy’s wrist. Soaked hemp draws tight under load. She says to move the load to the counterweight before trying to cut the wrist loop.'},
    ],
    stair: [
      {name: 'Els, the miller’s daughter', place: 'At the bricked arch', account: 'Els wants people to stop blaming the boy for the first toll. She heard him ring the flood warning so her family could climb to the roof. By dawn he was the one who needed help.'},
      {name: 'Jerro, the carter', place: 'At the bricked arch', account: 'Jerro came back to repay a debt. He slept through the rising water and woke to the boy ringing the flood warning. He left that night without going back for the boy.'},
      {name: 'Linnet, the midwife', place: 'At the bricked arch', account: 'Linnet wants the sexton to hear what she heard: three quick tolls, the signal for floodwater. The boy was trying to wake the village before the river took the road.'},
    ],
    ossuary: [
      {name: 'Agnes, the steward’s clerk', place: 'By the stone chest', account: 'Agnes hid the order. The steward removed a light from any house that could not pay the levy. She wants the order read aloud because the village was told the river took the name.'},
      {name: 'Perrin, the lamplighter', place: 'By the stone chest', account: 'Perrin took down the seventh plate himself at the steward’s order. He stayed to tell someone that it was an unpaid levy, because the boy deserves better than another rumor.'},
      {name: 'Tess, the cooper', place: 'By the stone chest', account: 'Tess saved the order as proof. Her own house nearly lost a candle that winter. When the reeds failed, the steward demanded the full levy before he would keep the seventh name lit.'},
    ],
  };
  const notes = {
    candles: 'Seven sockets, six flames. The empty socket has a rectangular scar where a nameplate was pried out.',
    register: 'The seventh entry, Reed, was struck out. A forked reed is drawn beside the name.',
    rubbing: 'The stamp on the boy’s wrist strap is a forked reed, matching the struck-out household.',
    slack: 'The counterweight takes the load. The wrist loop hangs loose.',
    freed: 'The boy is free. Wet footprints lead down into the belfry well.',
    felt: 'Dense wool choir felt can soften a blow against bronze.',
    silenced: 'Wool cushions the clapper. The bell has fallen silent.',
    linked: 'The candle rail, parish register and wrist strap all point to the missing Reed household.',
    remembered: 'The sexton restored the Reed name and lit its window.',
    warning: 'The boy rang the flood warning to wake the village. He stayed at the rope after the road went under.',
    decree: 'The steward ordered the Reed name and candle removed over an unpaid parish levy.',
  };
  const roomOrder = Object.keys(rooms);
  const routes = {
    nave: ['vestry', 'choir'], vestry: ['nave'], choir: ['nave', 'stair', 'belfry'],
    stair: ['choir'], belfry: ['choir', 'ossuary', 'gate'], ossuary: ['belfry'], gate: ['belfry'],
  };
  const journalOrder = ['candles', 'register', 'rubbing', 'slack', 'freed', 'warning', 'decree', 'felt', 'silenced', 'linked', 'remembered'];
  const truth = [
    ['The missing light', state => state.flags.candles && state.flags.register],
    ['The boy’s household', state => state.flags.register && state.flags.rubbing],
    ['The rope’s purpose', state => state.flags.slack || state.flags.freed || state.heard.includes('choir')],
    ['The first toll', state => state.flags.warning || state.heard.includes('stair')],
    ['The steward’s order', state => state.flags.decree || state.heard.includes('ossuary')],
  ];

  function newRun(roll = Math.random, previous = null, mode = 'explore', now = Date.now()) {
    const cast = {};
    for (const [room, people] of Object.entries(witnesses)) {
      const choices = people.map((_, index) => index).filter(index => index !== previous?.[room]);
      cast[room] = choices[Math.floor(roll() * choices.length)];
    }
    return {version: 2, room: 'nave', cast, heard: [], flags: {}, catch: 'bell',
      mode, started: mode === 'race' ? now : null, finished: null};
  }

  function restore(value) {
    if (value?.version !== 2 || !rooms[value.room] || !['explore', 'race'].includes(value.mode) ||
      (value.mode === 'race' && !Number.isFinite(value.started)) ||
      !value.flags || !Array.isArray(value.heard) || !['bell', 'grate', 'weight'].includes(value.catch) ||
      !Object.keys(witnesses).every(room => witnesses[room][value.cast?.[room]])) return newRun();
    return value;
  }

  function witness(state, room = state.room) {
    return witnesses[room]?.[state.cast[room]];
  }

  function hasEvidence(state) {
    return ['candles', 'register', 'rubbing'].every(key => state.flags[key]);
  }

  function available(state, room) {
    if (!routes[state.room].includes(room)) return false;
    if (state.room === 'choir' && room === 'belfry') return !!state.flags.freed;
    if (room === 'gate') return !!state.flags.silenced;
    return true;
  }

  function transition(state, action) {
    const {type, target, now = Date.now()} = action;
    const room = state.room;
    const flag = key => ({...state, flags: {...state.flags, [key]: true}});
    if (type === 'travel' && available(state, target)) {
      return {...state, room: target};
    }
    if (type === 'listen' && witness(state) && !state.heard.includes(room)) {
      return {...state, heard: [...state.heard, room]};
    }
    if (type === 'inspect' && (Object.hasOwn(rooms[room].spots, target) || (room === 'belfry' && target === 'felt'))) {
      if (['candles', 'register', 'felt', 'warning', 'decree'].includes(target)) return flag(target);
      if (target === 'wrist') return flag('rubbing');
    }
    if (room === 'choir' && type === 'set-catch' && !state.flags.freed && ['bell', 'grate', 'weight'].includes(target)) {
      const next = target === 'weight' ? flag('slack') : {...state, flags: {...state.flags, slack: false}};
      return {...next, catch: target};
    }
    if (room === 'choir' && type === 'cut' && state.catch === 'weight' && !state.flags.freed) return flag('freed');
    if (room === 'belfry' && type === 'muffle' && state.flags.felt && !state.flags.silenced) return {...flag('silenced'), finished: now};
    if (room === 'gate' && type === 'name' && target === 'Reed' && hasEvidence(state)) return flag('linked');
    if (room === 'gate' && type === 'remember' && state.flags.linked) return flag('remembered');
    return state;
  }

  function hint(state) {
    const f = state.flags;
    if (state.room === 'nave' && !f.candles) return 'Inspect the rail where the candles are sitting. Count the brass fittings as well as the flames.';
    if (state.room === 'vestry' && !f.register) return 'Look closely at the line someone tried to scratch out of the parish register.';
    if (state.room === 'stair' && !f.warning) return 'Someone left a folded note on the stair. Read it before going back to the choir.';
    if (state.room === 'ossuary' && !f.decree) return 'Open the parish order resting on the stone chest.';
    if (!f.freed && state.room === 'choir') return state.catch === 'weight'
      ? 'The rope is slack. Use the loose wrist loop to free the knight.'
      : 'Inspect the wall catch. One setting lets the iron weight carry the bell’s pull.';
    if (state.room === 'belfry' && !f.silenced) return f.felt
      ? 'The cloth can soften the impact. Apply it inside the bell.'
      : 'Look beside the boy for cloth thick enough to cushion the clapper.';
    if (state.room === 'gate' || f.silenced) {
      if (f.remembered) return 'The seventh window is lit.';
      if (f.linked) return 'Ask the sexton to restore the name to the register.';
      if (hasEvidence(state)) return 'Compare the wrist stamp with the crossed-out entry, then tell the sexton which household is missing.';
      return 'The seventh socket, the parish register and the knight’s wrist strap may tell the sexton what the village forgot.';
    }
    return f.freed ? 'Follow the boy down to the belfry well.' : 'Continue to the drowned choir. The knight is caught on the bell rope.';
  }

  return {rooms, roomOrder, houseMarks, householdNames, notes, journalOrder, truth, newRun, restore, witness, hasEvidence, available, transition, hint};
})();

if (typeof module !== 'undefined') module.exports = Blackthorn;
