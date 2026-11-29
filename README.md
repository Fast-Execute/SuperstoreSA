# SuperstoreSA

**Progress: 66%**

```
[█████████████████████████░░░░░░░░░░░░░] 66%
```

See [PROGRESS.md](PROGRESS.md) for the full checklist.

South African online superstore foundation with a local Alibaba dropshipping integration layer.

## Try the Android app

### [⬇ Download SuperstoreSA-demo.apk](https://github.com/Fast-Execute/SuperstoreSA/releases/latest/download/SuperstoreSA-demo.apk)

A demo of the storefront for Android 7.0 and newer: browse, search, filter by category, manage a cart and walk through checkout.

| Home | Products | Cart | Checkout complete |
| --- | --- | --- | --- |
| <img src="docs/screenshots/home.jpg" width="200" alt="Home screen"> | <img src="docs/screenshots/products.jpg" width="200" alt="Product list"> | <img src="docs/screenshots/cart.jpg" width="200" alt="Shopping cart"> | <img src="docs/screenshots/confirmation.jpg" width="200" alt="Demo order confirmation"> |

**To install:** open the download link on your phone, open the file, and allow installs from your browser if asked. If an older demo is installed, remove it first. Product photos need an internet connection.

**This is a demo of a project in progress.** It uses sample products. No order is placed, no payment is taken and checkout details are not sent anywhere. Live catalogue, payments and supplier ordering are not part of the app yet.

**Built with:** Next.js, React and TypeScript, packaged as a native Android WebView app and built by GitHub Actions.

## What this repo includes

- Next.js app setup for storefront development
- Supabase-ready data layer for product and order sync
- Alibaba product import and sync scaffolding
- Simple API routes for sync triggers and supplier order placement

## Run locally

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

## Android demo build

`.github/workflows/android.yml` exports the storefront in demo mode, tests it, builds a signed APK, opens it on an Android emulator and, on `main`, publishes it as a release.

To let new versions install over old ones, add a permanent signing key as repository secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD`. Without them each build is signed with a one-off key. Never commit the keystore.

## Alibaba sync flow

1. Import products from Alibaba using `/api/alibaba/sync` with action `import`.
2. Start the recurring sync job with `/api/alibaba/sync` and action `start`.
3. When a customer places an order, call `/api/alibaba/orders` to generate a supplier order.

## Important files

- `lib/alibaba/client.ts` — Alibaba API client
- `lib/alibaba/sync.ts` — catalog sync logic
- `app/api/alibaba/sync/route.ts` — sync API endpoint
- `app/api/alibaba/orders/route.ts` — supplier order API endpoint
- `supabase/migrations/001_alibaba_integration.sql` — database tables

## Notes

This is a starter integration. You will still need valid Alibaba credentials and the exact 1688/AliExpress request format used by your supplier account.
