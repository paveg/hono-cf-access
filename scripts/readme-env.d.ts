/// <reference types="@cloudflare/workers-types" />
// Globals that README examples use without declaring them.
// scripts/check-readme.mjs type-checks every example against src/ with these in scope.
declare const app: import("hono").Hono;

// The bindings the examples use, as `wrangler types` would declare them.
declare namespace Cloudflare {
	interface Env {
		FLAGS: KVNamespace;
	}
}
