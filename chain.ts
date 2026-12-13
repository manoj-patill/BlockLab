export const names = ["Alice", "Bob", "Maya", "Alex"],
  amounts = [100, 50, 25, 10];
export type Tx = {
  from: string;
  to: string;
  value: number;
  inputs: string[];
  id: string;
  sig: number[];
};
export type Block = Tx & {
  i: number;
  p: string;
  h: string;
  n: number;
  d: number;
  ms?: number;
};
export type Keys = Record<string, { pub: JsonWebKey; priv: JsonWebKey }>;
const alg = { name: "ECDSA", namedCurve: "P-256" },
  params = { name: "ECDSA", hash: "SHA-256" };
const bytes = (v: any) => new TextEncoder().encode(JSON.stringify(v));
const payload = (t: Tx) => [t.from, t.to, t.value, t.inputs, t.id];
export async function digest(b: Block) {
  const hash = await crypto.subtle.digest(
    "SHA-256",
    bytes([b.i, b.p, payload(b), b.sig, b.d, b.n]),
  );
  return Array.from(new Uint8Array(hash), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
}
export type Coins = Map<string, { owner: string; value: number }>;
export const initial = (): Coins =>
  new Map(
    names.map((owner, i) => ["genesis:" + i, { owner, value: amounts[i] }]),
  );
export function balance(coins: Coins, name: string) {
  return [...coins.values()].reduce(
    (s, c) => s + (c.owner === name ? c.value : 0),
    0,
  );
}
export async function sign(
  keys: Keys,
  coins: Coins,
  from: string,
  to: string,
  value: number,
) {
  const inputs: string[] = [];
  let total = 0;
  for (const [k, c] of coins)
    if (c.owner === from) {
      inputs.push(k);
      total += c.value;
      if (total >= value) break;
    }
  if (total < value)
    throw Error(
      "Insufficient funds. " + from + " has " + total + " LAB available.",
    );
  const t: Tx = { from, to, value, inputs, id: crypto.randomUUID(), sig: [] };
  const key = await crypto.subtle.importKey(
    "jwk",
    keys[from].priv,
    alg,
    false,
    ["sign"],
  );
  t.sig = Array.from(
    new Uint8Array(await crypto.subtle.sign(params, key, bytes(payload(t)))),
  );
  return t;
}
export async function inspect(keys: Keys, coins: Coins, t: Tx) {
  const pub = await crypto.subtle.importKey(
    "jwk",
    keys[t.from].pub,
    alg,
    false,
    ["verify"],
  );
  const signature = await crypto.subtle.verify(
    params,
    pub,
    new Uint8Array(t.sig),
    bytes(payload(t)),
  );
  const unspent =
    new Set(t.inputs).size === t.inputs.length &&
    t.inputs.every((k) => coins.get(k)?.owner === t.from);
  const total = t.inputs.reduce((s, k) => s + (coins.get(k)?.value || 0), 0);
  const funds =
    unspent &&
    Number.isSafeInteger(t.value) &&
    t.value > 0 &&
    t.value <= total &&
    names.includes(t.to) &&
    t.to !== t.from;
  if (signature && funds) {
    t.inputs.forEach((k) => coins.delete(k));
    coins.set(t.id + ":0", { owner: t.to, value: t.value });
    if (total > t.value)
      coins.set(t.id + ":1", { owner: t.from, value: total - t.value });
  }
  return { signature, unspent, funds, total };
}
export function block(a: Block[], t: Tx, d: number): Block {
  return {
    ...t,
    d,
    n: 0,
    h: "",
    p: a.at(-1)?.h || "0".repeat(64),
    i: a.length,
  };
}
export async function prove(b: Block) {
  while (!(b.h = await digest(b)).startsWith("0".repeat(b.d))) b.n++;
  return b;
}
function genesis(keys: Keys) {
  return block(
    [],
    {
      from: "Lab",
      to: "Wallets",
      value: 185,
      inputs: names.map((n, i) => JSON.stringify([n, amounts[i], keys[n].pub])),
      id: "genesis",
      sig: [],
    },
    1,
  );
}
export async function fresh() {
  const keys: Keys = {};
  for (const n of names) {
    const pair = await crypto.subtle.generateKey(alg, true, ["sign", "verify"]);
    keys[n] = {
      pub: await crypto.subtle.exportKey("jwk", pair.publicKey),
      priv: await crypto.subtle.exportKey("jwk", pair.privateKey),
    };
  }
  const a = [await prove(genesis(keys))],
    coins = initial();
  for (const [from, to, value] of [
    ["Alice", "Bob", 5],
    ["Bob", "Maya", 2],
  ] as const) {
    const t = await sign(keys, coins, from, to, value);
    await inspect(keys, coins, t);
    a.push(await prove(block(a, t, 2)));
  }
  return { keys, a };
}
export async function validate(keys: Keys, a: Block[]) {
  const coins = initial(),
    seen = new Set<string>();
  let links = true,
    pow = true,
    work = 0;
  const origin = await prove(genesis(keys));
  if (!a.length || origin.h !== a[0].h) throw Error("Genesis mismatch");
  for (const [i, b] of a.entries()) {
    const hash = await digest(b);
    links &&=
      b.i === i && b.p === (a[i - 1]?.h || "0".repeat(64)) && hash === b.h;
    pow &&= [1, 2, 3, 4].includes(b.d) && hash.startsWith("0".repeat(b.d));
    work += 16 ** b.d;
    if (i) {
      const checks = await inspect(keys, coins, b);
      if (!checks.signature || !checks.funds || seen.has(b.id))
        return { ok: false, coins, links, pow, work, checks };
      seen.add(b.id);
    }
  }
  return { ok: links && pow, coins, links, pow, work };
}
