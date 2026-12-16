import { it, expect } from "vitest";
import { fresh, validate, inspect, prove, balance } from "./chain";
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
it.each([6, 500])("rejects a re-mined amount %i", async (value) => {
  const { keys, a } = await fresh();
  a[1].value = value;
  expect((await validate(keys, a)).links).toBe(false);
  await prove(a[1]);
  a[2].p = a[1].h;
  await prove(a[2]);
  expect(await validate(keys, a)).toMatchObject({
    ok: false,
    links: true,
    pow: true,
    checks: { signature: false, funds: value === 6 },
  });
});
