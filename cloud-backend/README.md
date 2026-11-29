# Schleim Cloud

Schleim Cloud is the authenticated personal file-storage area used by Schleim OS and its Android companion.

## Current architecture

- Static portal: `site/cloud/index.html`
- Authentication: Supabase Auth with GitHub OAuth
- Storage: private Supabase Storage bucket `schleim-cloud`
- Object paths: `<authenticated-user-id>/<file-name>`
- Access control: Storage RLS policies restrict list, upload, download, update and delete to the authenticated user's own folder.
- Browser integration: Schleim OS opens the portal from its Cloud app; the Android/extension media-cloud modules remain part of the project.

## Payments

Subscriptions, Stripe Checkout, payment links and customer-portal functionality have been removed. Schleim Cloud is free. There is no subscription tier or payment activation.

## Storage notes

The bucket is private and configured with a 10 GiB per-file maximum. This is a per-file ceiling, not a per-user total quota. A total account quota is not currently enforced. Do not display a hard total quota as enforced until server-side quota checks are implemented.

Never place Supabase service-role keys, OAuth client secrets or other private credentials in browser code. The publishable/anon key in the portal is public by design; row-level and storage policies enforce access.
