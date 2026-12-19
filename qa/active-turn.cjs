const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const css=read('active-turn.css');
assert.match(css,/\.fg-table-seat\[aria-current="true"\]/);
assert.match(css,/\.table-seat\.active/);
assert.match(css,/\.castle-panel\.current-seat/);
assert.match(css,/\.extra-seat\[aria-current="true"\]/);
assert.match(css,/\.cp-seat\.cp-current/);
assert.match(css,/\.y-paper th\[aria-current="true"\]/);
assert.match(css,/outline:4px solid #fff33c !important/);
assert.match(css,/outline-width:3px !important/);
assert.match(css,/outline-offset:-4px/);
assert.match(css,/outline-offset:-3px/);
assert.doesNotMatch(css,/^\s*(?:width|height|padding|margin|position|display|grid|flex|transform|animation)\s*:/m);
assert.match(read('table-games.js'),/if\(i===gameState\.turnIndex\)seat\.setAttribute\('aria-current','true'\)/);
assert.match(read('unlock.js'),/board-left-layout\.css\?v=status-readable1"><link rel="stylesheet" href="active-turn\.css\?v=4"/);
assert.match(css,/\.hearts-seat\[aria-current="true"\]/);
assert.match(css,/\.special-seat\[aria-current="true"\]/);
assert.match(read('easy-play.js'),/\.hearts-seat, #castle-table \.special-seat/);
assert.match(read('easy-play.js'),/startsWith\('▸'\)/);
assert.match(read('unlock.js'),/easy-play\.js\?v=joker-fit1/);
assert.match(css,/\.hearts-seat:has\(> strong\[aria-current="true"\]\)/);
assert.match(css,/\.special-seat:has\(> strong\[aria-current="true"\]\)/);
console.log('High contrast turn highlight: board, tile/card, domino and dice seats; no box sizing changes');

const easy=read('easy-play.js'), layout=read('play-design.css');
assert.match(easy,/screen\.dataset\.pieceType !== 'canasta'/);
assert.match(easy,/row\.querySelectorAll\(':scope > \.deal-token'\)/);
assert.match(easy,/station\.append\(stock\)/);
assert.match(easy,/station\.append\(discard\)/);
assert.match(easy,/\['Blue','Gold'\]/);
assert.match(easy,/face\.setAttribute\('aria-label',label\)/);
assert.match(easy,/if\(meld\.complete\)create\(pile,'strong','canasta-complete','Canasta'\)/);
assert.match(easy,/rend(?:erCanastaMelds)\(\);/);
assert.match(layout,/\.canasta-meld-card \+ \.canasta-meld-card/);
assert.match(layout,/\.canasta-deck-station \{grid-column:1\/-1/);
console.log('Canasta: public team melds rendered as individual face-up cards');

const motion=read('table-motion.js');
assert.match(motion,/token\.dataset\.publicCard='true'/);
assert.match(motion,/token\.setAttribute\('aria-label',m\[0\]\)/);
assert.match(layout,/\.deal-token\[data-public-card="true"\]::before/);
assert.match(layout,/--meld-card-w:var\(--piece-width,2\.75rem\);width:var\(--meld-card-w\);height:var\(--piece-height,3\.8rem\);zoom:var\(--table-card-scale,1\)/);
assert.match(layout,/width:auto;height:auto;min-width:1\.7rem;zoom:1/);
console.log('Public card ranks share table card sizing on desktop; compact text on phones');

assert.match(easy,/card\.dataset\.jokerFace='true'/);
assert.match(layout,/\.castle-card\[data-joker-face="true"\]/);
assert.match(layout,/font-size:calc\(var\(--piece-width,2\.75rem\)\*\.24\)!important/);
console.log('Joker label fits without changing card dimensions');

assert.match(layout,/\.map-catan \.island-site > i/);
assert.match(layout,/width:clamp\(18px,3\.8vmin,38px\)/);
assert.match(layout,/\.island-road:not\(\.ed-empty-road\)/);
console.log('Catan occupied pieces and roads enlarged; empty targets unaffected');

assert.match(layout,/width:min\(calc\(\(100cqw - 44px\) \/ \.87\),calc\(\(100cqh - 44px\) \/ \.81\)\)!important/);
assert.match(layout,/\.fg-board-table:has\(\.map-catan\) \.fg-board-field/);
console.log('Catan desktop board uses actual hex extents and piece clearance');

assert.match(layout,/\[data-piece-type="checkers"\],\[data-piece-type="chess"\]\) \.strategy-artwork\.fg-cutout/);
assert.match(layout,/background-color:transparent!important;border:0!important;border-radius:0!important/);
console.log('Chess and Checkers artwork uses transparent piece backgrounds');

const strategy=read('strategy-games.js');
assert.match(strategy,/board\.dataset\.alignedArt=mode==='chess'&&!main\.dataset\.cartoonSet\?'atlas':'scene'/);
assert.match(strategy,/cell\.style\.setProperty\('--strategy-art-x'/);
assert.match(strategy,/cell\.style\.setProperty\('--strategy-art-y'/);
assert.match(layout,/background-size:100% 100%,900% 562\.5%!important/);
assert.match(layout,/background-origin:content-box/);
console.log('Chess and Checkers aligned translucent board tint');

const disc=read('disc-games.js');
assert.match(disc,/if\(!drop\)board\.dataset\.alignedArt=main\.dataset\.cartoonSet\?'scene':'atlas'/);
assert.match(disc,/alignCell\(board,b,at\)/);
assert.match(read('scrabble.js'),/--fg-grid-scene.*-road\.webp/);
assert.match(read('go.js'),/startsWith\('life-art\/'\).*--fg-grid-scene.*-road\.webp/);
assert.match(read('play-design.css'),/\.disc-board\[data-aligned-art="atlas"\] \.disc-cell/);
console.log('Reversi aligned atlas, Scrabble and Go continuous theme art');
