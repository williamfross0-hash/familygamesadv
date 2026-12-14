// Family table editions. The host owns the deck, clues and move resolution.
(() => {
  const A = atelier,
    range = (n) => Array.from({ length: n }, (_, i) => i),
    rand = (n) => Math.floor(Math.random() * n);
  const seats = () => gameState.players.length,
    next = (s) => tableNext(s);
  const score = (g, s) =>
    A.finish(
      g,
      range(seats()).map((i) => Number(i === s)),
      gameState.players[s].name + " wins",
    );
  const add = (out, label, fn, weight = 1) =>
    A.add(out, label, fn, weight + Math.random() * 0.09);
  const names = [
    "Walnut Gallery",
    "Pharaoh’s Treasury",
    "Venetian Glass",
    "Nordic Silver",
    "Kyoto Lacquer",
    "Lunar Observatory",
    "Coral Lagoon",
    "Alpine Lodge",
    "Marble Palace",
    "Emerald Canopy",
  ];
  const games = {};
  const people = ["Scarlet", "Mustard", "White", "Green", "Peacock", "Plum"],
    objects = ["Candlestick", "Dagger", "Pipe", "Revolver", "Rope", "Wrench"],
    rooms = [
      "Kitchen",
      "Ballroom",
      "Conservatory",
      "Dining room",
      "Hall",
      "Billiard room",
      "Library",
      "Lounge",
      "Study",
    ];
  const types = [people, objects, rooms];
  games.clue = {
    name: "Clue",
    min: 3,
    max: 6,
    help: [
      "Solve the hidden suspect, object and room. Each detective receives private evidence cards.",
      "Move to an adjoining room on the three-by-three mansion plan or take a corner passage. Suggest a suspect and object in that room. The first opponent with matching evidence privately shows one card.",
      "Accuse from any room. A wrong accusation eliminates your turns. Your cards still answer suggestions.",
    ],
    start(g) {
      g.solution = types.map((list) => list[rand(list.length)]);
      g.hands = range(seats()).map(() => []);
      g.notes = g.hands.map(() => []);
      A.mix(types.flat().filter((c) => !g.solution.includes(c))).forEach(
        (c, i) => g.hands[i % seats()].push(c),
      );
      g.public = { pos: range(seats()).map((i) => i), out: [], guess: [] };
      g.phase = "Explore";
    },
    privateView: (g, s) => ({ evidence: g.hands[s], notes: g.notes[s] }),
    moves(g, s, r, out) {
      const t = g.public,
        pass = () => {
          let i = s;
          do {
            i = (i + 1) % seats();
          } while (t.out.includes(i));
          g.phase = "Explore";
          gameState.turnIndex = i;
        };
      if (g.phase === "Explore") {
        const at = t.pos[s];
        rooms.forEach((room, i) => {
          if (
            Math.abs((i % 3) - (at % 3)) +
              Math.abs(((i / 3) | 0) - ((at / 3) | 0)) <=
              1 ||
            ([0, 2, 6, 8].includes(at) && i === 8 - at)
          )
            add(
              out,
              room,
              () => {
                t.pos[s] = i;
                t.guess = [];
                g.phase = "Suggest suspect";
              },
              g.notes[s].includes(room) || g.hands[s].includes(room) ? 1 : 4,
            );
        });
        add(
          out,
          "Make accusation",
          () => {
            t.guess = [];
            g.phase = "Accuse suspect";
          },
          types.every(
            (a) =>
              a.filter(
                (c) => !g.hands[s].includes(c) && !g.notes[s].includes(c),
              ).length === 1,
          )
            ? 100
            : -8,
        );
        return;
      }
      const accuse = g.phase.startsWith("Accuse"),
        k = t.guess.length;
      types[k].forEach((c) =>
        add(
          out,
          c,
          () => {
            t.guess.push(c);
            if (!accuse && k === 1) t.guess.push(rooms[t.pos[s]]);
            if (t.guess.length < 3) {
              g.phase =
                (accuse ? "Accuse " : "Suggest ") +
                ["suspect", "object", "room"][k + 1];
              return;
            }
            if (accuse) {
              if (t.guess.every((v, i) => v === g.solution[i]))
                return score(g, s);
              t.out.push(s);
              if (t.out.length === seats() - 1)
                return score(
                  g,
                  range(seats()).find((i) => !t.out.includes(i)),
                );
            } else {
              let card;
              for (let j = 1; j < seats() && !card; j++)
                card = A.mix(
                  g.hands[(s + j) % seats()].filter((x) => t.guess.includes(x)),
                )[0];
              if (card && !g.notes[s].includes(card)) g.notes[s].push(card);
              if (!card && t.guess.every((x) => !g.hands[s].includes(x))) {
                g.notes[s].push(
                  ...types
                    .flat()
                    .filter(
                      (x) => !t.guess.includes(x) && !g.notes[s].includes(x),
                    ),
                );
              }
              g.note =
                gameState.players[s].name +
                " suggested " +
                t.guess.join(" · ") +
                (card ? " · evidence shown" : " · no evidence shown");
            }
            pass();
          },
          g.hands[s].includes(c) || g.notes[s].includes(c) ? 0 : 8,
        ),
      );
    },
    display: (t) =>
      rooms.map(
        (v, i) =>
          v +
          " " +
          t.pos.map((p, j) => (p === i ? "●" + (j + 1) : "")).join(""),
      ),
    cols: 3,
  };
  const hues = ["Azure", "Amber", "Ruby", "Jet", "Ivory"];
  function factories(t) {
    const count = seats() * 2 + 1;
    t.factories = range(count).map(() =>
      range(4)
        .map(() => {
          if (!t.bag.length) t.bag = A.mix(t.discard.splice(0));
          return t.bag.pop();
        })
        .filter((x) => x !== undefined),
    );
    t.factories.push([]);
    t.first = null;
  }
  games.azul = {
    name: "Azul",
    min: 2,
    max: 4,
    help: [
      "Draft all tiles of one color from a factory or the center. Factory leftovers move to the center.",
      "Fill one matching pattern line of capacity one through five. Excess tiles fall to the floor. The first center drafter takes the next opening turn.",
      "Completed lines place one tile on the wall. Score connected tiles horizontally and vertically. A full wall row ends play after scoring, with bonuses for rows, columns and complete colors.",
    ],
    start(g) {
      const t = (g.public = {
        bag: A.mix(range(100).map((i) => i % 5)),
        discard: [],
        totals: fgZeros(),
        boards: range(seats()).map(() => ({
          lines: range(5).map(() => []),
          wall: Array(25).fill(false),
          floor: 0,
        })),
      });
      factories(t);
      g.phase = "Draft tiles";
    },
    moves(g, s, r, out) {
      const t = g.public,
        b = t.boards[s];
      t.factories.forEach((f, i) =>
        [...new Set(f)].forEach((c) => {
          const n = f.filter((v) => v === c).length,
            last = i === t.factories.length - 1;
          for (let row = -1; row < 5; row++) {
            const col = (c + row) % 5,
              line = b.lines[row];
            if (
              row >= 0 &&
              (b.wall[row * 5 + col] ||
                line.length === row + 1 ||
                line.some((v) => v !== c))
            )
              continue;
            add(
              out,
              (last ? "Center" : "Factory " + (i + 1)) +
                " · " +
                hues[c] +
                " ×" +
                n +
                " → " +
                (row < 0 ? "floor" : "line " + (row + 1)),
              () => {
                if (last && t.first === null) {
                  t.first = s;
                  b.floor++;
                }
                const rest = f.filter((v) => v !== c);
                t.factories[i] = last ? rest : [];
                if (!last) t.factories.at(-1).push(...rest);
                const used = row < 0 ? 0 : Math.min(n, row + 1 - line.length);
                if (used) line.push(...Array(used).fill(c));
                b.floor += n - used;
                t.discard.push(...Array(n - used).fill(c));
                if (t.factories.some((f) => f.length)) return next(s);
                t.boards.forEach((p, j) => {
                  p.lines.forEach((l, y) => {
                    if (l.length !== y + 1) return;
                    let x = (l[0] + y) % 5;
                    p.wall[y * 5 + x] = true;
                    let h = 1,
                      v = 1;
                    for (let d of [-1, 1]) {
                      for (
                        let a = x + d;
                        a >= 0 && a < 5 && p.wall[y * 5 + a];
                        a += d
                      )
                        h++;
                      for (
                        let a = y + d;
                        a >= 0 && a < 5 && p.wall[a * 5 + x];
                        a += d
                      )
                        v++;
                    }
                    t.totals[j] += h === 1 ? v : v === 1 ? h : h + v;
                    l.pop();
                    t.discard.push(...l.splice(0));
                  });
                  t.totals[j] = Math.max(
                    0,
                    t.totals[j] -
                      [0, 1, 2, 4, 6, 8, 11, 14][Math.min(7, p.floor)],
                  );
                  p.floor = 0;
                });
                if (
                  t.boards.some((p) =>
                    range(5).some((y) =>
                      p.wall.slice(y * 5, y * 5 + 5).every(Boolean),
                    ),
                  )
                ) {
                  t.boards.forEach((p, j) =>
                    range(5).forEach((i) => {
                      if (range(5).every((y) => p.wall[i * 5 + y]))
                        t.totals[j] += 2;
                      if (range(5).every((y) => p.wall[y * 5 + i]))
                        t.totals[j] += 7;
                      if (range(5).every((y) => p.wall[y * 5 + ((i + y) % 5)]))
                        t.totals[j] += 10;
                    }),
                  );
                  return A.finish(g, t.totals, "Completed mosaic");
                }
                gameState.turnIndex = t.first ?? 0;
                factories(t);
              },
              row < 0
                ? -20
                : 4 * Math.min(n, row + 1 - line.length) -
                    Math.max(0, n - row - 1 + line.length),
            );
          }
        }),
      );
    },
    display: (t) =>
      t.factories.map(
        (f, i) =>
          (i === t.factories.length - 1 ? "Center" : "Factory " + (i + 1)) +
          " · " +
          f.map((c) => hues[c]).join(" "),
      ),
    cols: 3,
  };
  const dirs = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ],
    rotate = (m) => ((m << 1) & 15) | (m >> 3);
  function maze() {
    let spare = [3, 5, 7][rand(3)],
      tiles = range(49).map((_, i) => {
        let x = i % 7,
          y = (i / 7) | 0;
        if (!(x % 2 || y % 2))
          return (
            (x < 6 ? 2 : 0) |
            (x > 0 ? 8 : 0) |
            (y < 6 ? 4 : 0) |
            (y > 0 ? 1 : 0)
          );
        let m = [3, 5, 7][rand(3)];
        for (let j = rand(4); j; j--) m = rotate(m);
        return m;
      });
    return {
      tiles,
      spare,
      pos: [0, 6, 48, 42].slice(0, seats()),
      items: A.mix(
        range(49).filter((i) => (i % 7) % 2 || Math.floor(i / 7) % 2),
      ).slice(0, 3 * seats()),
      found: fgZeros(),
      last: "",
    };
  }
  function reachable(t, start) {
    let q = [start];
    for (let i = 0; i < q.length; i++) {
      const a = q[i],
        x = a % 7,
        y = (a / 7) | 0;
      dirs.forEach(([dx, dy], d) => {
        let X = x + dx,
          Y = y + dy,
          b = 7 * Y + X;
        if (
          X >= 0 &&
          X < 7 &&
          Y >= 0 &&
          Y < 7 &&
          t.tiles[a] & (1 << d) &&
          t.tiles[b] & (1 << (d + 2) % 4) &&
          !q.includes(b)
        )
          q.push(b);
      });
    }
    return q;
  }
  const target = (t, s) =>
    t.found[s] === 3 ? [0, 6, 48, 42][s] : t.items[s * 3 + t.found[s]];
  games.labyrinth = {
    name: "Labyrinth",
    min: 2,
    max: 4,
    help: [
      "Collect your three treasures in order and return to your starting corner. A star marks the active target.",
      "Insert the spare corridor along a movable row or column. Pick its orientation. The immediately preceding push cannot be reversed.",
      "Move through connected corridors to any reachable square. A pawn on an ejected tile wraps to the opposite end. An ejected treasure stays on the spare tile.",
    ],
    start(g) {
      g.public = maze();
      g.phase = "Shift corridors";
    },
    moves(g, s, r, out) {
      const t = g.public;
      if (g.phase === "Explore maze") {
        for (const i of reachable(t, t.pos[s]))
          add(
            out,
            "Move to " + (i + 1),
            () => {
              t.pos[s] = i;
              if (i === target(t, s)) {
                if (t.found[s] === 3) return score(g, s);
                t.found[s]++;
              }
              g.phase = "Shift corridors";
              next(s);
            },
            i === target(t, s) ? 100 : 1,
          );
        return;
      }
      for (const lane of [1, 3, 5])
        for (let d = 0; d < 4; d++) {
          if (t.last === lane + ":" + ((d + 2) % 4)) continue;
          let path = range(7).map((i) => (d % 2 ? lane * 7 + i : i * 7 + lane));
          if (d < 2) path.reverse();
          let m = t.spare;
          const seen = new Set();
          for (let rot = 0; rot < 4; rot++, m = rotate(m)) {
            if (seen.has(m)) continue;
            seen.add(m);
            const tile = m;
            const shift = (v, pawn) => {
              let j = path.indexOf(v);
              return v === -1
                ? path[0]
                : j < 0
                  ? v
                  : j === 6
                    ? pawn
                      ? path[0]
                      : -1
                    : path[j + 1];
            };
            let tiles = t.tiles.slice();
            path.forEach(
              (a, j) => (tiles[a] = j ? t.tiles[path[j - 1]] : tile),
            );
            let pos = t.pos.map((v) => shift(v, true)),
              items = t.items.map((v) => shift(v, false));
            const view = { ...t, tiles, pos, items };
            add(
              out,
              ["Bottom", "Right", "Top", "Left"][d] +
                " " +
                (lane + 1) +
                " · " +
                glyph[tile],
              () => {
                t.spare = t.tiles[path[6]];
                Object.assign(t, { tiles, pos, items, last: lane + ":" + d });
                g.phase = "Explore maze";
              },
              reachable(view, pos[s]).includes(target(view, s)) ? 50 : 2,
            );
          }
        }
    },
    display: (t, s) =>
      t.tiles.map(
        (m, i) =>
          glyph[m] +
          " " +
          (i + 1) +
          (target(t, s) === i ? " ★" : "") +
          t.pos.map((p, j) => (p === i ? " ●" + (j + 1) : "")).join(""),
      ),
    cols: 7,
  };
  const glyph = [
    "·",
    "╵",
    "╶",
    "└",
    "╷",
    "│",
    "┌",
    "├",
    "╴",
    "┘",
    "─",
    "┴",
    "┐",
    "┤",
    "┬",
    "┼",
  ];
  const track = (s, p) => (s * 15 + p) % 60;
  function landing(t, s, k, p) {
    if (
      p < 0 ||
      p > 64 ||
      t.pawns[s].some((v, i) => i !== k && v === p && p !== 64)
    )
      return null;
    let a = t.pawns.map((r) => r.slice()),
      swept = [];
    if (p < 59) {
      let spot = track(s, p);
      swept = [spot];
      if (((spot / 15) | 0) !== s && [1, 9].includes(spot % 15)) {
        let n = spot % 15 === 1 ? 3 : 4;
        for (let j = 1; j <= n; j++) swept.push((spot + j) % 60);
        p += n;
      }
      a.forEach((row, j) =>
        row.forEach((v, i) => {
          if (
            v >= 0 &&
            v < 59 &&
            !(s === j && i === k) &&
            swept.includes(track(j, v))
          )
            row[i] = -1;
        }),
      );
    }
    a[s][k] = p;
    return a;
  }
  games.sorry = {
    name: "Sorry!",
    min: 2,
    max: 4,
    help: [
      "Race four pawns from Start to Home. Draw cards on your turn. One or two can launch a pawn. Two gives another draw.",
      "Move forward by the card value. Four moves backward, ten can back up one, seven can be split, and eleven can swap places. Sorry! replaces an opposing pawn with one from Start.",
      "This Family track uses five private approach spaces and requires an exact landing at Home. Landing on another color’s slide sweeps pawns back to Start.",
    ],
    start(g) {
      g.public = {
        pawns: range(seats()).map(() => Array(4).fill(-1)),
        card: 0,
      };
      g.phase = "Draw a card";
      g.deck = [];
    },
    moves(g, s, r, out) {
      const t = g.public;
      if (g.phase === "Draw a card") {
        add(out, "Draw card", () => {
          if (!g.deck.length)
            g.deck = A.mix([
              1,
              ...range(4).flatMap(() => [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13]),
            ]);
          t.card = g.deck.pop();
          g.phase = t.card === 13 ? "Sorry!" : "Card " + t.card;
        });
        return;
      }
      const finish = (a) => {
        t.pawns = a;
        if (a[s].every((v) => v === 64)) return score(g, s);
        g.phase = "Draw a card";
        if (t.card !== 2) next(s);
      };
      let count = 0;
      const offer = (label, a, k) => {
        if (!a) return;
        count++;
        add(out, label, () => finish(a), a[s][k] + (a[s][k] === 64 ? 100 : 0));
      };
      t.pawns[s].forEach((p, k) => {
        if (p === 64) return;
        const label = "Pawn " + (k + 1) + " · ";
        if (p === -1) {
          if ([1, 2].includes(t.card))
            offer(label + "leave Start", landing(t, s, k, 0), k);
        } else if (t.card !== 13) {
          for (const n of t.card === 4
            ? [-4]
            : t.card === 10
              ? [10, -1]
              : [t.card]) {
            let end = p + n;
            if (end < 0) end += 60;
            offer(label + "move " + n, landing(t, s, k, end), k);
          }
          if (t.card === 7)
            for (let n = 1; n < 7; n++) {
              let a = landing(t, s, k, p + n);
              if (a)
                a[s].forEach((v, j) => {
                  if (j !== k && v >= 0 && v < 64)
                    offer(
                      label +
                        "split " +
                        n +
                        " + " +
                        (7 - n) +
                        " with " +
                        (j + 1),
                      landing({ ...t, pawns: a }, s, j, v + 7 - n),
                      k,
                    );
                });
            }
        }
        if ((t.card === 13 && p === -1) || (t.card === 11 && p >= 0 && p < 59))
          t.pawns.forEach((row, j) => {
            if (j === s) return;
            row.forEach((v, i) => {
              if (v < 0 || v >= 59) return;
              const end = (track(j, v) - 15 * s + 60) % 60;
              if (end >= 59) return;
              let a = t.pawns.map((r) => r.slice());
              a[j][i] = p < 0 ? -1 : (track(s, p) - 15 * j + 60) % 60;
              a[s][k] = end;
              offer(
                label +
                  (p < 0 ? "bump " : "swap with ") +
                  (j + 1) +
                  "/" +
                  (i + 1),
                a,
                k,
              );
            });
          });
      });
      if (!count) add(out, "Pass", () => finish(t.pawns));
    },
    display: (t) =>
      t.pawns.flatMap((row, s) =>
        row.map(
          (v, k) =>
            "P" +
            (s + 1) +
            " · " +
            (k + 1) +
            " · " +
            (v < 0
              ? "Start"
              : v === 64
                ? "Home"
                : v >= 59
                  ? "Safety " + (v - 58)
                  : "Track " + (1 + track(s, v))),
        ),
      ),
    cols: 4,
  };
  const goods = ["Brick", "Timber", "Wool", "Grain", "Ore"],
    land = [],
    vertices = [],
    roads = [];
  for (let q = -2; q <= 2; q++)
    for (let r = -2; r <= 2; r++)
      if (Math.abs(q + r) <= 2) {
        let x = Math.sqrt(3) * (q + r / 2),
          y = 1.5 * r;
        const corners = range(6).map((i) => {
          const a = ((60 * i - 30) * Math.PI) / 180,
            key = [
              Math.round(100 * (x + Math.cos(a))),
              Math.round(100 * (y + Math.sin(a))),
            ].join(",");
          if (!vertices.includes(key)) vertices.push(key);
          return vertices.indexOf(key);
        });
        land.push(corners);
        corners.forEach((v, i) => {
          let pair = [v, corners[(i + 1) % 6]].sort((a, b) => a - b);
          if (!roads.some((e) => String(e) === String(pair))) roads.push(pair);
        });
      }
  function estate() {
    let terrain = A.mix([
      0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, -1,
    ]);
    let nums = A.mix([
      2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12,
    ]);
    return {
      terrain,
      dice: terrain.map((v) => (v < 0 ? 0 : nums.pop())),
      robber: terrain.indexOf(-1),
      homes: {},
      paths: {},
      totals: fgZeros(),
      hands: range(seats()).map(() => Array(5).fill(0)),
      setup: 0,
      last: -1,
    };
  }
  games.catan = {
    name: "Catan",
    min: 3,
    max: 4,
    help: [
      "Family island edition. Place two starting settlements and adjoining roads in snake order. Your second settlement collects resources from adjacent land. Junctions are numbered on the island.",
      "Roll two dice. Adjacent settlements produce one resource and cities produce two. A seven moves the robber and steals one resource from a neighboring opponent. Hands over seven discard half at random.",
      "Build roads with brick and timber. Settlements also cost wool and grain. Cities cost two grain and three ore. Trade four matching resources for one at the bank. First to ten settlement and city points wins. This edition uses open resource inventories and bank trading.",
    ],
    start(g) {
      g.public = estate();
      g.phase = "Found settlement";
    },
    moves(g, s, r, out) {
      const t = g.public,
        h = t.hands[s],
        setup = t.setup < 2 * seats();
      const own = (v) => t.homes[v]?.[0] === s;
      function build(label, cost, fn, weight) {
        if (cost.every((n, i) => n <= h[i]))
          add(
            out,
            label,
            () => {
              cost.forEach((n, i) => (h[i] -= n));
              fn();
              if (t.totals[s] >= 10) score(g, s);
            },
            weight,
          );
      }
      if (g.phase === "Roll") {
        add(out, "Roll dice", () => {
          const a = 1 + rand(6),
            b = 1 + rand(6);
          t.roll = [a, b];
          t.rollNumber = (t.rollNumber || 0) + 1;
          g.phase = "Build or trade";
          if (a + b === 7) {
            t.hands.forEach((hand) => {
              let pool = A.mix(hand.flatMap((n, i) => Array(n).fill(i)));
              if (pool.length > 7)
                pool.slice(0, pool.length >> 1).forEach((i) => hand[i]--);
            });
            g.phase = "Move robber";
            return;
          }
          land.forEach((corners, i) => {
            if (i !== t.robber && t.dice[i] === a + b)
              corners.forEach((v) => {
                let home = t.homes[v];
                if (home) t.hands[home[0]][t.terrain[i]] += home[1];
              });
          });
        });
        return;
      }
      if (g.phase === "Move robber") {
        land.forEach((corners, i) => {
          if (i === t.robber) return;
          let targets = [
            ...new Set(
              corners
                .map((v) => t.homes[v]?.[0])
                .filter(
                  (j) => j != null && j !== s && t.hands[j].some(Boolean),
                ),
            ),
          ];
          for (let j of targets.length ? targets : [null])
            add(
              out,
              "Block hex " +
                (i + 1) +
                (j == null ? "" : " · steal from P" + (j + 1)),
              () => {
                t.robber = i;
                if (j != null) {
                  const choice = A.mix(
                    t.hands[j].flatMap((n, i) => Array(n).fill(i)),
                  )[0];
                  t.hands[j][choice]--;
                  h[choice]++;
                }
                g.phase = "Build or trade";
              },
              targets.length + 1,
            );
        });
        return;
      }
      if (g.phase !== "Starting road")
        vertices.forEach((_, v) => {
          const near = roads
            .map((e, i) => (e.includes(v) ? i : -1))
            .filter((i) => i >= 0);
          if (own(v) && !setup && t.homes[v][1] === 1)
            build(
              "City at " + (v + 1),
              [0, 0, 0, 2, 3],
              () => {
                t.homes[v][1] = 2;
                t.totals[s]++;
              },
              70,
            );
          if (
            t.homes[v] ||
            near.some((i) => roads[i].some((j) => t.homes[j])) ||
            (!setup && !near.some((i) => t.paths[i] === s))
          )
            return;
          build(
            "Settle junction " + (v + 1),
            setup ? [] : [1, 1, 1, 1, 0],
            () => {
              t.homes[v] = [s, 1];
              t.totals[s]++;
              t.last = v;
              if (setup) {
                g.phase = "Starting road";
                if (t.setup >= seats())
                  land.forEach((e, i) => {
                    if (e.includes(v) && t.terrain[i] >= 0) h[t.terrain[i]]++;
                  });
              }
            },
            50 + land.filter((e) => e.includes(v)).length,
          );
        });
      if (!setup || g.phase === "Starting road")
        roads.forEach((e, i) => {
          if (
            i in t.paths ||
            !(setup
              ? e.includes(t.last)
              : e.some(
                  (v) =>
                    own(v) ||
                    (!t.homes[v] &&
                      roads.some(
                        (edge, j) => edge.includes(v) && t.paths[j] === s,
                      )),
                ))
          )
            return;
          build(
            "Road " + e.map((v) => v + 1).join("–"),
            setup ? [] : [1, 1, 0, 0, 0],
            () => {
              t.paths[i] = s;
              if (setup) {
                t.setup++;
                gameState.turnIndex =
                  t.setup < seats()
                    ? t.setup
                    : Math.max(0, 2 * seats() - 1 - t.setup);
                g.phase = t.setup === 2 * seats() ? "Roll" : "Found settlement";
              }
            },
            5,
          );
        });
      if (!setup) {
        h.forEach((n, i) => {
          if (n >= 4)
            goods.forEach((name, j) => {
              if (j !== i)
                add(
                  out,
                  "Trade 4 " + goods[i] + " for " + name,
                  () => {
                    h[i] -= 4;
                    h[j]++;
                  },
                  h[j] === 0 ? 8 : -5,
                );
            });
        });
        add(
          out,
          "End turn",
          () => {
            g.phase = "Roll";
            next(s);
          },
          1,
        );
      }
    },
    display: (t) =>
      land.map(
        (corners, i) =>
          i +
          1 +
          " · " +
          (goods[t.terrain[i]] || "Desert") +
          " " +
          (t.dice[i] || "") +
          (t.robber === i ? " ◆" : "") +
          " · " +
          corners
            .map((v) => v + 1 + (t.homes[v] ? "●" + (t.homes[v][0] + 1) : ""))
            .join(" "),
      ),
    cols: 4,
  };
  function boardMap(panel, id, t, seat) {
    const board = A.el(panel, "div", "", "classic-map map-" + id);
    function square(x, y, text, color, detail) {
      const cell = A.el(board, "div", "", "classic-space");
      cell.style.gridArea = y + " / " + x;
      cell.style.backgroundColor = color;
      cell.textContent = text;
      cell.title = detail || text;
      return cell;
    }
    const colors = ["#f2bd81", "#77a4c5", "#bd8698", "#abc580"];
    function pawn(cell, s, mode) {
      const token = A.el(cell, "i", String(s + 1));
      token.style.backgroundColor = colors[s % 4];
      token.style.backgroundImage =
        'url("classics-art/' +
        mode +
        "-piece-" +
        panel.dataset.finish +
        '.webp")';
      token.title = gameState.players[s].name;
    }
    if (id === "sorry") {
      const path = range(60).map((i) =>
        i < 15
          ? [i + 1, 1]
          : i < 30
            ? [16, i - 14]
            : i < 45
              ? [46 - i, 16]
              : [1, 61 - i],
      );
      const cells = path.map(([x, y], i) =>
        square(x, y, String(i + 1), colors[Math.floor(i / 15)]),
      );
      t.pawns.forEach((row, s) => {
        row.forEach((v) => {
          if (v >= 0 && v < 59) pawn(cells[track(s, v)], s, id);
        });
        const [x, y] = [
          [4, 4],
          [13, 4],
          [13, 13],
          [4, 13],
        ][s];
        const base = square(x, y, "P" + (s + 1), "#f8ebd8");
        base.style.gridColumnEnd = "span 2";
        base.title =
          "Start " +
          row.filter((v) => v === -1).length +
          " · Home " +
          row.filter((v) => v === 64).length;
      });
    } else if (id === "catan") {
      board.classList.add("island");
      const coords = vertices.map((k) => k.split(",").map(Number));
      function pin(x, y, text, cls) {
        const n = A.el(board, "span", text, cls);
        n.style.left = 50 + x / 10 + "%";
        n.style.top = 50 + y / 10 + "%";
        return n;
      }
      land.forEach((v, i) => {
        let x = 0,
          y = 0;
        v.forEach((k) => {
          x += coords[k][0] / 6;
          y += coords[k][1] / 6;
        });
        const hex = pin(
          x,
          y,
          (goods[t.terrain[i]] || "Desert") + " " + (t.dice[i] || ""),
          "island-hex",
        );
        hex.style.backgroundColor = [
          "#90422f",
          "#386342",
          "#778b4a",
          "#997337",
          "#586773",
          "#947955",
        ][t.terrain[i] < 0 ? 5 : t.terrain[i]];
        hex.title = "Hex " + (i + 1);
        if (t.robber === i) hex.textContent += " ◆";
      });
      Object.entries(t.paths).forEach(([i, s]) => {
        let [a, b] = roads[i].map((v) => coords[v]);
        let n = pin((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, "", "island-road");
        n.style.background = colors[s];
        n.style.transform =
          "translate(-50%,-50%) rotate(" +
          Math.atan2(b[1] - a[1], b[0] - a[0]) +
          "rad)";
      });
      coords.forEach(([x, y], i) => {
        const home = t.homes[i];
        let n = pin(x, y, String(i + 1), "island-site");
        if (home) {
          n.style.background = colors[home[0]];
          pawn(n, home[0], id);
          n.title = (home[1] === 2 ? "City" : "Settlement") + " " + (i + 1);
        }
      });
    } else if (id === "azul") {
      const b = t.boards[seat];
      for (let y = 0; y < 5; y++)
        for (let x = 0; x < 5; x++) {
          const color = (5 + x - y) % 5;
          const cell = square(
            x + 1,
            y + 1,
            hues[color][0],
            ["#719dcc", "#dbaf5c", "#d78379", "#70777e", "#ebe5c9"][color],
            hues[color],
          );
          if (b.wall[y * 5 + x]) {
            cell.style.backgroundImage =
              'url("classics-art/azul-piece-' +
              panel.dataset.finish +
              '.webp")';
            cell.classList.add("laid");
          } else cell.style.opacity = ".63";
        }
    } else board.remove();
  }

  for (const [id, cfg] of Object.entries(games)) {
    const title = cfg.name;
    let shownRoll = "";
    const themes = ["House Edition", ...names].map((n, i) => [
      i ? "finish" + i : "basic",
      n,
      "#ffdfaa",
      "#58432d",
    ]);
    const skin = (el, t) => {
      const i = Math.max(0, themes.indexOf(t) - 1);
      el.dataset.finish = i;
      el.style.setProperty(
        "--estate-scene",
        t[0] === "basic"
          ? 'url("atelier-art/oak.webp")'
          : 'url("classics-art/' + id + "-" + i + '.webp")',
      );
      el.style.setProperty("--estate-dark", "#735b38");
      el.style.setProperty("--estate-light", "#fff2cb");
    };
    function show(el, t, s = 0) {
      const grid = A.el(el, "div", "", "classic-grid");
      grid.style.setProperty("--classic-cols", cfg.cols);
      grid.dataset.mode = id;
      cfg.display(t, s).forEach((label, i) => {
        const cell = A.el(grid, "span", label);
        const occupied =
          id === "labyrinth"
            ? t.pos.includes(i) || target(t, s) === i
            : id === "clue"
              ? t.pos.includes(i)
              : true;
        if (id === "labyrinth") {
          cell.classList.add("maze-tile");
          const mask = t.tiles[i];
          cell.style.setProperty(
            "--maze-n",
            mask & 1 ? "#d5af6c" : "transparent",
          );
          cell.style.setProperty(
            "--maze-e",
            mask & 2 ? "#d5af6c" : "transparent",
          );
          cell.style.setProperty(
            "--maze-s",
            mask & 4 ? "#d5af6c" : "transparent",
          );
          cell.style.setProperty(
            "--maze-w",
            mask & 8 ? "#d5af6c" : "transparent",
          );
        }
        if (occupied) {
          const image = document.createElement("img");
          image.alt = "";
          image.src =
            "classics-art/" + id + "-piece-" + el.dataset.finish + ".webp";
          cell.prepend(image);
        }
      });
      return grid;
    }
    function preview(el, t) {
      const box = A.el(el, "div", "", "classic-display");
      skin(box, t);
      const piece = A.el(box, "img");
      piece.src =
        "classics-art/" + id + "-piece-" + box.dataset.finish + ".webp";
      piece.alt = "";
      box.setAttribute("role", "img");
      box.setAttribute("aria-label", t[1] + " " + title + " table and pieces");
    }
    const current = registerBoardShop({
      mode: id,
      title: title + " sets",
      themes,
      ownedKey: id + "Sets",
      selectedKey: id + "Theme",
      cost: 300000,
      skin,
      preview,
      token() {},
    });
    familyTurnGuides[id] = cfg.help;
    registerTable(id, {
      name: title,
      min: cfg.min,
      max: cfg.max,
      deck: 0,
      description: cfg.help[0],
      help: cfg.help.map((h, i) => [["Start", "Play", "Finish"][i], h]),
      start(g) {
        g.stock = [];
        g.score = fgZeros();
        gameState.turnIndex = 0;
        cfg.start(g);
      },
      privateView: cfg.privateView,
      moves: cfg.moves,
      render(root, me, v) {
        const t = v.table,
          s = gameState.players.indexOf(me),
          active = gameState.turnIndex,
          theme = current(),
          panel = cardPanel(root, title);
        skin(panel, theme);
        panel.classList.add("classic-panel");
        A.el(panel, "strong", gameState.players[active].name + " · " + v.phase);
        A.el(panel, "small", theme[1]);
        boardMap(panel, id, t, s);
        if (id !== "catan") show(panel, t, active);
        if (t.totals)
          A.text(
            panel,
            t.totals
              .map((n, i) => gameState.players[i].name + " " + n)
              .join(" · "),
          );
        if (v.note) A.text(panel, v.note);
        if (id === "labyrinth")
          A.text(
            panel,
            "Spare tile " +
              glyph[t.spare] +
              " · Goal " +
              (target(t, active) < 0
                ? "on the spare tile"
                : target(t, active) + 1) +
              " · Treasure " +
              t.found[active] +
              "/3",
          );
        if (v.evidence)
          A.text(panel, "Your evidence · " + v.evidence.join(", "));
        if (v.notes)
          A.text(panel, "Ruled out · " + [...new Set(v.notes)].join(", "));
        if (t.hands)
          A.text(
            panel,
            "Roads · " +
              Object.entries(t.paths)
                .map(
                  ([i, j]) =>
                    "P" + (j + 1) + " " + roads[i].map((v) => v + 1).join("–"),
                )
                .join(" / "),
          );
        if (t.hands)
          A.text(
            panel,
            "Resources · " +
              goods.map((n, i) => n + " " + t.hands[s][i]).join(" / "),
          );
        if (t.roll) {
          A.text(panel, "Dice · " + t.roll.join(" + "));
          const key = v.id + "/" + t.rollNumber;
          if (key !== shownRoll) {
            shownRoll = key;
            FGDice.overlay(panel, t.roll, [false, false], "#f8ead0", "#24352b");
          }
        }
        if (t.boards) {
          const b = t.boards[s];
          A.text(panel, "Your floor · " + b.floor);
          A.text(
            panel,
            b.lines
              .map(
                (l, i) =>
                  "Line " +
                  (i + 1) +
                  " · " +
                  (hues[l[0]] || "Empty") +
                  " " +
                  l.length +
                  "/" +
                  (i + 1),
              )
              .join(" / "),
          );
          A.text(
            panel,
            "Wall · " +
              range(5)
                .map((i) =>
                  b.wall
                    .slice(5 * i, 5 * i + 5)
                    .map((v, x) => (v ? hues[(x - i + 5) % 5][0] : "·"))
                    .join(" "),
                )
                .join(" / "),
          );
        }
        if (v.choices.length) {
          const form = A.el(panel, "div", "", "classic-actions"),
            sel = A.el(form, "select");
          sel.setAttribute("aria-label", v.phase);
          v.choices.forEach((c, i) => sel.add(new Option(c.label, i)));
          const btn = A.el(form, "button", "Play", "castle-action");
          btn.onclick = () =>
            sendAction({
              type: "familyMove",
              round: v.id,
              turn: v.turn,
              choice: Number(sel.value),
            });
        }
        $("turn-status-text").textContent =
          gameState.players[active].name + " · " + v.phase;
      },
    });
  }
})();
