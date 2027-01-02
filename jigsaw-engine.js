/* Pure host-state operations shared by the browser and future room adapter. */
(function (root, make) {
  const engine = make();
  if (typeof module === 'object' && module.exports) module.exports = engine;
  else root.FGJigsawEngine = engine;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const COLUMNS = 10;
  const ROWS = 10;
  const COUNT = COLUMNS * ROWS;
  const LEGACY_COUNT = 250;
  const countFor = state => state.count ?? LEGACY_COUNT;

  function quarterTurn(x, y, rotation = 0) {
    switch (rotation) {
      case 1: return [-y, x];
      case 2: return [-x, -y];
      case 3: return [y, -x];
      default: return [x, y];
    }
  }

  function randomGenerator(seed) {
    let state = (seed >>> 0) || 0xd3a2646c;
    return function () {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    };
  }

  function point(a, b, tangent, normal) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    return [a[0] + dx * tangent - dy * normal, a[1] + dy * tangent + dx * normal];
  }

  function makeEdge(a, b, direction, offCenter, amplitude) {
    if (!direction) return [{line: b}];
    const bump = direction * amplitude;
    const x = t => t + offCenter;
    const at = (u, v) => point(a, b, x(u), v);
    return [
      {line: at(.29, 0)},
      {controls: [at(.38, 0), at(.40, -.19 * bump)], end: at(.395, .17 * bump)},
      {controls: [at(.39, .59 * bump), at(.27, .49 * bump)], end: at(.35, .87 * bump)},
      {controls: [at(.404, 1.14 * bump), at(.57, 1.17 * bump)], end: at(.633, .90 * bump)},
      {controls: [at(.72, .52 * bump), at(.611, .53 * bump)], end: at(.609, .16 * bump)},
      {controls: [at(.606, -.17 * bump), at(.63, 0)], end: at(.71, 0)},
      {line: b},
    ];
  }

  function reverseEdge(start, edge) {
    const result = [];
    let from = start;
    for (const part of edge) {
      result.push(part.line ? {line: from} : {controls: [...part.controls].reverse(), end: from});
      from = part.line || part.end;
    }
    return result.reverse();
  }

  function geometry(width, height, seed, count = COUNT) {
    if (count !== COUNT && count !== LEGACY_COUNT) throw new RangeError('Invalid puzzle size.');
    const columns = count === LEGACY_COUNT ? 25 : COLUMNS;
    const rows = ROWS;
    if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) ||
        width < 25 || height < 10 || width > 20000 || height > 20000) {
      throw new RangeError('Invalid image dimensions.');
    }
    const rand = randomGenerator(seed);
    const w = width / columns, h = height / rows, unit = Math.min(w, h);
    const node = (x, y) => [x * w, y * h];
    const horizontal = new Map(), vertical = new Map();
    const edge = (a, b, interior, length) => makeEdge(a, b,
      interior ? (rand() < .5 ? -1 : 1) : 0, (rand() - .5) * .12,
      (.21 + rand() * .11) * unit / length);
    for (let y = 0; y <= rows; y++) {
      for (let x = 0; x < columns; x++) {
        horizontal.set(y * columns + x, edge(node(x, y), node(x + 1, y), y > 0 && y < rows, w));
      }
    }
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x <= columns; x++) {
        vertical.set(y * (columns + 1) + x, edge(node(x, y), node(x, y + 1), x > 0 && x < columns, h));
      }
    }
    function build(id) {
      const x = id % columns, y = Math.floor(id / columns);
      const start = node(x, y);
      const edges = [
        horizontal.get(y * columns + x),
        vertical.get(y * (columns + 1) + x + 1),
        reverseEdge(node(x, y + 1), horizontal.get((y + 1) * columns + x)),
        reverseEdge(start, vertical.get(y * (columns + 1) + x)),
      ];
      const neighbors = [];
      if (x > 0) neighbors.push(id - 1);
      if (x + 1 < columns) neighbors.push(id + 1);
      if (y > 0) neighbors.push(id - columns);
      if (y + 1 < rows) neighbors.push(id + columns);
      return {id, x: start[0], y: start[1], start, edges, neighbors};
    }
    return {width,height,cellWidth:w,cellHeight:h,unit,pad:Math.ceil(unit * .42) + 2,
      pieces:Array.from({length:count},(_, id) => build(id))};
  }

  // Keep the drawn IDs as well as the queue, so catalog changes cannot return
  // a picture that was already played in the current cycle.
  function nextPhoto(ids, previous, seed) {
    const catalog = [...new Set(ids)];
    if (!catalog.length) throw new RangeError('No puzzle photos are available.');
    const allowed = new Set(catalog);
    let used = new Set((previous?.used || []).filter(id => allowed.has(id)));
    let pending = [...new Set((previous?.pending || []).filter(id => allowed.has(id) && !used.has(id)))];
    const known = new Set([...used,...pending]);
    for (const id of catalog) if (!known.has(id)) pending.push(id);
    if (!pending.length) {
      used = new Set();
      pending = catalog.slice();
    }
    const rand = randomGenerator(seed);
    // Draw from the remaining pool. At the cycle boundary, skip the
    // preceding photo without removing it from the new cycle.
    let choice = Math.floor(rand() * pending.length);
    if (pending.length > 1 && pending[choice] === previous?.last && used.size === 0) {
      choice = (choice + 1 + Math.floor(rand() * (pending.length-1))) % pending.length;
    }
    const [photo] = pending.splice(choice,1);
    used.add(photo);
    return {photo,cycle:{used:[...used],pending,last:photo}};
  }

  function create(photo, width, height, seed) {
    const g = geometry(width, height, seed);
    const rand = randomGenerator((seed ^ 0x9a3f2175) >>> 0);
    const scatterColumns = 12, scatterRows = 9;
    const slots = Array.from({length:scatterColumns * scatterRows},(_, id) => id);
    for (let i = slots.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [slots[i], slots[j]] = [slots[j], slots[i]];
    }
    const spacing = Math.ceil(Math.max(g.cellWidth, g.cellHeight) + 2 * g.pad + 14);
    const groups = slots.slice(0, COUNT).map((slot,id) => {
      const p = g.pieces[id];
      const rotation = Math.floor(rand() * 4);
      const [cx,cy] = quarterTurn(p.x + g.cellWidth / 2, p.y + g.cellHeight / 2, rotation);
      const x = (slot % scatterColumns + .5 + (rand() - .5) * .13) * spacing;
      const y = (Math.floor(slot / scatterColumns) + .5 + (rand() - .5) * .13) * spacing;
      return {id, rotation, dx:Math.round(x - cx), dy:Math.round(y - cy), pieces:[id], revision:0, z:id};
    });
    const extent = [scatterColumns * spacing, scatterRows * spacing];
    for (const group of groups) [group.dx, group.dy] = bounded(group,g,extent,group.dx,group.dy);
    return {photo,width,height,seed:seed >>> 0,count:COUNT,extent,
      sequence:COUNT,finished:false,groups};
  }

  function artworkBounds(group, scene, rotation = group.rotation || 0) {
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for (const id of group.pieces) {
      const {x,y}=scene.pieces[id];
      const [left,top]=quarterTurn(x,y,rotation);
      const [right,bottom]=quarterTurn(x+scene.cellWidth,y+scene.cellHeight,rotation);
      minX=Math.min(minX,left,right); minY=Math.min(minY,top,bottom);
      maxX=Math.max(maxX,left,right); maxY=Math.max(maxY,top,bottom);
    }
    return [minX,maxX,minY,maxY];
  }

  function legalRange(group, scene, extent) {
    const [minX,maxX,minY,maxY]=artworkBounds(group,scene);
    return [Math.ceil(scene.pad-minX),Math.floor(extent[0]-scene.pad-maxX),
      Math.ceil(scene.pad-minY),Math.floor(extent[1]-scene.pad-maxY)];
  }

  function bounded(group, scene, extent, dx, dy) {
    const [minX,maxX,minY,maxY]=legalRange(group,scene,extent);
    return [Math.min(maxX,Math.max(minX,Math.round(dx))),
      Math.min(maxY,Math.max(minY,Math.round(dy)))];
  }

  function canJoin(scene, current, target) {
    if (!target || target.id === current.id || (target.rotation || 0) !== (current.rotation || 0)) return false;
    const targetIds = new Set(target.pieces);
    return current.pieces.some(id => scene.pieces[id].neighbors.some(other => targetIds.has(other)));
  }

  function findFit(groups, scene, current, dx, dy) {
    const adjacent = new Set(current.pieces.flatMap(id => scene.pieces[id].neighbors));
    const threshold = scene.unit * .23;
    let nearest = null;
    let nearestDistance = Infinity;
    for (const group of groups) {
      if (group.id === current.id || (group.rotation || 0) !== (current.rotation || 0) ||
          !group.pieces.some(id => adjacent.has(id))) continue;
      const distance = Math.hypot(group.dx-dx,group.dy-dy);
      if (distance <= threshold && (distance < nearestDistance ||
          (distance === nearestDistance && group.id < nearest.id))) {
        nearest=group; nearestDistance=distance;
      }
    }
    return nearest;
  }

  function applyDrop(state, scene, action) {
    if (!action || state.finished || !Number.isSafeInteger(action.id) ||
        !Number.isSafeInteger(action.revision)) return {ok:false,state};
    const current = state.groups.find(group => group.id === action.id);
    if (!current || current.revision !== action.revision) return {ok:false,state};

    let dx,dy,rotation=current.rotation || 0;
    if (action.type === 'rotate' && countFor(state) === COUNT) {
      const [left,right,top,bottom] = artworkBounds(current,scene,0);
      const x = (left + right) / 2, y = (top + bottom) / 2;
      const [oldX,oldY] = quarterTurn(x,y,rotation);
      rotation = (rotation + 1) % 4;
      const [nextX,nextY] = quarterTurn(x,y,rotation);
      [dx,dy] = [current.dx + oldX - nextX,current.dy + oldY - nextY];
    } else if (action.type === 'drop' && Number.isFinite(action.dx) && Number.isFinite(action.dy)) {
      [dx,dy] = [action.dx,action.dy];
    } else return {ok:false,state};
    const rotated = {...current,rotation};
    [dx,dy] = bounded(rotated,scene,state.extent,dx,dy);
    const nearest = findFit(state.groups,scene,rotated,dx,dy);

    const sequence = state.sequence + 1;
    let next = {...rotated,dx,dy,z:sequence,revision:sequence};
    const retired = new Set([current.id]);
    if (nearest) {
      retired.add(nearest.id);
      next={id:nearest.id,rotation,dx:nearest.dx,dy:nearest.dy,z:sequence,revision:sequence,
        pieces:[...nearest.pieces,...current.pieces].sort((a,b)=>a-b)};
      // Any further groups must already be at this exact aligned translation.
      let changed = true;
      while (changed) {
        changed=false;
        const around = new Set(next.pieces.flatMap(id => scene.pieces[id].neighbors));
        for (const candidate of state.groups) {
          if (retired.has(candidate.id) || (candidate.rotation || 0)!==rotation ||
              candidate.dx!==next.dx || candidate.dy!==next.dy ||
              !candidate.pieces.some(id=>around.has(id))) continue;
          retired.add(candidate.id);
          next.pieces.push(...candidate.pieces);
          changed=true;
        }
      }
      next.pieces.sort((a,b)=>a-b);
    }
    const groups = state.groups.filter(group => !retired.has(group.id));
    groups.push(next);
    return {ok:true,joined:retired.size-1,state:{...state,sequence,groups,finished:next.pieces.length===countFor(state)}};
  }

  return {COUNT,geometry,create,applyDrop,findFit,bounded,nextPhoto,quarterTurn,canJoin,countFor};
});
