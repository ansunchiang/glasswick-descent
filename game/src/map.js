// Seeded branching spire map generator for each Act (7 rows + top Boss chamber).

function generateActMap(actNumber, seedStr) {
  const rng = createRng(`${seedStr}-act-${actNumber}`);
  const rows = GW_CONFIG.MAP_ROWS;
  const nodes = [], grid = [];

  for (let r = 0; r < rows; r++) {
    grid[r] = [];
    let activeCols;
    if (r === 0 || r === rows - 1) {
      const skip = rng.int(1, 2);
      activeCols = [0, 1, 2, 3].filter((_, i) => i !== skip);
    } else {
      const count = rng.next() < 0.45 ? 4 : 3;
      activeCols = rng.shuffle([0, 1, 2, 3]).slice(0, count).sort((a, b) => a - b);
    }
    for (const c of activeCols) {
      const node = {
        id: `r${r}c${c}`, row: r, col: c,
        type: pickNodeType(r, rows, c, rng),
        x: Math.round(188 + c * 188 + (rng.next() - 0.5) * 32),
        y: Math.round(706 - r * 68 + (rng.next() - 0.5) * 12),
        next: [], prev: [], visited: false,
      };
      nodes.push(node);
      grid[r].push(node);
    }
  }

  const bossNode = { id: `r${rows}c1`, row: rows, col: 1.5, type: 'boss', x: 468, y: 196, next: [], prev: [], visited: false };
  nodes.push(bossNode);
  grid[rows] = [bossNode];

  for (let r = 0; r < rows - 1; r++) {
    const curRow = grid[r], nextRow = grid[r + 1];
    for (const a of curRow) {
      const sorted = nextRow.slice().sort((u, v) => Math.abs(u.col - a.col) - Math.abs(v.col - a.col));
      linkMapNodes(a, sorted[0]);
      if (sorted.length > 1 && Math.abs(sorted[1].col - a.col) <= 1 && rng.next() < 0.68) {
        linkMapNodes(a, sorted[1]);
      }
    }
    for (const b of nextRow) {
      if (b.prev.length === 0) {
        linkMapNodes(curRow.slice().sort((u, v) => Math.abs(u.col - b.col) - Math.abs(v.col - b.col))[0], b);
      }
    }
  }
  for (const a of grid[rows - 1]) linkMapNodes(a, bossNode);

  ensureRoomTypePresence(grid, 'shop', 3, rng);
  ensureRoomTypePresence(grid, 'elite', 4, rng);
  ensureRoomTypePresence(grid, 'event', 2, rng);

  return { act: actNumber, rows: rows + 1, nodes, grid, bossId: bossNode.id, currentNodeId: null };
}

function linkMapNodes(a, b) {
  if (a.next.indexOf(b.id) === -1) a.next.push(b.id);
  if (b.prev.indexOf(a.id) === -1) b.prev.push(a.id);
}

function pickNodeType(row, totalRows, col, rng) {
  if (row === 0) return 'battle';
  if (row === totalRows - 1) return 'rest';
  if (row === 3 && col === 1) return 'shop';
  const roll = rng.next();
  if (row === 1) return roll < 0.55 ? 'battle' : (roll < 0.85 ? 'event' : 'shop');
  if (row === 2) return roll < 0.45 ? 'battle' : (roll < 0.72 ? 'event' : (roll < 0.88 ? 'elite' : 'shop'));
  if (row === 4) return roll < 0.38 ? 'elite' : (roll < 0.68 ? 'battle' : (roll < 0.85 ? 'rest' : 'event'));
  if (row === 5) return roll < 0.42 ? 'battle' : (roll < 0.65 ? 'shop' : (roll < 0.84 ? 'event' : 'elite'));
  return roll < 0.42 ? 'battle' : (roll < 0.66 ? 'event' : (roll < 0.84 ? 'rest' : 'shop'));
}

function ensureRoomTypePresence(grid, type, prefRow, rng) {
  for (let r = 1; r < grid.length - 2; r++) if (grid[r].some(n => n.type === type)) return;
  if (grid[prefRow] && grid[prefRow].length) rng.pick(grid[prefRow]).type = type;
}

function getReachableNodeIds(map) {
  if (!map) return [];
  if (!map.currentNodeId) return map.grid[0].map(n => n.id);
  const cur = getMapNode(map, map.currentNodeId);
  return cur ? cur.next.slice() : [];
}

function getMapNode(map, nodeId) {
  if (!map || !nodeId) return null;
  for (const n of map.nodes) if (n.id === nodeId) return n;
  return null;
}
