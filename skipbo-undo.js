(() => {
  const undoByHand = new WeakMap();
  const play = applySkipboAction;
  const move = applyMoveAction;
  const view = skipboView;
  const render = renderSkipbo;

  function actingSeat(pid, action) {
    const game = gameState?.skipbo;
    if (!isHost || gameState.mode !== 'skipbo' || gameState.status !== 'playing' ||
        gameState.tableWait || !game || game.id !== action?.round || game.turn !== action?.turn) return -1;
    const seat = game.actor;
    const player = gameState.players[seat];
    return player?.id === pid && player.connected && !player.isBot ? seat : -1;
  }

  function canUndo(game, entry) {
    return gameState?.status === 'playing' && !gameState.tableWait &&
      entry?.seat === game.actor && entry.turn === game.turn;
  }

  applySkipboAction = function(pid, action) {
    const seat = actingSeat(pid, action);
    const game = gameState?.skipbo;
    if (seat < 0 || action.type !== 'build' || !Number.isInteger(action.pile) ||
        !game.builds[action.pile]) return play.apply(this, arguments);

    const previous = undoByHand.get(game);
    const player = gameState.players[seat];
    const entry = {
      seat, turn: game.turn + 1, pile: action.pile,
      rack: player.rack.slice(), stock: game.stocks[seat].slice(),
      discards: game.discards[seat].map(pile => pile.slice()),
      build: game.builds[action.pile].slice(), draw: game.draw.slice(),
      lastPlay: game.lastPlay, message: game.message
    };
    // Publish availability in the original move's render and room update.
    undoByHand.set(game, entry);
    try {
      return play.apply(this, arguments);
    } finally {
      if (game.turn !== entry.turn && previous) undoByHand.set(game, previous);
      else if (!canUndo(game, entry)) undoByHand.delete(game);
    }
  };

  applyMoveAction = function(pid, action) {
    if (action?.type !== 'skipboUndoPlay') return move.apply(this, arguments);
    const seat = actingSeat(pid, action);
    const game = gameState?.skipbo;
    const entry = game && undoByHand.get(game);
    if (seat < 0 || !canUndo(game, entry)) return;

    undoByHand.delete(game);
    gameState.players[seat].rack = entry.rack;
    game.stocks[seat] = entry.stock;
    game.discards[seat] = entry.discards;
    game.builds[entry.pile] = entry.build;
    game.draw = entry.draw;
    game.lastPlay = entry.lastPlay;
    game.message = entry.message;
    // Old moves and duplicate undo packets must no longer match this token.
    game.turn++;
    broadcastState();
  };

  skipboView = function() {
    const shown = view.apply(this, arguments);
    const game = gameState.skipbo;
    shown.undoPlay = canUndo(game, undoByHand.get(game));
    return shown;
  };

  renderSkipbo = function() {
    const result = render.apply(this, arguments);
    if (gameState?.mode === 'skipbo') queueMicrotask(renderUndo);
    return result;
  };

  function renderUndo() {
    const game = gameState?.skipbo;
    if (gameState?.mode !== 'skipbo' || gameState.status !== 'playing' || !game ||
        gameState.tableWait || isHostDisconnected) return;
    const dock = $('card-hand-dock');
    const sorts = dock?.querySelector('.fg-hand-sorts');
    const controls = sorts || (!dock?.querySelector('.skipbo-card') && dock?.querySelector('.castle-panel'));
    if (!controls || controls.querySelector('.skipbo-undo-play')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'castle-action skipbo-undo-play';
    button.textContent = 'Undo play';
    button.title = 'Take back your last build play this turn';
    const active = gameState.players[game.actor]?.id === myPlayerId;
    button.disabled = !active || !(isHost ? canUndo(game, undoByHand.get(game)) : game.undoPlay === true);
    // The existing compact dock uses CSS zoom. Keep a full-size touch target.
    const zoom = controls.currentCSSZoom || 1;
    button.style.minHeight = (45 / zoom) + 'px';
    button.style.minWidth = (45 / zoom) + 'px';
    button.addEventListener('click', () => {
      sendAction({type: 'skipboUndoPlay', round: game.id, turn: game.turn});
    });
    controls.append(button);
    if (sorts) {
      sorts.style.display = 'flex';
      sorts.style.flexWrap = 'wrap';
      button.style.flex = matchMedia('(max-width: 950px)').matches ? '1 1 0' : '0 0 auto';
    }
  }

  const dock = $('card-hand-dock');
  if (dock) new MutationObserver(renderUndo).observe(dock, {childList: true, subtree: true});
})();
