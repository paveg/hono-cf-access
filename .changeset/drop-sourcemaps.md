---
"hono-cf-access": patch
---

No breaking changes. The package no longer ships `.js.map` / `.cjs.map` source maps, matching hono-problem-details. The install shrinks from 87.6 kB to 41.6 kB unpacked, 16.4 kB to 10.3 kB packed. The JavaScript that apps bundle is byte-for-byte the same apart from the removed `//# sourceMappingURL` comments.
