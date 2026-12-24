# Principles

How to choose when a change to hono-cf-access could go two ways. Read it before you add an option,
an export or a dependency, or answer a feature request. The code and the README decide the details,
and win where they disagree with this page.

## Who it is for

**An app developer on Cloudflare Workers who wants to say who gets in,** by country or network, or
to close the app for maintenance. They copy the quick start and upgrade without reading much. What
they did not read must not hurt them.

The next reader is the visitor who is turned away and needs to know why.

## What we choose first

When two of these pull apart, the earlier one wins.

1. **A rule does what it says.** The worst bug here is a rule that silently does nothing. Check a
   new option when the middleware is created and throw there, not on a request. If you leave
   something unchecked, say so in the README, as we do for a malformed CIDR.
2. **A bypass needs proof.** `maintenance` turns people away by default when it cannot tell their
   IP. When `request.cf` is missing, as in local development, the block middlewares let the request
   through, and `fallback: "deny"` closes that. Do not add a default like it without writing it
   down.
3. **Only what Cloudflare already knows.** A decision comes from `request.cf` and
   `cf-connecting-ip`, with no lookup and no storage of our own.
4. **An upgrade is boring.** New behavior is opt-in and the default response stays the same. When
   that is not possible, it is a breaking change, and its changeset says what to change.
5. **Small.** `hono` is the only peer. Every option and export is something to keep working for
   years.

## Before you add an option or an export

Stop at the first answer that works.

1. **A recipe.** `cfInfo` on the context and `extractCfInfo()` give a handler the country, network
   and place. If a few lines on top of them do it, write it in the README.
2. **A callback we already have:** `onDenied`, `onMaintenance`, or a function for `enabled`.
3. **An option,** when no recipe can do it. Use the same words as the others: `deny`, `allow`,
   `fallback`.
4. **A new middleware,** when several people ask for the same thing and `request.cf` or
   `cf-connecting-ip` can answer it.

When a recipe answers someone else's request, show it in the issue and invite a docs pull request.

## What we do not build

| Not this                                     | Because                                                       |
| -------------------------------------------- | ------------------------------------------------------------- |
| Identity: Access JWTs, service tokens, login | `@hono/cloudflare-access` authenticates. This package filters |
| Rate limits, quotas or anything that counts  | Counting needs storage, and Cloudflare already does it        |
| Geo data for other platforms                 | `request.cf` exists only on Cloudflare                        |
| Runtime dependencies                         | This runs before every request                                |

## Turning someone away

- The answer is an RFC 9457 problem whose `type` links to its section in the README. A `type` is
  public API: renaming one, or its heading, is breaking.
- Say which rule applied. Do not show the lists.

## When something is wrong

- **Look for the same mistake in all three middlewares,** not only the one it was reported in.
- A security problem goes through the private report in `SECURITY.md`. Say nothing in a public
  issue, pull request or commit before the fix is released.

## Words

- The README is the whole manual: the problem, a quick start that runs, the options, and what is not
  safe. Keep it short enough to read once.
- Issues, reviews and pull requests are in English, and short.
