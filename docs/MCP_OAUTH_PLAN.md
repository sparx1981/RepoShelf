# Plan: one-click RepoShelf connector (OAuth) and directory launch

Status: planning only. No OAuth code has been written. Today members paste a personal key (`rsk_…`) as an `Authorization: Bearer` header. That works in Claude Code and Codex, but it is the weakest step for everyone else, and it may not work at all in claude.ai connectors, which are built around OAuth sign-in.

## Goal

A member clicks **Add** on RepoShelf in their assistant, signs in with GitHub on reposhelf.co.uk, approves read-only access, and is connected. No key to copy. Personal keys stay available for Claude Code, Codex and scripts.

## Before building: confirm the requirements (about half a day)

1. Read Anthropic's current connector directory submission requirements (authentication method, review process, test account, documentation, privacy policy, support contact). Requirements change, so do not rely on this summary.
2. Check what claude.ai, Claude desktop, Codex and other target clients support today for remote servers: OAuth only, OAuth plus custom headers, or both. This decides whether the key-based claude.ai steps on the Connect page should be kept or removed.
3. Decide the OAuth provider: build on the existing Supabase + GitHub sign-in, or use Supabase's own OAuth server feature if it is available on the project's plan. Check before choosing, since it removes most of the work below.

## What has to exist

| Piece | Notes |
| --- | --- |
| Protected resource metadata | `/.well-known/oauth-protected-resource` for `/api/mcp`, naming the authorization server. |
| Authorization server metadata | `/.well-known/oauth-authorization-server` listing the endpoints below. |
| Client registration | Dynamic client registration, or client ID metadata documents, whichever the target clients use. Keep a registry of allowed redirect URIs. |
| Authorize endpoint | Reuses the existing GitHub sign-in, then shows a consent page: "Allow X to read RepoShelf catalogue, libraries and your boards? It cannot change anything." PKCE (S256) required. |
| Token endpoint | Authorization code to short-lived access token plus refresh token. Store only hashes, as the key system does. |
| `401` challenge | `WWW-Authenticate: Bearer resource_metadata="…"` from `/api/mcp` so clients can discover sign-in. |
| Token verification | Map an access token to the member id, exactly like `members.verify(key)` in `lib/mcp-keys.mjs`. The rest of the endpoint (rate limits, boards, library tools) is unchanged. |
| Revocation | List and revoke connected apps on the Connect page next to personal keys. Revoking must stop access within a minute, like keys. |
| Scope | One scope, read-only. Boards are included only when the member approves. |

## Fit with the current code

- Identity: `lib/mcp-endpoint.mjs` already resolves a bearer token to a member id and passes it to the boards. OAuth tokens plug in at the same point.
- Limits: the per-member rate limit and anonymous usage counts apply unchanged.
- Hosting: the project is limited in how many serverless functions it can deploy (see the note at the top of `api/prompts.mjs`). Put the OAuth endpoints behind the existing `api/auth.mjs` router rather than adding new functions, and use rewrites for the `.well-known` paths.
- Database: new tables for clients, authorization codes and tokens, with row-level security and hashed secrets, following `202610060020_mcp_keys.sql`. Account merge and account deletion must carry or remove them.

## Launch checklist

1. Requirements confirmed (above).
2. OAuth implemented with tests: PKCE enforced, code single-use and short-lived, redirect URIs exact-match, refresh rotation, revocation, rate limiting on token and registration endpoints.
3. A reviewer test account and a short walk-through of the example prompts on the Connect page.
4. Privacy policy and terms updated to mention connected apps and what the connector can read.
5. Support contact and a status/known-issues note.
6. Submit, then respond to review feedback.

## Effort and risk

- Using Supabase's OAuth server (if available): small, mostly consent page, redirect handling and token mapping.
- Building it ourselves: a few days of focused work plus security review. Authentication code is the part most worth having a second person review.
- Main risks: client differences (redirect URIs, registration style), refresh-token handling, and keeping revocation as fast as it is for keys.

## What to do in the meantime

- Keep the personal-key route for Claude Code and Codex. Both are documented and tested.
- The claude.ai steps on the Connect page carry a "not yet confirmed" note until step 2 above is answered.
