import { Hono } from "hono";
import { describe, expect, it } from "vitest";

import { asnBlock } from "../src/asn-block";
import { countryBlock } from "../src/country-block";
import { BlockConfigError } from "../src/errors";
import { maintenance } from "../src/maintenance";
import { createCfRequest, ok } from "./helpers/mock-cf";

describe("BlockConfigError", () => {
	it("is an Error subclass with the expected name", () => {
		const e = new BlockConfigError("msg", "countryBlock");
		expect(e).toBeInstanceOf(Error);
		expect(e).toBeInstanceOf(BlockConfigError);
		expect(e.name).toBe("BlockConfigError");
		expect(e.middleware).toBe("countryBlock");
	});

	it("countryBlock throws BlockConfigError with middleware prefix when both deny and allow given", () => {
		expect(() => countryBlock({ deny: ["CN"], allow: ["JP"] } as never)).toThrow(BlockConfigError);
		expect(() => countryBlock({ deny: ["CN"], allow: ["JP"] } as never)).toThrow(/countryBlock:/);
	});

	it("asnBlock throws BlockConfigError when neither deny nor allow specified", () => {
		expect(() => asnBlock({} as never)).toThrow(BlockConfigError);
		expect(() => asnBlock({} as never)).toThrow(/asnBlock:/);
	});

	it("countryBlock throws BlockConfigError on empty deny array", () => {
		expect(() => countryBlock({ deny: [] })).toThrow(BlockConfigError);
		expect(() => countryBlock({ deny: [] })).toThrow(/countryBlock:/);
	});
});

describe("problem responses (mutation testing)", () => {
	it("asnBlock denial has the full problem body", async () => {
		const app = new Hono();
		app.use("*", asnBlock({ deny: [13335] }));
		app.get("/test", ok);
		const res = await app.request(createCfRequest("/test", { asn: 13335 }));
		expect(await res.json()).toEqual({
			type: "https://github.com/paveg/hono-cf-access#asn-denied",
			title: "Forbidden",
			status: 403,
			detail: "Access from ASN 13335 is not allowed",
			instance: "/test",
		});
	});

	it("fallback deny without request.cf has the full problem body", async () => {
		const app = new Hono();
		app.use("*", countryBlock({ deny: ["CN"], fallback: "deny" }));
		app.get("/test", ok);
		const res = await app.request(createCfRequest("/test"));
		expect(await res.json()).toEqual({
			type: "https://github.com/paveg/hono-cf-access#cf-unavailable",
			title: "Forbidden",
			status: 403,
			detail: "Cloudflare request metadata is not available",
			instance: "/test",
		});
	});

	it("maintenance has the full problem body and no retry-after unless given", async () => {
		const app = new Hono();
		app.use("*", maintenance({ enabled: true }));
		app.get("/test", ok);
		const res = await app.request(new Request("http://localhost/test"));
		expect(res.headers.has("retry-after")).toBe(false);
		expect(await res.json()).toEqual({
			type: "https://github.com/paveg/hono-cf-access#maintenance",
			title: "Service Unavailable",
			status: 503,
			detail: "The service is currently under maintenance",
			instance: "/test",
		});
	});

	it("empty deny/allow names the problem", () => {
		expect(() => countryBlock({ allow: [] })).toThrow("countryBlock: deny/allow must not be empty");
	});
});
