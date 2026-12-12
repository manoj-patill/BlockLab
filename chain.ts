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