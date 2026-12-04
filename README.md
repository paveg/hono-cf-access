<div align="center">

# hono-cf-access

**Country blocking, ASN blocking and maintenance mode for [Hono](https://hono.dev) on Cloudflare Workers.**<br>
Declare who gets in with the geo data Cloudflare already attaches to every request.

[![npm](https://img.shields.io/npm/v/hono-cf-access)](https://www.npmjs.com/package/hono-cf-access)
[![npm downloads](https://img.shields.io/npm/dw/hono-cf-access)](https://www.npmjs.com/package/hono-cf-access)
[![CI](https://github.com/paveg/hono-cf-access/actions/workflows/ci.yml/badge.svg)](https://github.com/paveg/hono-cf-access/actions/workflows/ci.yml)
[![bundle size](https://img.shields.io/bundlephobia/minzip/hono-cf-access)](https://bundlephobia.com/package/hono-cf-access)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[Install](#install) · [Quick start](#quick-start) · [Countries](#country-blocking) · [ASNs](#asn-blocking) ·
[Maintenance](#maintenance-mode) · [API](#api) · [Errors](#error-responses) · [Security](#security)

</div>

## Why hono-cf-access

Cloudflare Workers already know each request's country, ASN and city through `request.cf`. This
package turns that into access rules you declare instead of `if` statements you write by hand.

|  |  |
| --- | --- |
| 🌍 **Country rules** | `countryBlock({ deny: ["CN"] })` or an allow list with `allow`. |
| 🛰️ **Network rules** | `asnBlock()` blocks or allows autonomous systems, such as hosting providers. |
| 🚧 **Maintenance mode** | `maintenance()` returns 503 with `Retry-After`, and lets your own IPs and CIDRs through. |
| 🧭 **Geo data in handlers** | Every middleware puts normalized `cfInfo` on the context. |
| 🧱 **Fails safe** | Bad options throw at startup; maintenance denies when it cannot tell who is asking. |
| 🪶 **Zero dependencies** | Hono is the only peer. Errors are RFC 9457 `application/problem+json`. |

## Install

```sh
npm install hono-cf-access   # or: pnpm add / bun add hono-cf-access
```

| Requirement | Version |
| --- | --- |
| Hono | `>=4.13.7` (Hono 5 release candidates are tested in CI) |
| Node.js | `>=22` for tooling (CI runs 22, 24 and 26); the middleware runs on Cloudflare Workers |
| TypeScript | 5.0 or later. The published types are checked against 5.0 through 7.0 in CI. |

## Quick start

```ts
import { Hono } from "hono";
import { asnBlock, countryBlock, maintenance } from "hono-cf-access";

const app = new Hono();

app.use(
	"/api/*",
	countryBlock({ deny: ["KP", "RU"] }),
	asnBlock({ deny: [4134] }),
	maintenance({ enabled: false, allowedIps: ["203.0.113.50"] }),
);

app.get("/api/hello", (c) => c.json({ hello: c.get("cfInfo")?.country }));

export default app;
```

A request from a denied country never reaches the handler:

```http
HTTP/1.1 403 Forbidden
Content-Type: application/problem+json

{
  "type": "https://github.com/paveg/hono-cf-access#country-denied",
  "title": "Forbidden",
  "status": 403,
  "detail": "Access from country 'RU' is not allowed",
  "instance": "/api/hello"
}
```

The middlewares run in order and stop at the first denial. In local development without the
Cloudflare runtime, `request.cf` is missing and the block middlewares let requests through; see
[`fallback`](#fail-closed-on-misconfiguration).

## Country blocking

Codes are ISO 3166-1 alpha-2, as in `request.cf.country`. Use a deny list or an allow list, not both.

```ts
import { countryBlock } from "hono-cf-access";

app.use("/api/*", countryBlock({ deny: ["KP", "RU"] })); // everyone except these
app.use("/jp/*", countryBlock({ allow: ["JP"] })); // only these
```

## ASN blocking

```ts
import { asnBlock } from "hono-cf-access";

app.use("/api/*", asnBlock({ deny: [4134, 4837] }));
app.use("/internal/*", asnBlock({ allow: [13335] }));
```

## Maintenance mode

```ts
import { env } from "cloudflare:workers";
import { maintenance } from "hono-cf-access";

app.use(
	"/api/*",
	maintenance({
		// A boolean, or a function checked on every request
		enabled: async () => (await env.FLAGS.get("maintenance")) === "true",
		// Let your team through: IPv4, IPv6 and CIDR ranges
		allowedIps: ["203.0.113.50", "192.168.1.0/24", "2001:db8::/32"],
		retryAfter: 3600, // seconds, sent as Retry-After
	}),
);
```

Everyone else gets `503` with a [`maintenance`](#maintenance) problem body. `allowedIps` trusts the
`cf-connecting-ip` header; read [Security](#security) before you rely on it.

## Geo data in handlers

Each middleware sets `cfInfo` on the context. It is typed for you, with no extra generics:

```ts
app.get("/api/where", (c) => {
	const info = c.get("cfInfo"); // { country: "JP", asn: 13335, city: "Tokyo", timezone: "Asia/Tokyo", ... }
	return c.json({ country: info?.country, timezone: info?.timezone });
});
```

On routes without one of the middlewares, call [`extractCfInfo(c)`](#extractcfinfoc).

## Custom responses

```ts
import { countryBlock, maintenance } from "hono-cf-access";

app.use("/shop/*", countryBlock({ allow: ["JP"], onDenied: (c) => c.html("<h1>Japan only</h1>", 403) }));

app.use(
	"*",
	maintenance({ enabled: true, onMaintenance: (c) => c.html("<h1>Back soon</h1>", 503) }),
);
```

## API

### `countryBlock(options)`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `deny` | `string[]` | — | Country codes to deny |
| `allow` | `string[]` | — | Country codes to allow; all others are denied |
| `fallback` | `"allow" \| "deny"` | `"allow"` | What to do when `request.cf` is missing |
| `onDenied` | `(c) => Response` | — | Custom response for denied requests |

### `asnBlock(options)`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `deny` | `number[]` | — | ASNs to deny |
| `allow` | `number[]` | — | ASNs to allow; all others are denied |
| `fallback` | `"allow" \| "deny"` | `"allow"` | What to do when `request.cf` is missing |
| `onDenied` | `(c) => Response` | — | Custom response for denied requests |

Give exactly one of `deny` and `allow`, with at least one entry. The types reject both at once, and
the call throws [`BlockConfigError`](#blockconfigerror) at startup for an empty list or neither.

### `maintenance(options)`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean \| (c) => boolean \| Promise<boolean>` | — | Whether maintenance mode is on |
| `allowedIps` | `string[]` | — | IPs and CIDRs (IPv4 and IPv6) that bypass maintenance |
| `retryAfter` | `number \| string` | — | `Retry-After` header value |
| `fallback` | `"allow" \| "deny"` | `"deny"` | What to do when `allowedIps` is set but the client IP is unknown |
| `onMaintenance` | `(c) => Response` | — | Custom maintenance response |

### `CfInfo`

```ts no-check
interface CfInfo {
	country?: string;
	asn?: number;
	city?: string;
	region?: string;
	regionCode?: string;
	continent?: string;
	latitude?: string;
	longitude?: string;
	timezone?: string;
	postalCode?: string;
}
```

### `extractCfInfo(c)`

Returns the normalized `CfInfo` for a request, or `undefined` when `request.cf` is missing. Use it
to read geo data on a route that runs none of the middlewares:

```ts
import { extractCfInfo } from "hono-cf-access";

app.get("/api/region", (c) => c.json({ region: extractCfInfo(c)?.region ?? "unknown" }));
```

### `BlockConfigError`

Thrown by `countryBlock()` and `asnBlock()` when called, not on a request, so a bad configuration
fails at Worker startup instead of as a 500. Its `middleware` property names the caller.

```ts
import { BlockConfigError, countryBlock } from "hono-cf-access";

try {
	countryBlock({ deny: [] });
} catch (e) {
	if (e instanceof BlockConfigError) {
		console.error(e.middleware, e.message); // "countryBlock", "countryBlock: deny/allow must not be empty"
	}
}
```

## Error responses

Default responses are [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) problems
(`Content-Type: application/problem+json`). Each `type` links to its section below.

| Scenario | Status | `type` |
| --- | --- | --- |
| Country denied | 403 | [`#country-denied`](#country-denied) |
| ASN denied | 403 | [`#asn-denied`](#asn-denied) |
| Maintenance | 503 | [`#maintenance`](#maintenance) |
| `request.cf` missing with `fallback: "deny"` | 403 | [`#cf-unavailable`](#cf-unavailable) |

### country-denied

The request's country is on the deny list, or not on the allow list.

### asn-denied

The request's ASN is on the deny list, or not on the allow list.

### maintenance

Maintenance mode is on. When `allowedIps` is set, only those IPs get through.

### cf-unavailable

`request.cf` was missing and `fallback` is `"deny"`.

## Security

### Trust boundary for `cf-connecting-ip`

Cloudflare sets `cf-connecting-ip`, and it is reliable only when traffic reaches your Worker through
Cloudflare. Elsewhere (local development, another reverse proxy, test harnesses) the caller can set
it. `maintenance({ allowedIps })` grants its bypass from this header, so rely on it only when all
traffic is terminated by Cloudflare.

### IP allowlist syntax

`allowedIps` accepts IPv4 and IPv6 addresses and CIDR blocks (`192.168.1.0/24`, `2001:db8::/32`).
IPv6 zone IDs (`fe80::1%eth0`) and IPv4-mapped IPv6 addresses (`::ffff:192.0.2.1`) are normalized
before matching.

### Malformed CIDR entries

A malformed entry such as `192.168.1.0/33` never matches and does not throw. A typo in an admin's
CIDR locks that admin out without an error, so check the list carefully.

### Fail-closed on misconfiguration

`maintenance` defaults to `fallback: "deny"`: when `allowedIps` is set and the client IP is unknown,
the request is held back rather than let through. `countryBlock` and `asnBlock` default to
`fallback: "allow"` when `request.cf` is missing, for example in local development. Set
`fallback: "deny"` on them if your production traffic must always carry Cloudflare data.

### JWT and service tokens are out of scope

This package filters on Cloudflare's geo and network data. It does not verify Cloudflare Access
JWTs or service tokens, and the mere presence of such a header proves nothing. For identity, use
[`@hono/cloudflare-access`](https://github.com/honojs/middleware/tree/main/packages/cloudflare-access)
alongside this package: that one authenticates, this one filters.

## The Hono family

| Package | What it does |
| --- | --- |
| [hono-problem-details](https://github.com/paveg/hono-problem-details) | RFC 9457 error responses |
| [hono-idempotency](https://github.com/paveg/hono-idempotency) | Stripe-style `Idempotency-Key` handling with pluggable stores |
| [hono-webhook-verify](https://github.com/paveg/hono-webhook-verify) | Webhook signature checks for Stripe, GitHub, Slack and more |
| **hono-cf-access** | Country and ASN blocking and maintenance mode (this package) |

## Documentation

- [llms.txt](llms.txt): a short reference for AI coding assistants
- [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security policy](SECURITY.md)

## License

[MIT](LICENSE)
