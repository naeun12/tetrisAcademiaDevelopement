/** @format */

const R = Math.random;
const TYPES = "IOTSZJL",
  BASE = [
    [
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 1],
    ],
    [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ],
    [
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 1],
    ],
    [
      [1, 0],
      [2, 0],
      [0, 1],
      [1, 1],
    ],
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 1],
    ],
    [
      [0, 0],
      [0, 1],
      [1, 1],
      [2, 1],
    ],
    [
      [2, 0],
      [0, 1],
      [1, 1],
      [2, 1],
    ],
  ];
const SH = BASE.map((c, t) => {
  const n = [4, 2, 3, 3, 3, 3, 3][t],
    o = [c];
  for (let i = 1; i < 4; i++) o.push(o[i - 1].map(([x, y]) => [n - 1 - y, x]));
  return o;
});
const KJ = [
  [
    [0, 0],
    [-1, 0],
    [-1, 1],
    [0, -2],
    [-1, -2],
  ],
  [
    [0, 0],
    [1, 0],
    [1, -1],
    [0, 2],
    [1, 2],
  ],
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, -2],
    [1, -2],
  ],
  [
    [0, 0],
    [-1, 0],
    [-1, -1],
    [0, 2],
    [-1, 2],
  ],
];
const KI = [
  [
    [0, 0],
    [-2, 0],
    [1, 0],
    [-2, -1],
    [1, 2],
  ],
  [
    [0, 0],
    [-1, 0],
    [2, 0],
    [-1, 2],
    [2, -1],
  ],
  [
    [0, 0],
    [2, 0],
    [-1, 0],
    [2, 1],
    [-1, -2],
  ],
  [
    [0, 0],
    [1, 0],
    [-2, 0],
    [1, -2],
    [-2, 1],
  ],
];
const empty = () => Array.from({ length: 24 }, () => Array(10).fill(0));
const hits = (b, t, r, x, y) =>
  SH[t][r].some(([a, c]) => {
    const i = x + a,
      j = y + c;
    return i < 0 || i > 9 || j > 23 || j < 0 || b[j][i];
  });
const K0 = [
    [0, 0],
    [0, 1],
    [1, 1],
    [-1, 1],
    [1, 0],
    [-1, 0],
  ],
  K1 = [
    [0, 0],
    [1, 0],
    [1, 2],
    [1, 1],
    [0, 2],
    [0, 1],
  ],
  neg = (k) => k.map(([a, c]) => [-a, -c]),
  K180 = [K0, K1, neg(K0), neg(K1)];
function rotate(b, p, d) {
  const r = (p.r + d + 4) % 4,
    T = p.t ? KJ : KI;
  const K =
    p.t == 1
      ? [[0, 0]]
      : d == 2
        ? K180[p.r]
        : d > 0
          ? T[p.r]
          : neg(T[(p.r + 3) % 4]);
  for (const [a, c] of K)
    if (!hits(b, p.t, r, p.x + a, p.y - c))
      return {
        t: p.t,
        r,
        x: p.x + a,
        y: p.y - c,
        k: K.findIndex((q) => q[0] == a && q[1] == c),
      };
  return null;
}
function place(b, p, spun) {
  let spin = false,
    mini = false;
  const { t, r, x, y } = p;
  if (spun && t != 1) {
    const full = (i, j) => i < 0 || i > 9 || j > 23 || b[j][i];
    spin =
      t == 2
        ? [
            [0, 0],
            [2, 0],
            [0, 2],
            [2, 2],
          ].filter(([a, c]) => full(x + a, y + c)).length >= 3
        : [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].every(([a, c]) => hits(b, t, r, x + a, y + c));
  }
  if (spin && t == 2) {
    const C = [
      [0, 0],
      [2, 0],
      [2, 2],
      [0, 2],
    ];
    mini =
      p.k != 4 &&
      ![C[r], C[(r + 1) % 4]].every(
        ([a, c]) => x + a < 0 || x + a > 9 || y + c > 23 || b[y + c][x + a],
      );
  }
  const nb = b.map((q) => q.slice());
  SH[t][r].forEach(([a, c]) => (nb[y + c][x + a] = t + 1));
  const rows = [];
  nb.forEach((q, j) => q.every((v) => v) && rows.push(j));
  for (const j of rows) {
    nb.splice(j, 1);
    nb.unshift(Array(10).fill(0));
  }
  return {
    b: nb,
    lines: rows.length,
    rows,
    spin,
    mini,
    out: SH[t][r].every(([, c]) => y + c < 4),
    pc: rows.length > 0 && nb.every((q) => q.every((v) => !v)),
  };
}
function damage(res, t, combo, b2b) {
  const { lines: l, spin, pc, mini } = res;
  if (!l) return 0;
  let d = mini
    ? [0, 0, 1, 2][l]
    : spin
      ? (t == 2 ? [0, 2, 4, 6, 8] : [0, 1, 2, 4, 6])[l]
      : [0, 0, 1, 2, 4][l];
  if (b2b && (spin || l == 4)) d++;
  d += Math.floor(combo / 2);
  return pc ? d + 8 : d;
}

export { TYPES, SH, empty, hits, rotate, place, damage };
