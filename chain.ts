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
export type Coins = Map<string, { owner: string; value: number }>;
const bytes = (v: unknown) => new TextEncoder().encode(JSON.stringify(v));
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