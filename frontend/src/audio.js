/** @format */

import { S, io, G } from "./game/game.js";
import SCRIPT from "./voiceScript.json";
/* Audio manager. It only reacts to events the game engine reports (io.announce, io.fx, io.sound);
   it never works out game results itself. Voices: public/sounds/characters/<name>/<clip>.mp3 */
export const SFX = {
  tspin: ["T-Spin", [880, 1320], 0.05, "square"],
  tmini: ["T-Spin Mini", [990, 880], 0.04, "sine"],
  tsd: ["T-Spin Double", [220, 660, 990], 0.09, "sawtooth"],
  tst: ["T-Spin Triple", [165, 330, 660, 1320], 0.13, "sawtooth"],
  single: ["Single", [392], 0.09, "triangle"],
  double: ["Double", [392, 523], 0.08, "triangle"],
  triple: ["Triple", [392, 523, 659], 0.08, "triangle"],
  quad: ["Four lines", [131, 523, 784, 1047], 0.12, "square"],
  b2b: ["Back-to-back stack", [740, 1109], 0.07, "triangle"],
  bbreak: ["Back-to-back break", [300, 190, 120], 0.12, "sawtooth"],
  combo: ["Combo", [587, 698], 0.05, "sine"],
  pc: ["Perfect clear", [523, 659, 784, 1047, 1319, 1568], 0.09, "triangle"],
  sgain: ["Surge stacked", [1500, 1800], 0.03, "sine"],
  sactive: ["Surge attack", [110, 220, 440, 880, 1760], 0.1, "square"],
};

const NAMES = ["chuknak", "tiny", "lucky", "daomingsi"],
  CLIPS = Object.keys(SCRIPT.chars.chuknak.lines);
let ac,
  N,
  note = 0;
const buf = {},
  last = {},
  fxAt = {};
let cur = null,
  pending = null,
  lastStart = 0,
  loading;
function ctx() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    N = {};
    for (const k of ["master", "duck", "music", "sfx", "v1", "v2"]) {
      N[k] = ac.createGain();
    }
    N.master.connect(ac.destination);
    N.duck.connect(N.master);
    N.music.connect(N.duck);
    N.sfx.connect(N.master);
    N.v1.connect(N.master);
    N.v2.connect(N.master);
    N.v1.connect(N.duck) && 0;
  }
  const t = ac.currentTime,
    set = (g, v) => g.gain.setTargetAtTime(v, t, 0.02);
  set(N.master, S.vol);
  set(N.music, S.music ? S.mv : 0);
  set(N.sfx, S.sfx ? S.sv : 0);
  set(N.v1, S.vo1 ? S.av1 : 0);
  set(N.v2, S.vo2 ? S.av2 : 0);
  return ac;
}
export function unlock() {
  ctx();
  if (ac.state != "running") ac.resume();
  preload();
}
const once = () => {
  unlock();
  if (ac.state == "running") {
    removeEventListener("pointerdown", once);
    removeEventListener("keydown", once);
  }
};
addEventListener("pointerdown", once);
addEventListener("keydown", once);
async function fetchClip(c, k) {
  const inl = window.__VOICE && window.__VOICE[c + "/" + k];
  if (inl) {
    const b = atob(inl),
      u = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u.buffer;
  }
  const r = await fetch("sounds/characters/" + c + "/" + k + ".mp3");
  if (!r.ok) throw 0;
  return r.arrayBuffer();
}
const decode = (b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no));
export function preload() {
  if (loading) return loading;
  ctx();
  loading = Promise.all(
    NAMES.flatMap(
      (c) => (
        (buf[c] = {}),
        CLIPS.map(async (k) => {
          try {
            buf[c][k] = await decode(await fetchClip(c, k));
          } catch (e) {}
        })
      ),
    ),
  );
  return loading;
}
export const stats = () =>
  Object.fromEntries(NAMES.map((c) => [c, Object.keys(buf[c] || {}).length]));
/* ---- voice: one announcer at a time, with priorities ---- */
const HIGH = /^(tspin|tetris|perfect|all-clear|ult$|frozen|swap|surge)/,
  VARIANTS = {
    tspin: ["tspin", "tspin-2"],
    single: ["single", "single-2"],
    double: ["double", "double-2"],
    triple: ["triple", "triple-2"],
  };
const prioOf = (k) =>
  k == "victory" || k == "defeat"
    ? 4
    : HIGH.test(k) || (/^combo-(\d+)/.test(k) && +RegExp.$1 >= 5)
      ? 3
      : 2;
export function announce(p, key) {
  if (!p || (!ac && !window.AudioContext && !window.webkitAudioContext)) return;
  ctx();
  const me = p == G.me;
  if (!(me ? S.vo1 : S.vo2)) return;
  const name = NAMES[p.ch],
    v = VARIANTS[key];
  if (v) {
    const lk = name + key;
    key = v.find((x) => x != last[lk]) || v[0];
    last[lk] = key;
  }
  const pr = prioOf(key),
    now = performance.now();
  if (pr < 3 && now - lastStart < S.cd) return;
  if (cur) {
    if (pr > cur.prio) {
      stopVoice();
    } else {
      if (pr >= 2 && (!pending || pr >= pending.pr))
        pending = { p, name, key, pr, me, at: now };
      return;
    }
  }
  speak(name, key, pr, me);
}
export const announceCombo = (p, n) => announce(p, "combo-" + n);
function stopVoice() {
  if (!cur) return;
  try {
    cur.src?.stop();
  } catch (e) {}
  speechSynthesis?.cancel?.();
  clearTimeout(cur.t);
  cur = null;
}
function speak(name, key, pr, me) {
  const b = buf[name]?.[key];
  lastStart = performance.now();
  const t = ac.currentTime;
  N.duck.gain.setTargetAtTime(0.35, t, 0.03);
  const done = () => {
    N.duck.gain.setTargetAtTime(1, ac.currentTime, 0.2);
    cur = null;
    if (pending && performance.now() - pending.at < 2500) {
      const q = pending;
      pending = null;
      speak(q.name, q.key, q.pr, q.me);
    } else pending = null;
  };
  if (b) {
    const src = ac.createBufferSource();
    src.buffer = b;
    src.connect(me ? N.v1 : N.v2);
    src.onended = () => {
      if (cur && cur.src == src) done();
    };
    cur = { src, prio: pr };
    src.start();
  } else if (S.tts && window.speechSynthesis) {
    const c = SCRIPT.chars[name],
      u = new SpeechSynthesisUtterance(c.lines[key]);
    u.rate = c.tts.rate;
    u.pitch = c.tts.pitch;
    u.volume = (me ? S.av1 : S.av2) * S.vol;
    cur = { prio: pr };
    u.onend = done;
    u.onerror = done;
    speechSynthesis.speak(u);
  } else cur = null;
}
export function preview(ch) {
  unlock();
  stopVoice();
  pending = null;
  speak(NAMES[ch], "preview", 4, true);
}
export function testVoice(ch, me) {
  unlock();
  stopVoice();
  pending = null;
  speak(NAMES[ch], "tspin-double", 4, me);
}
/* ---- effects ---- */
const tone = (f, d, type = "square", v = 0.3, to = 0, when = 0) => {
  const o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime + when;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g).connect(N.sfx);
  o.start(t);
  o.stop(t + d + 0.02);
};
const noise = (d, type, f, v = 0.5, when = 0) => {
  const n = (ac.sampleRate * d) | 0,
    b = ac.createBuffer(1, n, ac.sampleRate),
    a = b.getChannelData(0);
  for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(),
    fl = ac.createBiquadFilter(),
    g = ac.createGain(),
    t = ac.currentTime + when;
  s.buffer = b;
  fl.type = type;
  fl.frequency.value = f;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(fl).connect(g).connect(N.sfx);
  s.start(t);
};
const FX = {
  move: [1, () => tone(300, 0.03, "square", 0.2)],
  rotate: [1, () => tone(520, 0.05, "triangle", 0.3, 760)],
  softdrop: [1, () => tone(190, 0.03, "sine", 0.25)],
  harddrop: [
    1,
    () => {
      noise(0.12, "lowpass", 500, 0.9);
      tone(120, 0.12, "sine", 0.7, 45);
    },
  ],
  lock: [1, () => tone(150, 0.05, "square", 0.3)],
  garbage: [
    2,
    () => {
      noise(0.35, "lowpass", 260, 1);
      tone(75, 0.3, "sawtooth", 0.4, 35);
    },
  ],
  hit: [
    2,
    () => {
      noise(0.2, "bandpass", 900, 0.9);
      tone(160, 0.2, "square", 0.4, 60);
    },
  ],
  blocked: [
    2,
    () => {
      tone(880, 0.1, "triangle", 0.5);
      tone(1320, 0.2, "sine", 0.4, 0, 0.05);
      noise(0.06, "highpass", 4000, 0.3);
    },
  ],
  blockOn: [2, () => tone(300, 0.25, "sine", 0.4, 700)],
  skill: [
    2,
    () => {
      tone(440, 0.1, "square", 0.35, 880);
      tone(880, 0.14, "triangle", 0.3, 1320, 0.08);
    },
  ],
  ultready: [
    2,
    () =>
      [660, 880, 1320].forEach((f, i) =>
        tone(f, 0.2, "sine", 0.4, 0, i * 0.09),
      ),
  ],
  ult: [
    3,
    () => {
      tone(110, 0.5, "sawtooth", 0.4, 1760);
      noise(0.5, "highpass", 1500, 0.4);
    },
  ],
  surge: [
    3,
    () => {
      tone(220, 0.4, "sawtooth", 0.4, 1320);
      noise(0.35, "bandpass", 2000, 0.5);
    },
  ],
  freeze: [
    3,
    () => {
      noise(0.7, "highpass", 6000, 0.6);
      [2093, 2637, 3136].forEach((f, i) =>
        tone(f, 0.5, "sine", 0.25, 0, i * 0.06),
      );
    },
  ],
  swap: [
    3,
    () => {
      tone(300, 0.35, "sine", 0.5, 1400);
      tone(1400, 0.35, "sine", 0.5, 300, 0.35);
      tone(305, 0.35, "sine", 0.3, 1410);
    },
  ],
  victory: [
    4,
    () =>
      [523, 659, 784, 1047].forEach((f, i) =>
        tone(f, 0.3, "triangle", 0.45, 0, i * 0.13),
      ),
  ],
  defeat: [
    4,
    () =>
      [392, 330, 262, 196].forEach((f, i) =>
        tone(f, 0.35, "sawtooth", 0.3, 0, i * 0.18),
      ),
  ],
};
export function fx(key, p) {
  const e = FX[key];
  if (!e || !S.sfx) return;
  if (p && p != G.me && e[0] == 1) return;
  ctx();
  const now = performance.now();
  if (e[0] == 1 && (now - (fxAt[key] || 0) < 45 || cur?.prio >= 3)) return;
  fxAt[key] = now;
  e[1]();
}
/* ---- old keyed effects (clears) and music ---- */
function play(k, pitch = 1, wait = 0) {
  if (S.snd[k] === false) return;
  ctx();
  const [, notes, d, type] = SFX[k];
  notes.forEach((f, i) => {
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime + wait / 1000 + i * d * 0.7;
    o.type = type;
    o.frequency.value = f * pitch;
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(N.sfx);
    o.start(t);
    o.stop(t + d);
  });
}
io.sound = play;
io.announce = announce;
io.fx = fx;
io.combo = announceCombo;
setInterval(() => {
  if (!ac || ac.state != "running" || !S.music || !G || G.paused || G.over)
    return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime;
  o.frequency.value = [110, 165, 131, 196, 98, 147, 123, 185][note++ % 8];
  g.gain.setValueAtTime(0.25, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
  o.connect(g).connect(N.music);
  o.start();
  o.stop(t + 0.36);
}, 300);
export { play };
window.__rift = { stats, preview, announce };
