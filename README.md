# BlockLab

[Open BlockLab in your browser](https://manoj-patill.github.io/BlockLab/)

An interactive blockchain simulator for exploring one question. **Can re-mining a block make an edited payment valid?**

Follow a signed payment through three simulated nodes, change a local copy, and see which checks fail when the altered chain reaches the other peers.

![A signed payment waiting at all three nodes](docs/Preview.png)

## Run locally

Use Node.js 22.16 or later and npm. From the project directory, run

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Use a modern browser with Web Crypto support.

| Command | Result |
| --- | --- |
| `npm test` | Check balances, replay rejection and both re-mined edits |
| `npm run build` | Create a self-contained `dist/index.html` that opens offline in Chrome |

## Update the live site

GitHub Pages serves the root of the `gh-pages` branch. Each push to `main` runs the tests and builds a downloadable **BlockLab** artifact. To publish an update, extract the artifact, replace `index.html` on `gh-pages`, and push that branch. GitHub Pages publishes the change automatically.

## Classroom walkthrough

1. **Explorer** — Inspect block #1. Alice signed a payment of 5 LAB to Bob using a 100 LAB input.
2. **Wallets** — Choose two wallets, enter an amount, and select **Sign & broadcast**.
3. **Network** — Watch the nodes verify the signature and unspent inputs. Choose a difficulty and mine the queued payment. Each extra leading hexadecimal zero takes about 16 times as many attempts on average.
4. **Replay spent payment** — The signature still verifies, but those inputs have already been consumed.
5. **Attack simulator** — Change the original 5 LAB payment, re-mine the copy and broadcast it. Use **Try again** to compare both edits.

| Re-mined amount | Hashes and proof | Signature | Sufficient funds | Decision |
| --- | --- | --- | --- | --- |
| 6 LAB | Pass | Fail | Yes | Reject |
| 500 LAB | Pass | Fail | No | Reject |

Re-mining repairs the links and proof of work. Only Alice’s signing key can authorize a new amount. The honest nodes keep their original history.

![Two peers reject a re-mined edit despite sufficient funds](docs/Attack.png)

## How it works

- **chain.ts** handles SHA-256 hashing, ECDSA P-256 signatures, unspent transaction outputs, change and chain validation.
- **miner.ts** searches for a nonce in a Web Worker so the interface stays responsive.
- **main.tsx** manages the React interface, three local chain copies and simulated network delays.
- **chain.test.ts** contains the Vitest scenarios.

## Simulation limits

All nodes run in one browser. The simulator queues one payment at a time, uses a designated miner and checks valid extensions. It omits real peer networking, general fork selection, fees and rewards.

LAB has no monetary value. Demo keys and the chain are saved unencrypted in browser storage when available. Never use these keys for real funds. **Reset** replaces the demo keys and restores the sample payments.
