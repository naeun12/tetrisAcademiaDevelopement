<?php

/** Authoritative server-side port of the Riftstack engine (rules, rotation, garbage, skills, ultimates, Surge, Block).
 *  Clients send inputs; this class is the only place game results are decided. */
final class Sim
{
  const BASE = [[[0, 1], [1, 1], [2, 1], [3, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[2, 0], [0, 1], [1, 1], [2, 1]]];
  const KJ = [[[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]], [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]], [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]], [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]]];
  const KI = [[[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]], [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]], [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]], [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]]];
  const K0 = [[0, 0], [0, 1], [1, 1], [-1, 1], [1, 0], [-1, 0]], K1 = [[0, 0], [1, 0], [1, 2], [1, 1], [0, 2], [0, 1]];
  const SKC = [8, 18, 16, 20, 11, 6, 9, 18]; // cooldown seconds of the 8 universal skills
  const SKN = ['Rock Barrage', 'Heavy Boulder', 'Rock Shield', 'Stone Barrier', 'Rock Storm', 'Quick Strike', 'Ice Shard', 'Hold Jam'];
  const TIMERS = ['act', 'guard', 'immune', 'shieldT', 'msgT', 'surgeT', 'pop', 'brk', 'block', 'bcd', 'frozen', 'jam', 'ucd'];
  static array $SH = [];
  static array $K180 = [];
  public array $p = [], $pr = [], $ev = [], $tot = [];
  public ?int $over = null;
  public float $t = 0;
  private array $lo, $rng = [];
  private int $prId = 0;
  private float $gm;
  static function init(): void
  {
    if (self::$SH) return;
    foreach (self::BASE as $t => $c) {
      $n = [4, 2, 3, 3, 3, 3, 3][$t];
      $o = [$c];
      for ($i = 1; $i < 4; $i++) $o[] = array_map(fn($q) => [$n - 1 - $q[1], $q[0]], $o[$i - 1]);
      self::$SH[$t] = $o;
    }
    $neg = fn($k) => array_map(fn($q) => [-$q[0], -$q[1]], $k);
    self::$K180 = [self::K0, self::K1, $neg(self::K0), $neg(self::K1)];
  }
  function __construct(array $loadouts, int $seed)
  {
    self::init();
    $this->lo = $loadouts;
    $this->gm = max(1, (float)env('GRAVITY_MULT', '1'));
    $this->tot = [self::tot0(), self::tot0()];
    $this->newRound($seed);
  }
  static function tot0(): array
  {
    return ['score' => 0, 'tetris' => 0, 'tspins' => 0, 'combo' => 0, 'attacks' => 0];
  }
  function newRound(int $seed): void
  {
    $this->t = 0;
    $this->over = null;
    $this->pr = [];
    $this->ev = [];
    $this->p = [];
    foreach ([0, 1] as $i) {
      $l = $this->lo[$i];
      $this->rng[$i] = $seed & 0x7FFFFFFF;
      $this->p[$i] = ['ch' => $l['ch'], 'order' => $l['skills'], 'ult' => $l['ult'], 'b' => array_fill(0, 24, array_fill(0, 10, 0)), 'q' => [], 'hold' => null, 'held' => false, 'combo' => -1, 'b2b' => false, 'score' => 0, 'hp' => 100, 'pend' => [], 'sent' => 0, 'got' => 0, 'lines' => 0, 'cd' => [0, 0], 'act' => 0, 'guard' => 0, 'shield' => 0, 'shieldT' => 0, 'immune' => 0, 'energy' => 0, 'stack' => 0, 'surgeT' => 0, 'chain' => -1, 'best' => 0, 'atk' => 0, 'times' => [], 'hpDealt' => 0, 'pop' => 0, 'brk' => 0, 'block' => 0, 'bcd' => 0, 'frozen' => 0, 'jam' => 0, 'ucd' => 0, 'msg' => '', 'msgT' => 0, 'dead' => false, 'pcs' => 0, 'cur' => null, 'spun' => false, 'lock' => 0, 'resets' => 0, 'fall' => 0];
      $this->spawn($i);
    }
  }
  function roundEnd(): void
  {
    foreach ([0, 1] as $i) $this->tot[$i]['score'] += $this->p[$i]['score'];
  }
  private function rnd(int $i): float
  {
    $this->rng[$i] = ($this->rng[$i] * 1103515245 + 12345) & 0x7FFFFFFF;
    return ($this->rng[$i] >> 8) / 8388608;
  }
  static function hits(array $b, int $t, int $r, int $x, int $y): bool
  {
    foreach (self::$SH[$t][$r] as [$a, $c]) {
      $i = $x + $a;
      $j = $y + $c;
      if ($i < 0 || $i > 9 || $j > 23 || $j < 0 || $b[$j][$i]) return true;
    }
    return false;
  }
  static function rotate(array $b, array $p, int $d): ?array
  {
    $r = ($p['r'] + $d + 4) % 4;
    $t = $p['t'];
    $T = $t ? self::KJ : self::KI;
    $neg = fn($k) => array_map(fn($q) => [-$q[0], -$q[1]], $k);
    $K = $t == 1 ? [[0, 0]] : ($d == 2 ? self::$K180[$p['r']] : ($d > 0 ? $T[$p['r']] : $neg($T[($p['r'] + 3) % 4])));
    foreach ($K as $k => [$a, $c]) if (!self::hits($b, $t, $r, $p['x'] + $a, $p['y'] - $c)) return ['t' => $t, 'r' => $r, 'x' => $p['x'] + $a, 'y' => $p['y'] - $c, 'k' => $k];
    return null;
  }
  static function place(array $b, array $p, bool $spun): array
  {
    $t = $p['t'];
    $r = $p['r'];
    $x = $p['x'];
    $y = $p['y'];
    $spin = false;
    $mini = false;
    $full = fn($i, $j) => $i < 0 || $i > 9 || $j > 23 || $b[$j][$i];
    if ($spun && $t != 1) {
      if ($t == 2) {
        $n = 0;
        foreach ([[0, 0], [2, 0], [0, 2], [2, 2]] as [$a, $c]) $n += $full($x + $a, $y + $c) ? 1 : 0;
        $spin = $n >= 3;
      } else {
        $spin = true;
        foreach ([[1, 0], [-1, 0], [0, 1], [0, -1]] as [$a, $c]) $spin = $spin && self::hits($b, $t, $r, $x + $a, $y + $c);
      }
    }
    if ($spin && $t == 2) {
      $C = [[0, 0], [2, 0], [2, 2], [0, 2]];
      $f = 0;
      foreach ([$C[$r], $C[($r + 1) % 4]] as [$a, $c]) $f += $full($x + $a, $y + $c) ? 1 : 0;
      $mini = ($p['k'] ?? 0) != 4 && $f < 2;
    }
    $nb = $b;
    $out = true;
    foreach (self::$SH[$t][$r] as [$a, $c]) {
      $nb[$y + $c][$x + $a] = $t + 1;
      if ($y + $c >= 4) $out = false;
    }
    $rows = [];
    foreach ($nb as $j => $q) if (!in_array(0, $q, true)) $rows[] = $j;
    foreach ($rows as $j) {
      array_splice($nb, $j, 1);
      array_unshift($nb, array_fill(0, 10, 0));
    }
    $pc = count($rows) > 0;
    if ($pc) foreach ($nb as $q) if (array_sum($q)) {
      $pc = false;
      break;
    }
    return ['b' => $nb, 'lines' => count($rows), 'spin' => $spin, 'mini' => $mini, 'out' => $out, 'pc' => $pc];
  }
  static function damage(array $res, int $t, int $combo, bool $b2b): int
  {
    $l = $res['lines'];
    if (!$l) return 0;
    $d = $res['mini'] ? [0, 0, 1, 2][$l] : ($res['spin'] ? ($t == 2 ? [0, 2, 4, 6, 8] : [0, 1, 2, 4, 6])[$l] : [0, 0, 1, 2, 4][$l]);
    if ($b2b && ($res['spin'] || $l == 4)) $d++;
    $d += intdiv($combo, 2);
    return $res['pc'] ? $d + 8 : $d;
  }
  /* ---- events (voice lines and effects are announced from here, never computed by the client) ---- */
  private function ann(int $i, string $k): void
  {
    $this->ev[] = [$i, 'ann', $k];
  }
  private function fx(int $i, string $k): void
  {
    $this->ev[] = [$i, 'fx', $k];
  }
  private function snd(int $i, string $k, float $pitch = 1, int $wait = 0): void
  {
    $this->ev[] = [$i, 'snd', $k, $pitch, $wait];
  }
  private function say(int $i, string $m): void
  {
    $this->p[$i]['msg'] = $m;
    $this->p[$i]['msgT'] = 1600;
  }
  private function gain(int $i, float $e): void
  {
    $P = &$this->p[$i];
    if ($P['act'] > 0) return;
    $was = $P['energy'];
    $P['energy'] = min(100, $was + $e);
    if ($was < 100 && $P['energy'] >= 100) {
      $this->ann($i, 'ult-ready');
      $this->fx($i, 'ultready');
    }
  }
  private function spawn(int $i, ?int $t = null): void
  {
    $P = &$this->p[$i];
    if ($t === null) {
      while (count($P['q']) < 7) {
        $bag = [0, 1, 2, 3, 4, 5, 6];
        for ($k = 6; $k > 0; $k--) {
          $j = (int)floor($this->rnd($i) * ($k + 1));
          [$bag[$k], $bag[$j]] = [$bag[$j], $bag[$k]];
        }
        $P['q'] = array_merge($P['q'], $bag);
      }
      $t = array_shift($P['q']);
      $P['held'] = false;
    }
    $P['cur'] = ['t' => $t, 'r' => 0, 'x' => $t == 1 ? 4 : 3, 'y' => 3, 'k' => 0];
    $P['spun'] = false;
    $P['lock'] = 0;
    $P['resets'] = 0;
    $P['fall'] = 0;
    if (self::hits($P['b'], $t, 0, $P['cur']['x'], 3)) $P['dead'] = true;
  }
  private function reset(int $i): void
  {
    $P = &$this->p[$i];
    if ($P['lock'] && $P['resets'] < 15) {
      $P['lock'] = 0;
      $P['resets']++;
    }
  }
  private function move(int $i, int $dx, int $dy): bool
  {
    $P = &$this->p[$i];
    $c = $P['cur'];
    if ($P['frozen'] > 0 || self::hits($P['b'], $c['t'], $c['r'], $c['x'] + $dx, $c['y'] + $dy)) return false;
    $P['cur']['x'] += $dx;
    $P['cur']['y'] += $dy;
    $P['spun'] = false;
    $this->reset($i);
    return true;
  }
  private function turn(int $i, int $d): void
  {
    $P = &$this->p[$i];
    if ($P['frozen'] > 0) return;
    $n = self::rotate($P['b'], $P['cur'], $d);
    if ($n) {
      $P['cur'] = $n;
      $P['spun'] = true;
      $this->reset($i);
    }
  }
  private function drop(int $i): void
  {
    $P = &$this->p[$i];
    if ($P['frozen'] > 0) return;
    $n = 0;
    $c = $P['cur'];
    while (!self::hits($P['b'], $c['t'], $c['r'], $c['x'], $c['y'] + 1)) {
      $c['y']++;
      $n++;
    }
    $P['cur'] = $c;
    if ($n) $P['spun'] = false;
    $P['score'] += $n * 2;
    $this->lock($i);
  }
  private function hold(int $i): void
  {
    $P = &$this->p[$i];
    if ($P['held'] || $P['frozen'] > 0 || $P['jam'] > 0) return;
    $t = $P['cur']['t'];
    $h = $P['hold'];
    $P['hold'] = $t;
    $this->spawn($i, $h);
    $P['held'] = true;
  }
  private function lock(int $i): void
  {
    $P = &$this->p[$i];
    if ($P['dead'] || $P['frozen'] > 0) return;
    $o = 1 - $i;
    $c = $P['cur'];
    $t = $c['t'];
    $res = self::place($P['b'], $c, $P['spun']);
    $l = $res['lines'];
    $P['b'] = $res['b'];
    $T = $res['spin'] && $t == 2;
    $P['times'][] = $this->t;
    $P['times'] = array_values(array_filter($P['times'], fn($v) => $v > $this->t - 10000));
    $tot = &$this->tot[$i];
    if ($T) $tot['tspins']++;
    if ($l == 4) $tot['tetris']++;
    if (!$l && $res['spin'] && $t == 2) $this->ann($i, $res['mini'] ? 'tspin-mini' : 'tspin');
    if ($P['ch'] == 0 && $res['spin'] && ($t == 2 || $l)) {
      $P['stack']++;
      $P['pop'] = 400;
      $this->snd($i, 'sgain', 1 + min($P['stack'], 30) / 30);
    }
    if ($l) {
      $P['combo']++;
      $tot['combo'] = max($tot['combo'], $P['combo']);
      $d = self::damage($res, $t, $P['combo'], $P['b2b']);
      $hard = $res['spin'] || $l == 4;
      $tb = $res['spin'] ? [0, 800, 1200, 1600, 2000] : [0, 100, 300, 500, 800];
      $P['score'] += (int)round($tb[$l] * ($P['b2b'] && $hard ? 1.5 : 1)) + 50 * $P['combo'] + ($res['pc'] ? 3000 : 0);
      $chain = $hard ? $P['chain'] + 1 : -1;
      $broke = !$hard && $P['chain'] > 0;
      $e = $l * 6 + ($res['spin'] ? 10 : 0) + $P['combo'] * 2;
      if ($P['ch'] == 2) $e += 4;
      if ($P['ch'] == 3 && ($res['spin'] || $l == 4)) $e += 8;
      $this->gain($i, $e);
      $key = $res['pc'] ? ($T ? 'tspin-pc' : (++$P['pcs'] > 1 ? 'all-clear' : 'perfect-clear')) : ($T ? ($res['mini'] ? 'tspin-mini' : ['', 'tspin-single', 'tspin-double', 'tspin-triple'][$l]) : ($res['spin'] ? 'tspin' : ['', 'single', 'double', 'triple', 'tetris'][$l]));
      $this->ann($i, $key);
      if ($chain > 0) $this->ann($i, $l == 4 ? 'b2b-tetris' : ($res['spin'] ? 'b2b-tspin' : 'b2b'));
      if (in_array($P['combo'], [2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20], true)) $this->ev[] = [$i, 'combo', $P['combo']];
      $this->snd($i, $T ? ($res['mini'] ? 'tmini' : ['', 'tspin', 'tsd', 'tst'][$l]) : ($res['spin'] ? 'tspin' : ['', 'single', 'double', 'triple', 'quad'][$l]));
      if ($chain > 0) $this->snd($i, 'b2b', 1 + $chain * .08, 200);
      if ($P['combo']) $this->snd($i, 'combo', 1 + $P['combo'] * .1, 330);
      if ($res['pc']) $this->snd($i, 'pc', 1, 450);
      $P['chain'] = $chain;
      $P['best'] = max($P['best'], $chain);
      if ($chain > 0) $P['pop'] = 400;
      if ($broke) {
        $P['brk'] = 1500;
        $this->snd($i, 'bbreak', 1, 200);
      }
      $P['atk'] += $d;
      $tot['attacks'] += $d;
      $this->say($i, ($res['pc'] ? 'PERFECT CLEAR ' : '') . ($P['b2b'] && $hard ? 'B2B ' : '') . ($res['mini'] ? 'MINI ' : '') . ($res['spin'] ? strtoupper('tspin'[0]) . '-SPIN ' : '') . ['', 'SINGLE', 'DOUBLE', 'TRIPLE', 'QUAD'][$l]);
      $P['b2b'] = $hard;
      $P['lines'] += $l;
      while ($d > 0 && $P['pend']) {
        $k = min($d, $P['pend'][0]['n']);
        $d -= $k;
        $P['pend'][0]['n'] -= $k;
        if (!$P['pend'][0]['n']) array_shift($P['pend']);
      }
      if ($d > 0) {
        $P['sent'] += $d;
        $this->attack($i, $o, $d);
      } elseif ($P['ch'] == 1) $this->gain($i, 4);
    } else {
      $P['combo'] = -1;
      $cap = 8;
      while ($cap && $P['pend'] && $P['pend'][0]['at'] <= $this->t) {
        $k = min($cap, $P['pend'][0]['n']);
        $hole = random_int(0, 9);
        for ($n = 0; $n < $k; $n++) {
          $top = array_shift($P['b']);
          if (array_sum($top)) $P['dead'] = true;
          $row = array_fill(0, 10, 8);
          $row[$hole] = 0;
          $P['b'][] = $row;
        }
        $cap -= $k;
        $P['pend'][0]['n'] -= $k;
        $P['got'] += $k;
        $this->fx($i, 'garbage');
        if (!$P['pend'][0]['n']) array_shift($P['pend']);
      }
      if ($P['hp'] <= 0) $P['dead'] = true;
    }
    if (!$l && $res['out']) $P['dead'] = true;
    if (!$P['dead']) $this->spawn($i);
  }
  private function attack(int $from, int $to, int $d): void
  {
    $Q = &$this->p[$to];
    if ($Q['guard'] > 0) {
      $this->gain($to, $d * 2);
      $d = intdiv($d, 2);
    }
    if ($d <= 0) return;
    $Q['pend'][] = ['n' => $d, 'at' => $this->t + 900];
  }
  private function toss(int $i, int $n, int $dmg, int $size, int $dur, int $gap, int $garb = 0, bool $surge = false): void
  {
    for ($k = 0; $k < $n; $k++) $this->pr[] = ['id' => ++$this->prId, 'from' => $i, 'dmg' => $dmg, 'size' => $size, 'dur' => $dur, 'age' => -$k * $gap, 'garb' => $k ? 0 : $garb, 'surge' => $surge ? $dmg : 0];
  }
  private function hurt(int $to, float $d): int
  {
    $Q = &$this->p[$to];
    $k = ($Q['immune'] > 0 || $Q['block'] > 0) ? 0 : $d * ($Q['ch'] == 1 ? .8 : 1);
    $a = min($Q['shield'], $k);
    $Q['shield'] -= $a;
    $k = (int)round($k - $a);
    if ($Q['ch'] == 1) $this->gain($to, ($d - $k) * .8);
    $Q['hp'] -= $k;
    if ($Q['hp'] <= 0) $Q['dead'] = true;
    return $k;
  }
  private function land(array $o): void
  {
    $f = $o['from'];
    $to = 1 - $f;
    if ($o['surge']) {
      $k = $o['surge'];
      $this->p[$to]['hp'] -= $k;
      if ($this->p[$to]['hp'] <= 0) $this->p[$to]['dead'] = true;
      $this->fx($to, 'hit');
      $this->say($f, $k . ' DAMAGE DEALT!');
    } else {
      $k = $this->hurt($to, $o['dmg']);
      if ($this->p[$to]['block'] > 0) {
        $this->fx($to, 'blocked');
        $this->ann($to, 'defended');
      } else $this->fx($to, 'hit');
    }
    $this->p[$f]['hpDealt'] += $k;
    if ($o['garb']) $this->attack($f, $to, $o['garb']);
  }
  private function skill(int $i, int $s): void
  {
    $P = &$this->p[$i];
    $o = 1 - $i;
    if ($P['dead']) return;
    if ($s < 2) {
      if ($P['cd'][$s] > 0) return;
      $k = $P['order'][$s];
      $P['cd'][$s] = self::SKC[$k] * 1000;
      switch ($k) {
        case 0:
          $this->toss($i, 4, 3, 12, 600, 130);
          break;
        case 1:
          $this->toss($i, 1, 22, 42, 1100, 0);
          break;
        case 2:
          $P['shield'] = 25;
          $P['shieldT'] = 10000;
          break;
        case 3:
          $P['guard'] = 8000;
          break;
        case 4:
          $this->toss($i, 8, 2, 8, 450, 80);
          break;
        case 5:
          $this->toss($i, 1, 9, 16, 280, 0);
          break;
        case 6:
          $this->toss($i, 1, 10, 18, 500, 0);
          break;
        case 7:
          $this->p[$o]['jam'] = 5000;
      }
      $this->say($i, self::SKN[$k]);
      $this->fx($i, 'skill');
      $this->ann($i, 'skill');
      return;
    }
    if ($P['energy'] < 100 || $P['ucd'] > 0 || $P['frozen'] > 0 || $this->p[$o]['frozen'] > 0) return;
    $P['energy'] = 0;
    if ($P['ult'] === 'frozen') {
      $this->p[$o]['frozen'] = 3000;
      $P['ucd'] = 20000;
      $this->say($i, 'FROZEN!');
      $this->fx($i, 'ult');
      $this->fx($i, 'freeze');
      $this->ann($i, 'ult');
      $this->ann($i, 'frozen');
    } else {
      $tmp = $this->p[0]['b'];
      $this->p[0]['b'] = $this->p[1]['b'];
      $this->p[1]['b'] = $tmp;
      foreach ([0, 1] as $q) {
        $held = $this->p[$q]['held'];
        $this->spawn($q, $this->p[$q]['cur']['t']);
        $this->p[$q]['held'] = $held;
        $this->say($q, 'BOARDS SWAPPED!');
      }
      $P['ucd'] = 30000;
      $this->fx($i, 'ult');
      $this->fx($i, 'swap');
      $this->ann($i, 'ult');
      $this->ann($i, 'swap');
    }
  }
  private function surge(int $i): void
  {
    $P = &$this->p[$i];
    if ($P['ch'] != 0 || !$P['stack']) return;
    $n = $P['stack'];
    $P['stack'] = 0;
    $P['surgeT'] = 1500;
    $this->toss($i, 1, $n, min(56, 14 + $n), 900, 0, 0, true);
    $this->fx($i, 'surge');
    $this->ann($i, 'surge');
  }
  private function block(int $i): void
  {
    $P = &$this->p[$i];
    if ($P['ch'] != 1 || $P['bcd'] > 0 || $P['dead']) return;
    $P['block'] = 2500;
    $P['bcd'] = 12000;
    $this->say($i, 'BLOCK');
    $this->fx($i, 'blockOn');
    $this->ann($i, 'block');
  }
  /** Apply one validated input from player $i. */
  function input(int $i, string $a): void
  {
    if ($this->over !== null || $this->p[$i]['dead']) return;
    switch ($a) {
      case 'left':
        $this->move($i, -1, 0);
        break;
      case 'right':
        $this->move($i, 1, 0);
        break;
      case 'soft':
        if ($this->move($i, 0, 1)) $this->p[$i]['score']++;
        break;
      case 'hard':
        $this->drop($i);
        break;
      case 'cw':
        $this->turn($i, 1);
        break;
      case 'ccw':
        $this->turn($i, -1);
        break;
      case 'r180':
        $this->turn($i, 2);
        break;
      case 'hold':
        $this->hold($i);
        break;
      case 's1':
        $this->skill($i, 0);
        break;
      case 's2':
        $this->skill($i, 1);
        break;
      case 'ult':
        $this->skill($i, 2);
        break;
      case 'surge':
        $this->surge($i);
        break;
      case 'block':
        $this->block($i);
    }
  }
  function tick(float $dt): void
  {
    if ($this->over !== null) return;
    $this->t += $dt;
    foreach ([0, 1] as $i) {
      $P = &$this->p[$i];
      foreach (self::TIMERS as $k) $P[$k] = max(0, $P[$k] - $dt);
      $P['cd'] = array_map(fn($v) => max(0, $v - $dt), $P['cd']);
      if (!$P['shieldT']) $P['shield'] = 0;
    }
    unset($P);
    $g = max(1, 900 * pow(.86, $this->t / 30000) / $this->gm);
    foreach ([0, 1] as $i) {
      $P = &$this->p[$i];
      if ($P['dead'] || $P['frozen'] > 0) continue;
      $P['fall'] += $dt;
      while ($P['fall'] >= $g) {
        $P['fall'] -= $g;
        if (!$this->move($i, 0, 1)) {
          $P['fall'] = 0;
          break;
        }
      }
      $c = $P['cur'];
      if (self::hits($P['b'], $c['t'], $c['r'], $c['x'], $c['y'] + 1)) {
        $P['lock'] += $dt;
        if ($P['lock'] > 500) $this->lock($i);
      }
    }
    unset($P);
    foreach ($this->pr as $k => &$o) {
      $o['age'] += $dt;
      if ($o['age'] >= $o['dur']) {
        $this->land($o);
        unset($this->pr[$k]);
      }
    }
    unset($o);
    $this->pr = array_values($this->pr);
    $d0 = $this->p[0]['dead'];
    $d1 = $this->p[1]['dead'];
    if ($d0 || $d1) $this->over = ($d0 && $d1) ? ($this->p[0]['hp'] >= $this->p[1]['hp'] ? 0 : 1) : ($d0 ? 1 : 0);
  }
  function pub(int $i): array
  {
    $P = $this->p[$i];
    $P['b'] = array_map(fn($r) => implode('', $r), $P['b']);
    $P['q'] = array_slice($P['q'], 0, 5);
    $P['pend'] = array_map(fn($a) => ['n' => $a['n']], $P['pend']);
    foreach (['cd', 'act', 'guard', 'shield', 'shieldT', 'immune', 'surgeT', 'pop', 'brk', 'block', 'bcd', 'frozen', 'jam', 'ucd', 'msgT', 'energy', 'hp'] as $k) if (is_array($P[$k])) $P[$k] = array_map('intval', $P[$k]);
    else $P[$k] = (int)$P[$k];
    $P['times'] = array_map('intval', $P['times']);
    return $P;
  }
}
