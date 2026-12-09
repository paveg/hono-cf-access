# hono-cf-access

## 0.5.3

### Patch Changes

- [#128](https://github.com/paveg/hono-cf-access/pull/128) [`775c563`](https://github.com/paveg/hono-cf-access/commit/775c5637836603d4d027a2aa48e4a97799cee247) Thanks [@paveg](https://github.com/paveg)! - No breaking changes. The package no longer ships `.js.map` / `.cjs.map` source maps, matching hono-problem-details. The install shrinks from 87.6 kB to 41.6 kB unpacked, 16.4 kB to 10.3 kB packed. The JavaScript that apps bundle is byte-for-byte the same apart from the removed `//# sourceMappingURL` comments.

## 0.5.2

### Patch Changes

- [#125](https://github.com/paveg/hono-cf-access/pull/125) [`d2d247d`](https://github.com/paveg/hono-cf-access/commit/d2d247da9b6f3f8da50f25db3699fffdab405668) Thanks [@paveg](https://github.com/paveg)! - No breaking changes. Hono 5.0.0 is supported: the existing peer range `hono >=4.13.7` already admits it, and CI now tests against `hono@^5` instead of the 5.0.0 release candidate.

## 0.5.1

### Patch Changes

- [#118](https://github.com/paveg/hono-cf-access/pull/118) [`1d3ca6a`](https://github.com/paveg/hono-cf-access/commit/1d3ca6aa7a978571a62c5f7a13dc198480ebdab3) Thanks [@paveg](https://github.com/paveg)! - No breaking changes. Build tooling moves to tsup 9, so the published `.js` and `.cjs` files are byte-identical to the previous release and only the type declarations are reshaped: type-only exports are emitted as `export type { … }`, and subpath declarations import shared types from `../index`. The exported names and types are unchanged, and `attw` reports no resolution problems. Releases are tagged on GitHub again (changesets/action v2).

## 0.5.0

### Minor Changes

- [#34](https://github.com/paveg/hono-cf-access/pull/34) [`e3eb594`](https://github.com/paveg/hono-cf-access/commit/e3eb594ec35ed45a0b713fbb0d91a1a394383009) Thanks [@paveg](https://github.com/paveg)! - Drop support for Node.js 20. Node 20 (Iron) reached end-of-life on 2026-04-30, so the CI matrix is reduced to Node 22 and 24, and `engines.node` is bumped from `>=20` to `>=22`.

## 0.4.2

### Patch Changes

- [#30](https://github.com/paveg/hono-cf-access/pull/30) [`42ad7fc`](https://github.com/paveg/hono-cf-access/commit/42ad7fc8c40b77d87cf4799434228f3799917e1d) Thanks [@paveg](https://github.com/paveg)! - docs: surface `BlockConfigError` and `extractCfInfo` public exports in the
  README so they are discoverable from the npm package page. `BlockConfigError`
  documentation now covers the full set of throw conditions
  (`deny`/`allow` both, neither, or empty array) and the `middleware`
  property used to identify the offending caller; `extractCfInfo` is
  documented as the manual escape hatch for reading `CfInfo` without
  applying a block.

  Also adds a `funding` field pointing to GitHub Sponsors and an
  `llms.txt` index at the repository root for LLM-assisted navigation.
  No API or runtime change.

## 0.4.1

### Patch Changes

- [#25](https://github.com/paveg/hono-cf-access/pull/25) [`3fbd669`](https://github.com/paveg/hono-cf-access/commit/3fbd669dd92faf7eefda21beaaa3890ae32d867e) Thanks [@paveg](https://github.com/paveg)! - chore(deps): patch all open Dependabot alerts by bumping `hono` devDep to
  4.12.14 and forcing patched transitive versions of `vite` (>= 6.4.2),
  `esbuild` (>= 0.25.0), and `picomatch` (>= 2.3.2 / >= 4.0.4) via
  `pnpm.overrides`. All fixes are dev-only; `peerDependencies.hono` stays
  at `>=4.0.0` — no consumer-facing API change.

## 0.4.0

### Minor Changes

- [#19](https://github.com/paveg/hono-cf-access/pull/19) [`b084eca`](https://github.com/paveg/hono-cf-access/commit/b084eca686c9867b42edb313003e323c13e09f18) Thanks [@paveg](https://github.com/paveg)! - feat: add `BlockConfigError` class, exported from the package root.
  Validation errors from `countryBlock` / `asnBlock` now throw
  `BlockConfigError` (still `instanceof Error`). Error messages now include
  the offending middleware name as a prefix.

### Patch Changes

- [#16](https://github.com/paveg/hono-cf-access/pull/16) [`21ba4cc`](https://github.com/paveg/hono-cf-access/commit/21ba4cc1d9e7a0c07bd2dc431993c9bd0d1e4b23) Thanks [@paveg](https://github.com/paveg)! - docs: add TSDoc to public API, `CfInfo` remarks, and README Security section.
  No API changes.

- [#22](https://github.com/paveg/hono-cf-access/pull/22) [`97dddeb`](https://github.com/paveg/hono-cf-access/commit/97dddeb997972a76b25a2d9e48ec578bd853a770) Thanks [@paveg](https://github.com/paveg)! - test: include `src/index.ts` in coverage and add IPv6 / malformed-CIDR
  edge-case tests and middleware-chaining assertions.

## 0.3.0

### Minor Changes

- [#13](https://github.com/paveg/hono-cf-access/pull/13) [`473b901`](https://github.com/paveg/hono-cf-access/commit/473b901183f5ec8ddb14a068899960095f01ef77) Thanks [@paveg](https://github.com/paveg)! - errors: move `type` URIs in Problem Detail responses from the unclaimed `hono-cf-access.dev` domain to `github.com/paveg/hono-cf-access` repository anchors. The previous base URL was not provably owned by the project, exposing downstream error-doc consumers to a potential typosquatting impersonation if a third party registered the domain. The new URIs are hosted on the GitHub repository README and remain dereferenceable via auto-generated heading anchors (`#country-denied`, `#asn-denied`, `#maintenance`, `#cf-unavailable`). Clients that hard-code the old URL strings will need to update.

- [#12](https://github.com/paveg/hono-cf-access/pull/12) [`390ee23`](https://github.com/paveg/hono-cf-access/commit/390ee23144d1be4dfa20a1ecc5d6cea430d79dac) Thanks [@paveg](https://github.com/paveg)! - maintenance: change default `fallback` from `"allow"` to `"deny"` to prevent silent lockdown bypass. Previously, when `allowedIps` was set and `cf-connecting-ip` could not be resolved, the request would fall through to the next handler, silently bypassing the maintenance response. The new default is fail-closed. Operators who need the old behavior can still opt in with `fallback: "allow"`. Affects `maintenance()` only; `countryBlock()` and `asnBlock()` defaults are unchanged.

## 0.2.0

### Minor Changes

- 72a1162: Extract createBlockMiddleware generic factory for shared deny/allow logic, add RFC 9457 instance field to all Problem Detail responses, and introduce DenyAllow discriminated union type for stricter type safety.

## 0.1.0

### Minor Changes

- Add IPv4 validation to prevent invalid IPs from matching CIDR ranges, reject empty deny/allow arrays at initialization, and extract shared validation helper.
