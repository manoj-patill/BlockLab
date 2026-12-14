/// <reference types="vite/client" />
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Box,
  Boxes,
  BookOpen,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  Link2,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Activity,
  Pickaxe,
  PlusCircle,
  X,
  CheckCircle2,
  AlertTriangle,
  Layers,
  UserRound,
  History,
  FlaskConical,
  Hash,
} from "lucide-react";
import WorkerJob from "./miner?worker&inline";
import {
  Block,
  Tx,
  Keys,
  sign,
  inspect,
  validate,
  block,
  balance,
  fresh,
  names,
  digest,
} from "./chain";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/400.css";
import "./style.css";
function Cube({ id }: { id: number }) {
  return (
    <svg
      className="cube"
      viewBox="0 0 80 84"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    >
      <defs>
        <linearGradient id={"g" + id} x2="1" y2="1">
          <stop stopColor="currentColor" stopOpacity=".85" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".03" />
        </linearGradient>
      </defs>
      <path fill={"url(#g" + id + ")"} d="M40 3 74 22V61L40 81 6 61V22Z" />
      <path fill="currentColor" fillOpacity=".4" d="M6 22 40 3 74 22 40 42Z" />
      <path fill="#060918" fillOpacity=".38" d="M40 42 74 22V61L40 81Z" />
      {[1, 2].map((k) => (
        <g key={k} strokeWidth=".8" opacity=".7">
          <path
            d={`M6 ${22 + 13 * k}l34 20 34-20 M${6 + k * 11.33} ${22 + k * 6.67}l34-19 M${6 + k * 11.33} ${22 + k * 6.67}v39 M${74 - k * 11.33} ${22 + k * 6.67}l-34-19 M${74 - k * 11.33} ${22 + k * 6.67}v39`}
          />
        </g>
      ))}
      <path stroke="white" opacity=".8" d="M6 22 40 42 74 22 M40 42V81" />
    </svg>
  );
}
import { Network, Wallet, ShieldX, Server, Send, KeyRound } from "lucide-react";
import "./network.css";
const short = (v: string) => v.slice(0, 8) + "…" + v.slice(-6),
  pause = () => new Promise((r) => setTimeout(r, 620));
const tabs = ["Explorer", "Wallets", "Network", "Attack simulator"],
  icons = [Layers, Wallet, Network, ShieldX];
type Lab = { keys: Keys; a: Block[]; pending?: Tx };
const key = "BlockLab-network-v2";
async function load(): Promise<Lab> {
  try {
    const l = JSON.parse(localStorage.getItem(key)!);
    const r = await validate(l.keys, l.a);
    if (r.ok && l.a.length >= 3) {
      if (l.pending) {
        const pendingCheck = await inspect(l.keys, r.coins, l.pending);
        if (!pendingCheck.signature || !pendingCheck.funds) throw Error();
      }
      return l;
    }
  } catch {}
  return fresh();
}
function App() {
  const [lab, store] = useState<Lab>(),
    [page, P] = useState(0),
    [busy, B] = useState(false),
    [msg, M] = useState(""),
    [stage, S] = useState(0),
    [count, C] = useState(0),
    [votes, Q] = useState(0),
    [attack, A] = useState<Block[]>(),
    [phase, F] = useState(0),
    [value, V] = useState(500),
    [d, D] = useState(3),
    [modal, show] = useState(""),
    [index, select] = useState(0),
    [stats, T] = useState(""),
    [result, R] = useState<Awaited<ReturnType<typeof validate>>>(),
    [saved, save] = useState(true),
    [from, U] = useState("Alice"),
    [to, Y] = useState("Bob"),
    [reason, H] = useState(""),
    [probe, J] = useState<Tx>();
  const rail = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    cancel = useRef<() => void>(),
    nodes = useRef<Block[][]>([]);
  async function commit(l: Lab) {
    const r = await validate(l.keys, l.a);
    if (!r.ok) throw Error("Invalid chain");
    nodes.current = [0, 1, 2].map(() => structuredClone(l.a));
    R(r);
    store(l);
    try {
      localStorage.setItem(key, JSON.stringify(l));
    } catch {
      save(false);
    }
  }
  useEffect(() => {
    load()
      .then(async (l) => {
        await commit(l);
        if (l.pending) {
          S(2);
          C(3);
        }
      })
      .catch(() =>
        M(
          "Open this file in Chrome or serve it on localhost to enable Web Crypto.",
        ),
      );
  }, []);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal]);
  if (!lab || !result)
    return (
      <main>
        <p>{msg || "Preparing three local nodes…"}</p>
      </main>
    );
  const { keys, a, pending } = lab,
    coins = result.coins,
    valid = true,
    bad = -1,
    b = a[index] || a[0],
    tip = a.at(-1)!,
    tx = pending || probe || tip;
  function go(i: number) {
    P(i);
    M("");
    window.scrollTo(0, 0);
  }
  async function run(fn: () => Promise<void>) {
    B(true);
    M("");
    try {
      await fn();
    } catch (e) {
      M((e as Error).message);
      S(pending ? 2 : 0);
      C(pending ? 3 : 0);
    } finally {
      T("");
      B(false);
      cancel.current = undefined;
    }
  }
  function mine(list: Block[], start: number): Promise<Block[]> {
    return new Promise((resolve, reject) => {
      const w = new WorkerJob();
      cancel.current = () => {
        w.terminate();
        reject(Error("Mining canceled. No changes saved."));
      };
      T("Searching for a valid nonce…");
      w.onmessage = ({ data }) => {
        if (data.b)
          T(
            "Block #" +
              data.b.i +
              " · Nonce " +
              data.b.n +
              " · " +
              Math.round(data.b.ms) +
              " ms",
          );
        else {
          w.terminate();
          cancel.current = undefined;
          T("");
          resolve(data.a);
        }
      };
      w.onerror = () => {
        w.terminate();
        reject(Error("Mining worker unavailable."));
      };
      w.postMessage({ a: list, start });
    });
  }
  async function broadcast(t: Tx, replay = false) {
    go(2);
    J(t);
    S(1);
    C(0);
    for (const [i, node] of nodes.current.entries()) {
      const r = await validate(keys, node);
      const test = await inspect(keys, r.coins, t);
      await pause();
      if (replay && test.unspent) throw Error("Expected spent inputs");
      if (!replay && (!test.signature || !test.funds))
        throw Error("Invalid transaction");
      C(i + 1);
    }
    if (replay) {
      S(6);
      return;
    }
    await commit({ keys, a, pending: t });
    S(2);
  }
  async function confirm() {
    S(3);
    C(0);
    await pause();
    const list = await mine([...a, block(a, pending!, d)], a.length);
    S(4);
    for (const [i, node] of nodes.current.entries()) {
      const candidate = await validate(keys, [
        ...node,
        structuredClone(list.at(-1)!),
      ]);
      if (!candidate.ok || candidate.work <= result!.work)
        throw Error("Node rejected candidate");
      await pause();
      C(i + 1);
    }
    await commit({ keys, a: list });
    J(undefined);
    S(5);
    A(undefined);
    F(0);
  }
  async function edit() {
    const copy = structuredClone(a);
    copy[1].value = value;
    const check = await validate(keys, copy);
    H(
      check.checks?.signature
        ? ""
        : "Signature invalid" +
            (check.checks?.funds ? "" : " · Insufficient funds"),
    );
    A(copy);
    F(1);
  }
  async function sendAttack() {
    F(3);
    Q(0);
    for (const [i, node] of nodes.current.slice(0, 2).entries()) {
      const r = await validate(keys, structuredClone(attack!));
      if (r.ok || r.checks?.signature !== false || node[1].value !== 5)
        throw Error("Unexpected validation result");
      await pause();
      Q(i + 1);
    }
    F(4);
  }
  const replay = stage === 6 || (stage === 1 && probe?.id === tip.id);
  const attackChecks = attack && phase >= 2;
  const labels = [
    "Signed",
    "Broadcast",
    "Mempool",
    "Mining",
    "Block sent",
    "Confirmed",
  ];
  return (
    <>
      <header>
        <nav>
          <strong>
            <Boxes />
            BlockLab
          </strong>
          {tabs.map((n, i) => {
            const Icon = icons[i];
            return (
              <button
                key={n}
                disabled={busy}
                className={i === page ? "on" : ""}
                onClick={() => go(i)}
              >
                <Icon />
                {n}
              </button>
            );
          })}
          <button className="guide" onClick={() => show("Lab guide")}>
            <BookOpen />
            Guide
          </button>
        </nav>
      </header>
      <main>
        <div className="title">
          <h1>
            {
              [
                "Blockchain explorer",
                "Wallets",
                "Network flow",
                "Attack simulator",
              ][page]
            }
          </h1>
          <button
            disabled={busy}
            className="outline"
            onClick={() => show("Reset simulation?")}
          >
            <RotateCcw />
            Reset
          </button>
        </div>
        {page === 0 && (
          <>
            <section className="stage">
              <div className="bar">
                <span className="status">
                  <ShieldCheck />
                  Chain valid
                </span>
                {a.length} blocks · 3 nodes
                <div className="arrows">
                  {[-1, 1].map((n) => (
                    <button
                      key={n}
                      aria-label={n < 0 ? "Previous" : "Next"}
                      onClick={() =>
                        rail.current?.scrollBy({
                          left:
                            n *
                            (rail.current.firstElementChild!.clientWidth + 44),
                          behavior: "smooth",
                        })
                      }
                    >
                      {n < 0 ? <ChevronLeft /> : <ChevronRight />}
                    </button>
                  ))}
                </div>
              </div>
              <div ref={rail} className="rail">
                {a.map((x, i) => {
                  const wrong = false,
                    affected = false;
                  return (
                    <React.Fragment key={i}>
                      {i > 0 && (
                        <div className="link">
                          <Link2 />
                        </div>
                      )}
                      <button
                        className="card"
                        style={
                          {
                            "--accent": wrong
                              ? "#ff7987"
                              : affected
                                ? "#ffc272"
                                : ["#4bf2c4", "#67b3ff", "#b598ff"][i % 3],
                          } as React.CSSProperties
                        }
                        onClick={() => {
                          select(i);
                          show("Block #" + i);
                        }}
                      >
                        <div className="top">
                          <Cube id={i} />
                          <div>
                            <small>
                              {wrong
                                ? "Invalid"
                                : affected
                                  ? "Affected"
                                  : i === 0
                                    ? "Genesis block"
                                    : "Block"}
                            </small>
                            <h2>#{String(i).padStart(2, "0")}</h2>
                          </div>
                          <ArrowUpRight />
                        </div>
                        <div className="transfer">
                          <b>{x.from}</b>
                          <ArrowRight />
                          <b>{x.to}</b>
                          <em>{x.value} LAB</em>
                        </div>
                        <div className="row">
                          Previous hash<code>{short(x.p)}</code>
                        </div>
                        <div className="row">
                          Block hash<code>{short(x.h)}</code>
                        </div>
                        <div className="row">
                          Nonce<code>{x.n.toLocaleString()}</code>
                        </div>
                        <div className="end">
                          {wrong || affected ? (
                            <AlertTriangle />
                          ) : (
                            <CheckCircle2 />
                          )}
                          {false
                            ? "Checking"
                            : wrong
                              ? "Hash mismatch"
                              : affected
                                ? "Affected"
                                : "Verified"}
                          <span>
                            {x.ms != null ? x.ms.toFixed(1) + " ms · " : ""}
                            Difficulty {x.d}
                          </span>
                        </div>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            </section>
            <section className="new split">
              <div>
                <h2>
                  <Network />
                  {pending ? "One pending transaction" : "Follow a payment"}
                </h2>
                <p>
                  {pending
                    ? "Mine the pending transfer to confirm it."
                    : "Sign a transfer and watch all three nodes verify it."}
                </p>
              </div>
              <button
                className="outline"
                onClick={() => show("Mining history")}
              >
                <History />
                Mining history
              </button>
              <button className="primary" onClick={() => go(pending ? 2 : 1)}>
                {pending ? "View network" : "Send LAB"}
                <ArrowRight />
              </button>
            </section>
          </>
        )}
        {page === 1 && (
          <>
            <div className="grid">
              {names.map((n, i) => (
                <section className="wallet" key={n}>
                  <h2>
                    <Wallet />
                    {n}
                  </h2>
                  <h1>{balance(coins, n)} LAB</h1>
                  <small>
                    {[...coins.values()].filter((c) => c.owner === n).length}{" "}
                    unspent outputs
                  </small>
                </section>
              ))}
            </div>
            <section className="new">
              <h2>
                <KeyRound />
                Sign a payment
              </h2>
              {pending ? (
                <>
                  <p>One payment is waiting. Mine it before sending another.</p>
                  <button className="primary" onClick={() => go(2)}>
                    View network
                  </button>
                </>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const value = Number(
                      new FormData(e.currentTarget).get("amount"),
                    );
                    run(async () => {
                      if (from === to)
                        throw Error("Choose a different recipient.");
                      await broadcast(await sign(keys, coins, from, to, value));
                    });
                  }}
                >
                  <label>
                    From
                    <select value={from} onChange={(e) => U(e.target.value)}>
                      {names.map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    To
                    <select value={to} onChange={(e) => Y(e.target.value)}>
                      {names.map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Amount (LAB)
                    <input
                      type="number"
                      required
                      min="1"
                      max="999999"
                      name="amount"
                      defaultValue="10"
                    />
                  </label>
                  <button disabled={busy} className="primary">
                    <Send />
                    Sign & broadcast
                  </button>
                </form>
              )}
              <p>
                Balances change after confirmation. All four wallets are
                simulated on this device.
              </p>
            </section>
          </>
        )}
        {page === 2 && (
          <>
            <section className="stage panel">
              <div className="split">
                <h2>
                  <Send />
                  {tx.from} → {tx.to} · {tx.value} LAB
                </h2>
                <span className="status">
                  {replay
                    ? "Replay test"
                    : pending || busy
                      ? "Live payment"
                      : "Confirmed block #" + tip.i}
                </span>
              </div>
              <div className={busy ? "steps moving" : "steps"}>
                {labels.map((l, i) => (
                  <div
                    key={l}
                    className={
                      i <= (stage === 0 ? 5 : replay ? 1 : stage) ? "lit" : ""
                    }
                  >
                    <b>{i + 1}</b>
                    {l}
                  </div>
                ))}
              </div>
              <div className="nodes">
                {["A", "B", "C"].map((n, i) => {
                  const done = !stage || stage === 5 || i < count;
                  return (
                    <section
                      key={n}
                      className={
                        busy && count === i && [1, 4].includes(stage)
                          ? "pulse"
                          : ""
                      }
                    >
                      <h2>
                        <Server />
                        Node {n}
                      </h2>
                      <p>
                        Height {tip.i + Number(stage === 4 && done)} ·{" "}
                        {stage === 4 && done ? "New block" : short(tip.h)}
                      </p>
                      <b className={replay && done ? "error" : "green"}>
                        {replay && done
                          ? "Rejected · spent input"
                          : stage === 3
                            ? i
                              ? "Awaiting block"
                              : "Mining…"
                            : !done
                              ? "Waiting…"
                              : stage === 1 || stage === 2
                                ? "Signature valid · queued"
                                : "✓ Block verified"}
                      </b>
                    </section>
                  );
                })}
              </div>
            </section>
            <section className="new">
              <h2 aria-live="polite">
                {replay
                  ? "Double-spend test"
                  : [
                      "Last confirmed payment",
                      "Checking signatures and inputs…",
                      "Mempool · 1 pending",
                      "Node A is mining",
                      "Verifying the new block…",
                      "Confirmed by all three nodes",
                    ][stage]}
              </h2>
              <p>
                {replay
                  ? "The original signature still verifies, but this payment already spent its inputs. No new funds move."
                  : pending
                    ? "Each node checks ownership and available inputs. The payment waits here until a block is mined."
                    : "All copies agree. Send a new payment to see it travel between nodes."}
              </p>
              {!busy &&
                (pending ? (
                  <div className="split">
                    <label>
                      Difficulty
                      <select value={d} onChange={(e) => D(+e.target.value)}>
                        {[1, 2, 3, 4].map((n) => (
                          <option value={n} key={n}>
                            {n} leading zero{n === 1 ? "" : "s"}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button className="primary" onClick={() => run(confirm)}>
                      <Pickaxe />
                      Mine block
                    </button>
                  </div>
                ) : (
                  <div className="split">
                    <button
                      className="outline"
                      onClick={() => run(() => broadcast(tip, true))}
                    >
                      Replay spent payment
                    </button>
                    <button className="primary" onClick={() => go(1)}>
                      Send LAB <ArrowRight />
                    </button>
                  </div>
                ))}
            </section>
          </>
        )}

        {page === 3 && (
          <>
            <section className="stage panel">
              <div className="split">
                <h2>
                  <ShieldX />
                  Alice → Bob · Block #1
                </h2>
                <span className="status">Isolated experiment</span>
              </div>
              <p>
                Alice signed 5 LAB using a 100 LAB input. Edit only Node C’s
                local copy.
              </p>
              {["A", "B", "C"].map((n, i) => {
                const evil = i === 2 && attack,
                  chain = evil ? attack! : a;
                return (
                  <div className="branch" key={n}>
                    <b>
                      <Server /> Node {n}
                      {i === 2 ? " · Attacker" : ""}
                    </b>
                    <div className="chain">
                      {chain.slice(0, 3).map((x, k) => (
                        <React.Fragment key={k}>
                          {k > 0 && <ArrowRight />}
                          <span className={evil && k === 1 ? "corrupt" : ""}>
                            {k === 1 ? x.value + " LAB" : k ? "#2" : "#0"}
                            <code>{short(x.h).slice(0, 8)}</code>
                          </span>
                        </React.Fragment>
                      ))}
                      {a.length > 3 && <small>+{a.length - 3}</small>}
                    </div>
                    <b
                      className={
                        evil || (i < 2 && phase >= 3 && i < votes)
                          ? "error"
                          : "green"
                      }
                    >
                      {evil
                        ? phase === 1
                          ? "Hash mismatch"
                          : "Invalid signature"
                        : phase >= 3 && i < votes
                          ? "Rejected · kept 5 LAB"
                          : phase === 3
                            ? "Checking…"
                            : "✓ Original"}
                    </b>
                  </div>
                );
              })}
            </section>
            <section className="new">
              <div className="split">
                <h2 aria-live="polite">
                  {
                    [
                      "1. Edit the payment",
                      "2. Repair the hashes",
                      "3. Send the altered chain",
                      "Peers are checking…",
                      "Network rejected the edit",
                    ][phase]
                  }
                </h2>
                {phase > 0 && (
                  <button
                    disabled={busy}
                    className="outline"
                    onClick={() => {
                      F(0);
                      A(undefined);
                    }}
                  >
                    Try again
                  </button>
                )}
              </div>
              {!phase ? (
                <>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      run(edit);
                    }}
                  >
                    <label>
                      Replace 5 LAB with
                      <select
                        value={value}
                        onChange={(e) => V(+e.target.value)}
                      >
                        <option value={500}>500 LAB · exceeds funds</option>
                        <option value={6}>6 LAB · within funds</option>
                      </select>
                    </label>
                    <button className="primary" disabled={busy}>
                      Tamper with copy
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <div className="checks">
                    {[
                      ["Hashes & links", attackChecks],
                      [
                        phase === 1 ? "Re-mining needed" : "Proof of work",
                        attackChecks,
                      ],
                      ["Alice’s signature", false],
                      ["Enough funds", !reason.includes("Insufficient")],
                    ].map(([l, ok]) => (
                      <b key={String(l)} className={ok ? "green" : "error"}>
                        {ok ? "✓" : "✕"} {l}
                      </b>
                    ))}
                  </div>
                  <p>
                    {phase === 1
                      ? "The stored hash still describes 5 LAB. Re-mine the changed block and its descendants."
                      : "Re-mining changed the hashes. Alice’s signature still covers 5 LAB, so it fails for " +
                        value +
                        " LAB."}{" "}
                    {value === 500
                      ? "The input also falls 400 LAB short."
                      : "Even with enough funds, neither peer can accept this edit."}{" "}
                    {phase === 4
                      ? "Both peers keep the original chain. Only valid chains compete on accumulated work."
                      : ""}
                  </p>
                  {!busy && phase === 1 && (
                    <button
                      className="primary"
                      onClick={() =>
                        run(async () => {
                          const copy = await mine(attack!, 1);
                          for (const [i, x] of copy.entries())
                            if (
                              (await digest(x)) !== x.h ||
                              !x.h.startsWith("0".repeat(x.d)) ||
                              (i && x.p !== copy[i - 1].h)
                            )
                              throw Error("Invalid proof");
                          A(copy);
                          F(2);
                        })
                      }
                    >
                      <Pickaxe />
                      Re-mine copy
                    </button>
                  )}
                  {!busy && phase === 2 && (
                    <button className="primary" onClick={() => run(sendAttack)}>
                      <Send />
                      Broadcast attack
                    </button>
                  )}
                  {phase === 4 && (
                    <button className="outline" onClick={() => go(0)}>
                      View original chain
                    </button>
                  )}
                </>
              )}
            </section>
          </>
        )}
        {stats && (
          <div className="split">
            <p>{stats}</p>
            <button className="outline" onClick={() => cancel.current?.()}>
              Cancel mining
            </button>
          </div>
        )}
        {msg && (
          <p role="alert" className="error">
            {msg}
          </p>
        )}
        <footer>
          <FlaskConical />
          {saved ? "Local simulation" : "Session only"} · No real currency
          <span>Proof of Work</span>
        </footer>
      </main>
      <dialog ref={dialog} onCancel={() => show("")}>
        <div className="title">
          <h2>{modal}</h2>
          <button aria-label="Close" onClick={() => show("")}>
            <X />
          </button>
        </div>
        {modal.startsWith("Block") && (
          <>
            <p>
              {b.from} → {b.to} · {b.value} LAB · {a.length - b.i} confirmations
            </p>
            Previous hash<pre>{b.p}</pre>Block hash<pre>{b.h}</pre>Nonce {b.n} ·
            Difficulty {b.d}
            {b.i ? (
              <>
                <p>✓ Verified ECDSA signature</p>
                <pre>
                  {b.sig.map((v) => v.toString(16).padStart(2, "0")).join("")}
                </pre>
                Spent inputs<pre>{b.inputs.join(" ")}</pre>
              </>
            ) : (
              <p>Initial funds · Alice 100, Bob 50, Maya 25, Alex 10</p>
            )}
          </>
        )}
        {modal === "Mining history" &&
          a
            .slice()
            .reverse()
            .map((x) => (
              <p key={x.i}>
                #{x.i} · Difficulty {x.d} · {x.n + 1} attempts · Expected{" "}
                {16 ** x.d} · {x.ms?.toFixed(1) ?? "Seed"}{" "}
                {x.ms != null ? "ms" : ""}
              </p>
            ))}
        {modal === "Lab guide" && (
          <>
            <p>
              1. Wallets signs a payment with a local demo key. Each node
              verifies the signature and unspent inputs before queuing it.
            </p>
            <p>
              2. Mine the payment in Network. A miner varies a nonce until
              SHA-256 starts with enough zeros. Every extra zero costs about 16×
              more attempts on average.
            </p>
            <p>
              3. Replay the payment to see why spent inputs fail. Then try both
              edits in Attack simulator. Hashing never creates Alice’s
              authorization.
            </p>
            <p>
              All nodes run in this browser. Keys are saved locally for practice
              only.
            </p>
          </>
        )}
        {modal === "Reset simulation?" && (
          <>
            <p>Replace all demo keys and payments with a fresh sample chain?</p>
            <button
              className="primary"
              onClick={() => {
                show("");
                run(async () => {
                  await commit(await fresh());
                  A(undefined);
                  F(0);
                  S(0);
                  C(0);
                  J(undefined);
                  go(0);
                });
              }}
            >
              Restore sample
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
