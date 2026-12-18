/** @format */

import React, { useEffect, useRef, useState } from "react";
import { S, io, keys, setG } from "./game/game.js";
import { CH, SKILLS } from "./characters.js";
import { render, setCtx } from "./render.js";
import * as auth from "./services/authService.js";
import * as players from "./services/playerService.js";
import * as mp from "./services/multiplayerService.js";
import { tokenStore } from "./services/api.js";
import { socket } from "./services/websocketService.js";
import { Tier } from "./Leaderboards.jsx";
import "./audio.js";

const loadoutOf = () => ({ ch: S.ch, skills: [...S.skills], ult: S.ult });
const ULTS = { frozen: "Frozen", swap: "Swap Board" };
const STATUS = {
  connecting: "Connecting…",
  reconnecting: "Connection lost. Reconnecting…",
  lost: "Connection lost.",
  open: "",
};

function Loadout({ up }) {
  const toggle = (j) =>
    up({
      skills: S.skills.includes(j)
        ? S.skills.filter((x) => x != j)
        : S.skills.length < 2
          ? [...S.skills, j]
          : S.skills,
    });
  return (
    <div className='card'>
      <h3>Your loadout</h3>
      <div className='row'>
        {CH.map((c, i) => (
          <button
            key={i}
            className={S.ch == i ? "on" : ""}
            onClick={() => up({ ch: i })}
            style={{ "--c": c.c }}>
            {c.n}
          </button>
        ))}
      </div>
      <p>Passive: {CH[S.ch].p[0]}. Pick two skills, then an ultimate.</p>
      <div className='row'>
        {SKILLS.map((s, j) => (
          <button
            key={j}
            className={S.skills.includes(j) ? "on" : ""}
            onClick={() => toggle(j)}
            title={s[1]}>
            {S.skills.includes(j) ? S.skills.indexOf(j) + 1 + ". " : ""}
            {s[0]}
          </button>
        ))}
      </div>
      <div className='row'>
        {Object.entries(ULTS).map(([k, n]) => (
          <button
            key={k}
            className={S.ult == k ? "on" : ""}
            onClick={() => up({ ult: k })}>
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

function OnlineGame({ meta, onResult, roundEnd, conn }) {
  const ref = useRef(),
    [snap, setSnap] = useState(null),
    g = useRef({
      shake: 0,
      flash: 0,
      swap: 0,
      disp: { pps: 0, apm: 0, stack: 0 },
    }),
    seq = useRef(Date.now() % 1e6);
  useEffect(() => {
    setCtx(ref.current.getContext("2d"));
    let id,
      last = 0;
    const loop = (t) => {
      const dt = Math.min(50, t - (last || t));
      last = t;
      if (g.current.me) render(dt);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    const off = socket.on((m) => {
      if (m.t !== "snap") return;
      const prev = g.current,
        pl = (p, name) => ({
          ...p,
          b: p.b.map((r) => [...r].map(Number)),
          color: CH[p.ch].c,
          name,
        });
      const me = pl(m.me, meta.me.name),
        foe = pl(m.foe, meta.foe.name),
        bx = (mine) => (mine ? 190 : 650);
      const n = {
        ...prev,
        mode: "bot",
        online: true,
        t: m.rt,
        prior: m.time - m.rt,
        wins: m.wins,
        round: m.round,
        ft: m.ft,
        me,
        foe,
        fx: [],
        paused: false,
        matchOver: false,
        over:
          m.status === "intermission"
            ? roundEnd.current?.winner === roundEnd.current?.you
              ? "ROUND WON"
              : "ROUND LOST"
            : "",
        pr: m.pr
          .filter((o) => o.age >= 0)
          .map((o) => ({
            p: o.mine ? me : foe,
            age: o.age,
            dur: o.dur,
            size: o.size,
            x0: bx(o.mine) + 140,
            x1: o.surge
              ? bx(!o.mine) + 140
              : bx(!o.mine) + 60 + ((o.id * 37) % 160),
            y1: o.surge ? 340 : 260 + ((o.id * 61) % 240),
            rain: !o.surge && o.dur > 800,
          })),
      };
      g.current = n;
      setG(n);
      for (const [who, kind, a, b, c] of m.ev) {
        const actor = who === "me" ? me : foe;
        if (kind === "ann") io.announce(actor, a);
        else if (kind === "combo") io.combo(actor, a);
        else if (kind === "fx") {
          io.fx(a, actor);
          if (who === "me" && a === "garbage" && S.shake) {
            n.shake = 300;
            n.flash = 300;
          }
          if (a === "swap") n.swap = 900;
          if (a === "hit" && who === "me" && S.shake) n.shake = 250;
        } else if (kind === "snd" && who === "me") io.sound(a, b, c);
      }
      window.__onl = { snap: m };
      setSnap(m);
    });
    return () => {
      cancelAnimationFrame(id);
      off();
      setG(null);
    };
  }, []);
  useEffect(() => {
    const rev = {};
    for (const [a, k] of Object.entries(S.keys)) if (k) rev[k] = a;
    const held = {},
      send = (a) => socket.send({ t: "in", seq: ++seq.current, a });
    const down = (e) => {
      const a = rev[e.code];
      if (!a) return;
      e.preventDefault();
      if (e.repeat) return;
      const now = performance.now();
      held[a] = { next: now + (a === "soft" ? Math.max(30, S.sdf) : S.das) };
      send(a);
    };
    const up = (e) => {
      delete held[rev[e.code]];
    };
    const rep = setInterval(() => {
      const now = performance.now();
      for (const a in held) {
        const h = held[a],
          step = a === "soft" ? Math.max(30, S.sdf) : Math.max(16, S.arr);
        let n = 0;
        while (now >= h.next && n++ < 6) {
          send(a);
          h.next += step;
        }
      }
    }, 16);
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    window.__press = (a, on) => {
      if (on) {
        held[a] = {
          next:
            performance.now() + (a === "soft" ? Math.max(30, S.sdf) : S.das),
        };
        send(a);
      } else delete held[a];
    };
    return () => {
      clearInterval(rep);
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
    };
  }, []);
  const me = snap?.me.ch ?? meta.me.ch,
    pads = [
      ["left", "◀"],
      ["soft", "▼"],
      ["right", "▶"],
      ["hard", "Drop"],
      ["ccw", "↺"],
      ["r180", "180"],
      ["cw", "↻"],
      ["hold", "Hold"],
      ["s1", "S1"],
      ["s2", "S2"],
      ["ult", "Ult"],
      ...(me == 0 ? [["surge", "Surge"]] : []),
      ...(me == 1 ? [["block", "Block"]] : []),
    ];
  const banner =
    conn !== "open"
      ? STATUS[conn]
      : snap?.status === "countdown"
        ? "Match starting in " + snap.cd + "…"
        : snap?.grace != null
          ? "Opponent disconnected. They have " +
            Math.ceil(snap.grace) +
            "s to reconnect."
          : "";
  return (
    <div className='arena'>
      {banner && (
        <p className={"banner " + (conn === "open" ? "" : "bad")} role='status'>
          {banner}{" "}
          {conn === "lost" && (
            <button onClick={() => socket.retry()}>Reconnect</button>
          )}
        </p>
      )}
      <canvas ref={ref} width='1000' height='660' />
      <div className='row center'>
        <button onClick={() => socket.send({ t: "leave" })}>
          Forfeit and leave
        </button>
      </div>
      <div className='pads'>
        {pads.map(([a, l]) => (
          <button
            key={a}
            tabIndex={-1}
            onPointerDown={(e) => {
              e.preventDefault();
              window.__press(a, true);
            }}
            onPointerUp={() => window.__press(a, false)}
            onPointerLeave={() => window.__press(a, false)}>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

function Results({ r, room, onLobby, onRematch, onAgain }) {
  const you = r.you,
    w = r.winner,
    rows = [
      ["Character", (p) => CH[p.ch].n],
      ["Score", (p) => p.score],
      ["Tetris clears", (p) => p.tetris],
      ["T-Spins", (p) => p.tspins],
      ["Highest combo", (p) => p.combo],
      ["Total attacks", (p) => p.attacks],
      ["Rounds won", (p) => p.rounds],
    ];
  return (
    <>
      <h2>
        {w == null ? "Match abandoned" : w === you ? "Victory" : "Defeat"}
      </h2>
      <p>
        {r.reason === "forfeit"
          ? "A player left the match."
          : r.reason === "abandoned"
            ? "Both players disconnected, no ratings changed."
            : "Match completed."}{" "}
        {r.ranked ? "Ranked" : "Casual"}
      </p>
      <div className='scroll'>
        <table className='lb'>
          <thead>
            <tr>
              <th></th>
              {r.players.map((p, i) => (
                <th key={i}>
                  {p.avatar} {p.name}
                  {i === w ? " 🏆" : ""}
                  {i === you ? " (you)" : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([k, f]) => (
              <tr key={k}>
                <td>{k}</td>
                {r.players.map((p, i) => (
                  <td key={i}>{f(p)}</td>
                ))}
              </tr>
            ))}
            {r.ranked && (
              <tr>
                <td>Rating</td>
                {r.players.map((p, i) => (
                  <td key={i}>
                    {p.rating} ({p.delta > 0 ? "+" : ""}
                    {p.delta})
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className='row'>
        <button className='cta' onClick={onRematch}>
          {room?.rematch?.[you] ? "Waiting for opponent…" : "Rematch"}
        </button>
        <button onClick={onAgain}>Play again</button>
        <button onClick={onLobby}>Return to lobby</button>
      </div>
    </>
  );
}

export default function Online({ onBack }) {
  const [view, setView] = useState("boot"),
    [user, setUser] = useState(null),
    [err, setErr] = useState(""),
    [room, setRoom] = useState(null),
    [conn, setConn] = useState("closed"),
    [found, setFound] = useState(false),
    [result, setResult] = useState(null),
    [meta, setMeta] = useState(null),
    [code, setCode] = useState(""),
    [ft, setFt] = useState(3),
    [, tick] = useState(0);
  const roundEnd = useRef(null),
    viewRef = useRef(view);
  viewRef.current = view;
  const up = (o) => {
    Object.assign(S, o);
    io.save();
    tick((n) => n + 1);
  };
  const fail = (e) => setErr(e.message || String(e));
  const enter = async (u) => {
    setUser(u);
    socket.connect(tokenStore.get());
    setView("lobby");
    const inv = new URLSearchParams(location.search).get("room");
    if (inv)
      try {
        const r = await mp.joinRoom(inv, loadoutOf());
        socket.send({ t: "join", code: r.code });
      } catch (e) {
        fail(e);
      }
  };
  useEffect(() => {
    if (!tokenStore.get()) setView("auth");
    else
      players
        .me()
        .then(enter)
        .catch(() => {
          tokenStore.clear();
          setView("auth");
        });
    const off = socket.on((m) => {
      switch (m.t) {
        case "_status":
          setConn(m.status);
          break;
        case "room":
          setRoom(m);
          if (
            m.status === "lobby" &&
            ["lobby", "searching", "results"].includes(viewRef.current) &&
            m.players.some(Boolean)
          )
            setView("room");
          break;
        case "matched":
          setFound(true);
          socket.send({ t: "join", code: m.code });
          break;
        case "start":
          setMeta({
            me: { ...m.players[m.you], ch: m.players[m.you].loadout.ch },
            foe: {
              ...m.players[1 - m.you],
              ch: m.players[1 - m.you].loadout.ch,
            },
            you: m.you,
          });
          setFound(false);
          setView("game");
          break;
        case "resume":
          if (viewRef.current !== "game" && viewRef.current !== "results")
            setView("game");
          break;
        case "round_end":
          roundEnd.current = m;
          break;
        case "result":
          setResult(m);
          setView("results");
          break;
        case "error":
          setErr(m.msg);
          break;
      }
    });
    return () => {
      off();
      socket.close();
    };
  }, []);
  useEffect(() => {
    if (view === "game" && !meta && room) {
      const y = room.you;
      if (room.players[y] && room.players[1 - y])
        setMeta({
          me: { ...room.players[y], ch: room.players[y].loadout.ch },
          foe: { ...room.players[1 - y], ch: room.players[1 - y].loadout.ch },
          you: y,
        });
    }
  }, [view, room]);
  const ok = S.skills.length === 2,
    run =
      (f) =>
      async (...a) => {
        setErr("");
        try {
          await f(...a);
        } catch (e) {
          fail(e);
        }
      };
  const form = useRef({ u: "", p: "" }),
    [reg, setReg] = useState(false);
  const submit = run(async () => {
    const { u, p } = form.current;
    await enter(await (reg ? auth.register : auth.login)(u, p));
  });
  const quick = run(async (r) => {
    await mp.quickMatch(loadoutOf(), r);
    setFound(false);
    setView("searching");
  });
  const create = run(async () => {
    const r = await mp.createRoom(loadoutOf(), ft, false);
    socket.send({ t: "join", code: r.code });
  });
  const join = run(async () => {
    const r = await mp.joinRoom(code, loadoutOf());
    socket.send({ t: "join", code: r.code });
  });
  const lobby = () => {
    socket.send({ t: "leave" });
    setRoom(null);
    setResult(null);
    setMeta(null);
    setView("lobby");
  };
  const header = (
    <>
      {conn !== "open" && view !== "auth" && view !== "boot" && (
        <p className='banner bad' role='status'>
          {STATUS[conn] || "Offline"}{" "}
          {conn === "lost" && (
            <button onClick={() => socket.retry()}>Reconnect</button>
          )}
        </p>
      )}
      {err && (
        <p className='banner bad' role='alert'>
          {err}
        </p>
      )}
    </>
  );
  if (view === "game" && meta)
    return (
      <>
        {header}
        <OnlineGame
          meta={meta}
          onResult={setResult}
          roundEnd={roundEnd}
          conn={conn}
        />
      </>
    );
  const body = {
    boot: () => <p>Connecting…</p>,
    auth: () => (
      <>
        <h2>{reg ? "Create account" : "Log in"}</h2>
        <form
          className='card'
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}>
          <label>
            Username
            <input
              autoComplete='username'
              onChange={(e) => (form.current.u = e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type='password'
              autoComplete={reg ? "new-password" : "current-password"}
              onChange={(e) => (form.current.p = e.target.value)}
            />
          </label>
          <button className='cta'>{reg ? "Register" : "Log in"}</button>
          <button type='button' onClick={() => setReg(!reg)}>
            {reg ? "I have an account" : "Create an account"}
          </button>
        </form>
      </>
    ),
    lobby: () => (
      <>
        <h2>Online</h2>
        <p>
          {user?.avatar} {user?.username} <Tier t={user?.tier} /> {user?.rating}
        </p>
        <Loadout up={up} />
        <div className='card'>
          <h3>Quick match</h3>
          <div className='row'>
            <button className='cta' disabled={!ok} onClick={() => quick(false)}>
              Casual
            </button>
            <button className='cta' disabled={!ok} onClick={() => quick(true)}>
              Ranked
            </button>
          </div>
        </div>
        <div className='card'>
          <h3>Private match</h3>
          <div className='row'>
            {[1, 3, 5, 7, 10].map((n) => (
              <button
                key={n}
                className={ft == n ? "on" : ""}
                onClick={() => setFt(n)}>
                FT{n}
              </button>
            ))}
            <button disabled={!ok} onClick={create}>
              Create room
            </button>
          </div>
          <div className='row'>
            <input
              placeholder='Room code'
              maxLength='6'
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
            <button disabled={!ok || code.length < 6} onClick={join}>
              Join room
            </button>
          </div>
        </div>
        <div className='row'>
          <button onClick={() => setView("profile")}>My profile</button>
          <button
            onClick={() => {
              auth.logout();
              socket.close();
              setView("auth");
            }}>
            Log out
          </button>
          <button onClick={onBack}>Back</button>
        </div>
      </>
    ),
    searching: () => (
      <>
        <h2>{found ? "Opponent found" : "Searching for opponent…"}</h2>
        <p>
          {found
            ? "Match starting…"
            : "Looking for a player with a similar rating."}
        </p>
        <button
          onClick={run(async () => {
            await mp.cancelMatchmaking();
            setView("lobby");
          })}
          disabled={found}>
          Cancel
        </button>
      </>
    ),
    room: () => {
      const y = room?.you ?? 0,
        host = room?.players[y]?.uid === room?.host;
      return (
        <>
          <h2>Room {room?.code}</h2>
          <p>
            {room?.ranked ? "Ranked" : "Casual"} · FT{room?.ft} ·{" "}
            {room?.players.every(Boolean)
              ? "Both players here"
              : "Waiting for opponent…"}
          </p>
          <p>
            Invite a friend:{" "}
            <button
              onClick={() =>
                navigator.clipboard?.writeText(
                  location.origin + location.pathname + "?room=" + room.code,
                )
              }>
              Copy invite link
            </button>
          </p>
          <div className='versus'>
            {room?.players.map((p, i) =>
              p ? (
                <div
                  className='panel'
                  key={i}
                  style={{ "--c": CH[p.loadout.ch].c }}>
                  <h3>
                    {p.avatar} {p.name}
                    {i === y ? " (you)" : ""}
                  </h3>
                  <Tier t={p.tier} />
                  <b>{CH[p.loadout.ch].n}</b>
                  <p>Passive: {CH[p.loadout.ch].p[0]}</p>
                  <p>{p.loadout.skills.map((j) => SKILLS[j][0]).join(" + ")}</p>
                  <p>Ultimate: {ULTS[p.loadout.ult]}</p>
                  <p>
                    {p.connected
                      ? p.ready
                        ? "✔ Ready"
                        : "Not ready"
                      : "Disconnected"}
                  </p>
                </div>
              ) : (
                <div className='panel' key={i}>
                  <p>Empty slot</p>
                </div>
              ),
            )}
          </div>
          <Loadout up={up} />
          <div className='row'>
            <button
              className='cta'
              onClick={() =>
                socket.send({
                  t: "ready",
                  ready: !room?.players[y]?.ready,
                  loadout: loadoutOf(),
                })
              }>
              {room?.players[y]?.ready ? "Unready" : "Ready"}
            </button>
            {host && (
              <button
                className='cta'
                onClick={() => socket.send({ t: "start" })}>
                Start match
              </button>
            )}
            <button onClick={lobby}>Leave room</button>
          </div>
        </>
      );
    },
    results: () =>
      result && (
        <Results
          r={result}
          room={room}
          onLobby={lobby}
          onRematch={() => socket.send({ t: "rematch" })}
          onAgain={run(async () => {
            socket.send({ t: "leave" });
            setRoom(null);
            setMeta(null);
            await mp.quickMatch(loadoutOf(), !!result.ranked);
            setFound(false);
            setResult(null);
            setView("searching");
          })}
        />
      ),
    profile: () => null,
  };
  if (view === "profile") {
    const P = React.lazy(() => import("./Profile.jsx"));
    return (
      <React.Suspense fallback={<p>Loading…</p>}>
        <P onBack={() => setView("lobby")} />
      </React.Suspense>
    );
  }
  return (
    <>
      {header}
      {body[view]()}
    </>
  );
}
