# Cafe Corner website starter

This folder contains:

- `index.html` — the Cafe Corner front-end demo.
- `firebase.js` — a Firebase Web SDK starter module for saving QR orders and listening for live orders.

## Important status

The existing `index.html` is still the front-end demo. `firebase.js` is a starter connection module; it is **not automatically wired into the current HTML yet**. The five table QR codes, production staff/admin login, live sound alert, verified UPI/payment gateway, and production security rules still need to be integrated and tested before the site is used with customers.

GST is intentionally not added.

## 1. Create a Firebase project

1. Open https://console.firebase.google.com/
2. Create a project named `Cafe Corner`.
3. Add a Web App to the project.
4. Copy the Firebase web app configuration.
5. Open `firebase.js` and replace each `PASTE_...` placeholder in `firebaseConfig`.

The Firebase Web App config is intended for browser use. Never put a Firebase service-account JSON file, private key, or Admin SDK credentials in website files.

## 2. Enable Cloud Firestore

1. In the Firebase console, open **Build → Firestore Database**.
2. Create a database.
3. Choose a region close to your customers (for example, an available India region).
4. Do not leave Firestore in unrestricted test mode for a public launch.

The starter module writes customer orders to the `qrOrders` collection and listens for live order updates.

## 3. Use the Firebase module

Serve the website from a local web server or hosting provider. ES modules may not work reliably when opening the HTML directly with a `file://` URL.

Add a module script to the page where you want to connect the customer order form:

```html
<script type="module">
  import { placeQrOrder } from "./firebase.js";

  // Example only: call this when the customer presses "Place order".
  // Replace these sample items with the customer's actual cart.
  async function sendExampleOrder() {
    const orderId = await placeQrOrder({
      tableName: "Table 1",
      items: [{ name: "Veg Fried Rice", size: "Full", price: 109, qty: 1 }],
      customerNote: ""
    });
    console.log("Order submitted:", orderId);
  }
</script>
```

On the staff dashboard, subscribe to live orders:

```js
import { listenForQrOrders, updateQrOrderStatus } from "./firebase.js";

const stopListening = listenForQrOrders((orders) => {
  console.log("Latest Cafe Corner orders:", orders);
  // Render orders in the staff dashboard.
  // Play an alert sound when a newly observed order has status "new".
});

// When leaving the dashboard:
// stopListening();
```

These examples show how to call the module; the existing demo page does not yet contain this integration.

## 4. Firestore security before launch

Do not publish a public database with open read/write rules. The starter code alone is not a security system. Before launch, add Firebase Authentication for staff/admin and carefully designed Firestore Security Rules so:
- customers can create only valid new orders for the five allowed tables;
- customers cannot read other customers' orders or change order status;
- only authenticated, authorized staff can read orders and update statuses;
- only authorized admins can access sales/admin data.

For stronger validation, validate order prices and menu items on a trusted server or Cloud Function. Do not trust prices sent by a customer's browser.

## 5. Hosting and domain

Deploy the finished website to a hosting provider (Firebase Hosting is one option), then connect `cafecorner.in` using the DNS records shown by the hosting provider. Do not change DNS records until the hosting project is ready.

## 6. Before taking real orders

Test all five table links/QR codes, order submission, staff live updates, sound permissions, receipt printing, reconnect behavior, and access controls. Set up a real payment gateway separately if you want customers to pay online; a UPI payment-method label by itself does not verify payment.
