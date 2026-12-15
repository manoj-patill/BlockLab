import { it, expect } from "vitest";
import { fresh, validate, inspect, balance } from "./chain";
it("confirms balances and rejects a replay with a genuine signature", async () => {
  const { keys, a } = await fresh();
  const { coins, ok } = await validate(keys, a);
  expect(ok).toBe(true);
  expect(balance(coins, "Alice")).toBe(95);
  expect(await inspect(keys, coins, a[1])).toMatchObject({
    signature: true,
    unspent: false,
  });
});