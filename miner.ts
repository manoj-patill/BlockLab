import { digest } from "./chain";
self.onmessage = async ({ data: { a, start } }) => {
  for (let i = start; i < a.length; i++) {
    const b = a[i];
    b.p = a[i - 1].h;
    const t = performance.now();
    let update = t;
    for (b.n = 0; ; b.n++) {
      b.h = await digest(b);
      const now = performance.now();
      b.ms = now - t;
      if (now - update > 90) {
        self.postMessage({ b });
        update = now;
      }
      if (b.h.startsWith("0".repeat(b.d))) break;
    }
  }
  self.postMessage({ a });
};
