# Cloudflare deployment

- Existing Worker: `zfb-example-ai-summarizer-ai`
- Canonical domain: <https://zfb-example-ai-summarizer.zudolab.dev/>
- Existing binding: `AI` (Workers AI, no credentials or resource ID in the repository)

In Workers & Pages, attach the canonical custom domain under Settings →
Domains & Routes on the existing Worker, then verify DNS, TLS and an HTTP
response before retiring or redirecting the old domain. Do not create a
second Worker. No route is declared in the deployment config: the dashboard
manages both domains during the cutover.

The main CI pipeline uses existing `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` repository secrets. The token needs access to Workers
Scripts and Workers AI in the account; the deploy does not change DNS or
custom-domain settings. Pull request builds need no account or secrets.

After `pnpm build`, package and validate with:

```sh
pnpm package:cloudflare --mode production
pnpm exec cf deploy --prebuilt --mode production --dry-run
```

The preview package intentionally omits the production AI binding.
`pnpm dev:cf` uses Workerd on loopback and deterministically tests the fallback.
Post-deploy CI verifies the homepage and the API validation response without
calling the model. A live summary check is a manual opt-in via
`SMOKE_REQUIRE_AI=1`.

Rollback: keep the prior version of the same Worker available. Roll back that
Worker's deployment if needed and verify both the route and the binding. A
hostname rollback is separate; restore the old custom domain in the dashboard
if it has already been retired.
