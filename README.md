# Bake More

A responsive React + Tailwind storefront for a small-batch cake shop. Browse cakes by occasion, style, or flavour; refine the catalog by delivery, price, and dietary preference; search, sort, mark favourites, and use the cart and demo checkout without a backend. Google sign-in and cross-device profile/cart/order history use Firebase Authentication and Cloud Firestore.

## Run locally

```sh
npm install
cp .env.example .env
npm run dev
```

## Styling

Tailwind is used through `@apply` in the section stylesheets under `src/styling/`. JSX uses semantic class names, with shared page layout in `base.css` and separate files for the header, hero, catalog, footer, and overlays.

## Components and navigation

Reusable storefront sections, catalog controls/cards, cart rows/summary, profile/order panels, and drawers live in separate files under `src/components/`. The profile drawer opens a separate settings modal from the profile card, keeps an order preview, and opens separate history and invoice modals. Profile settings include delivery addresses, cake preferences, and avatar uploads. New orders save item names and unit prices for invoice display. `App.tsx` keeps account/cart state and passes data and actions into the components. `src/router.ts` centralizes the in-page hash links for the home, browse, catalog, and promise sections; navigation stays on one page and does not add a routing dependency.

For guest mode, leave `.env` empty. The cart and demo orders are stored in that browser. To enable Google accounts:

1. Create a Firebase project and register a web app.
2. Enable **Authentication → Google**, create a **Cloud Firestore** database, and enable **Firebase Storage** for profile photos.
3. Copy the Firebase web app values into `.env` using the names in `.env.example`.
4. Publish `firestore.rules` to Firestore and `storage.rules` to Firebase Storage.
5. Add the deployed `Zer0Deve.github.io` origin under Firebase Authentication's **Authorized domains**.

The web config is intended for browser use. Firestore rules restrict each profile and its orders to the authenticated owner. Never put service-account keys in the frontend.

## GitHub Pages

The GitHub Actions workflow builds and deploys the `main` branch to Pages. In repository settings, enable Pages with **GitHub Actions** as the build and deployment source. Add the six `VITE_FIREBASE_*` repository Actions secrets to enable real Google sign-in in the hosted build; without them the storefront stays usable in guest mode.

Checkout is deliberately a demo flow: it creates a confirmed order record, but does not collect payment or arrange fulfillment.

Delivery estimates are indicative only. Profile address validation currently allows only the PIN codes listed in `src/lib/delivery.ts`; update that allowlist when service coverage expands. Current listed-cake estimates are 6–7 hours for same-day delivery, an 8pm IST cutoff for midnight orders, and at least 48 hours for pre-orders.
