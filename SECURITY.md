# Security

## Reporting

Found a problem? DM Faiz4224 on the Paiz Discord. Please don't post it publicly.

## Rules for this repo

- No secrets in files: Discord webhooks, GitHub tokens and passwords never get
  committed. If one slips in, **rotate it immediately**. Deleting the file
  doesn't help, because git history is public.
- Discord webhooks are stored as Cloudflare Worker secrets
  (`npx wrangler secret put ...`), see `workers/paiz-orders/README.md`.
- Admin access = GitHub write access to this repo. To remove an editor, remove
  them as a collaborator and revoke their token.
