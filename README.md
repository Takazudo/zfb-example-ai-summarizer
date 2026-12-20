# zfb-example-ai-summarizer

A compact zfb app with a zudo-react island UI and a `pages/api/summarize.tsx`
Worker route backed by a Cloudflare Workers AI binding.

## How it is built (zfb 10)

- **UI:** `components/summarize-island.tsx` is a zudo-react island
  (`@takazudo/zfb/zudo-react`). Its setup runs once; state lives in `signal`s,
  derived text in `computed`s, and the result/error areas are `<Show>` branches.
  The textarea is bound with `modelValue`, and the form uses the native
  `on:submit` listener. Each submission carries a generation number and the
  island's `getScope().abortSignal`, so a stale or post-disposal response never
  overwrites newer state.
- **Styles:** `styles/global.css` is plain authored CSS. `zfb.config.ts` sets
  `wind: { spec: 1, reset: "owned-v1" }` for the base reset only; no utility
  classes are used.
- **JSX:** HTML attribute spellings (`class`, `charset`, `maxlength`), compiled
  with `jsxImportSource: "@takazudo/zfb/zudo-react"`.
- **Build output:** zfb 10 writes static files under decoded UTF-8 paths. This
  demo's routes are ASCII, so `dist/index.html` and `dist/404.html` keep the
  same names.
- **Preview runtime:** Cloudflare preview still loads Vite through the adapter.
  This repo pins `vite-plus` 1.11.1 and overrides `vite` to
  `@voidzero-dev/vite-plus-core@8.4.4001`.

## Local Development

Requires Node.js 26.13.1 or newer and pnpm 12.26.0. This repo pins Node and
pnpm in `mise.toml`, pins Node in `engines.node`, and pins pnpm in
`packageManager`. `@takazudo/zfb` 5.0.0 raised its own `engines.node` from
`>=22` to `>=24`, and 10.0.1 keeps that floor; development and CI for this
example use Node.js 26.13.1.

Install Node.js 26.13.1 and pnpm 12.26.0 with [mise](https://mise.jdx.dev/):

```sh
mise install
```

Install dependencies with pnpm 12.26.0, the version pinned in `package.json`:

```sh
pnpm install --frozen-lockfile
```

Fast UI loop:

```sh
pnpm dev
```

`pnpm dev` is the fast loop for the **UI only**. `zfb dev` renders pages from an
SSG runtime that has no Worker request scope, so `pages/api/summarize.tsx` cannot
read the incoming request there and answers `503` pointing you at the commands
below. Use it for the island and the styling, not for the endpoint.

Production build:

```sh
pnpm build
```

Preview:

```sh
pnpm preview
```

The preview builds the Cloudflare package and runs it locally in Workerd, with
no AI binding. The API returns a deterministic fallback and does not need a
Cloudflare account. Re-run the build after editing. To run a local smoke check:

```sh
pnpm dev:cf
node scripts/smoke.mjs http://127.0.0.1:8788/
```

## Cloudflare Workers AI

The production package declares `AI: bindings.ai()` and keeps the existing
Worker name `zfb-example-ai-summarizer-ai`. The model is
[Google Gemma 4 26B A4B IT](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/).
Local preview uses the same Worker code without calling the live model.

## Deploy

Production URL: **<https://zfb-example-ai-summarizer.zudolab.dev/>**.
The custom domain is configured on the existing Worker in the dashboard.

```sh
pnpm build
pnpm package:cloudflare --mode production
pnpm exec cf deploy --prebuilt --mode production --dry-run
```

The main workflow deploys this prebuilt artifact and smoke-tests the custom
domain. See [Cloudflare setup](docs/cloudflare-setup.md) for the CI secrets,
domain cutover and rollback.

### Post-deploy smoke test

On a real deployment, CI verifies the homepage and the API validation
response without calling the model. Local smoke tests verify the deterministic
fallback. A live model check is an explicit opt-in:

```sh
SMOKE_REQUIRE_LIVE=1 SMOKE_REQUIRE_AI=1 node scripts/smoke.mjs
```
