# pay.fulllioncreativeworks.com

The Paddle account's neutral payments page for Fulllion Creative Works, LLC. One page serves both products sold through Paddle, Pocket Tabs™ and Waypoint VTT™, so neither product's site handles the other's customers. Paddle Retain (failed-payment emails and card updates) and the account's default payment link both need a page like this.

It is a plain static site, separate from the portfolio app: Firebase Hosting site `fcw-pay` in project `portfolio-4mkvh`, served at https://fcw-pay.web.app and, once DNS is set, https://pay.fulllioncreativeworks.com.

## How the page works

`public/index.html` has two views:

| Visitor | View | Shows |
| --- | --- | --- |
| Customer from a Paddle email (link has `?_ptxn=`) | Payment view | No catalog. Paddle.js opens that transaction's checkout over the page. Once Paddle reports the product, the page names only that product and its policies. |
| Anyone else, including Paddle's domain review | Store view | Both products, prices, each product's Terms, Privacy and Refunds, the contact email |

Both views show Paddle's merchant-of-record notice and the LLC's address.

- A small script in `<head>` picks the view before the page paints, so customers never see the catalog flash past.
- Paddle.js and `Paddle.Initialize` sit in the plain HTML, as Retain requires. With `?_ptxn=` in the address, Paddle.js opens the checkout by itself.
- `public/pay-view.js` holds the payment view's decisions (which product a checkout is for, and what to show at each checkout event). It has no DOM code, so `pay-view.test.mjs` tests it in Node.
- `public/pay.js` wires those decisions to the page. It reads product names and policy links from the store view's `<article data-product>` blocks, so each product's details live in one place.

Retain's rules hold: the page loads without query parameters, never redirects, needs no sign-in and has no analytics.

## Changing prices or products

Prices live only in the store view's `<article>` blocks in `public/index.html`, marked `PRICES`. Each price is in a `data-price` attribute too. The check compares those with the products' live pricing pages, so update the page in the same change as a price change.

`data-paddle-match` is the lowercase phrase in that product's Paddle product names ("pocket tabs", "waypoint"). Keep it matching if products are renamed in Paddle.

## Wording

Paddle refused the root domain, fulllioncreativeworks.com, on 2026-12-05 under its Acceptable Use Policy. It classed the site as "IT Services or Software Development Services" and "Personal Website". A subdomain may get the same review, so this page must read only as a seller of two software products: a short seller line, then the products, prices and policies. No portfolio, freelance or services wording, and no links back into the portfolio. The check enforces both. If Paddle refuses the subdomain anyway, the fallback is a separate neutral domain (about $10 to $20 a year, Fulllion's call) serving this same folder.

Every visible line is a draft until the Marketing session reviews it against the Marketing Voice Guide and Fulllion approves it.

**Terms acceptance** (Fulllion's standing rule, 2026-12-08): when Terms change in a way that affects users, they're told, a fresh acceptance is recorded (who, which version, when), and they're asked again once. This page has no accounts and asks no one to accept anything. It only links each product's own Terms, and the products and Paddle's checkout handle acceptance. So the rule has nothing to apply to here, and the same goes for the portfolio site. If this page ever gets its own Terms or sign-in, the rule applies. Rules: no legal name, use the LLC; no mention of Nucleus (Pocket Tabs isn't a Nucleus product); the address always says "STE", never PMB; Paddle's merchant-of-record sentence stays word for word. The policy wording isn't legal advice.

## Check

```
node pay-site/check-pay-site.mjs            # while working
node pay-site/check-pay-site.mjs --release  # before deploying: also requires the live token
```

It runs the payment view tests and confirms the page's required lines, policy links and rules. It also compares the prices with the live pricing pages and confirms every policy link answers. Each check was shown to fail when its piece was broken.

## Deploying

The live client-side token goes in `PADDLE_CLIENT_TOKEN` in `public/index.html`. Fulllion makes it in the live Paddle account under Settings → Authentication, on the Client-side tokens tab (older notes say Developer tools). His Paddle guide, section 3.3, has the steps. It starts `live_` and is public by design. Never a secret API key (`pdl_...`).

```
node pay-site/check-pay-site.mjs --release
firebase deploy --only hosting:fcw-pay --project portfolio-4mkvh
```

This deploys only this page. The portfolio itself still deploys with `firebase deploy --only apphosting`, which ignores this folder. Deploy only with Fulllion's OK.

## Custom domain

The domain is registered at Squarespace, but its DNS is on Cloudflare. In the Firebase console go to Hosting, choose site `fcw-pay`, then Add custom domain and enter `pay.fulllioncreativeworks.com`. Firebase lists the records to add. Add them in Cloudflare DNS with the proxy turned off ("DNS only", grey cloud), so Firebase can issue the certificate. Then submit the subdomain in Paddle → Website approval.

## Making it the default payment link

Paddle's default payment link is where its card-update and failed-payment emails send customers, for every product. Waypoint VTT's own checkouts set their own URL, so switching doesn't change them. Rules for the switch:

- Only after this subdomain shows "Checkout approved" in Paddle, the live token is deployed and a `?_ptxn=` link has been seen opening a checkout here.
- Only on Fulllion's word. Change the link in one step from the old page to this one; never leave it empty, or Paddle refuses transactions (`transaction_default_checkout_url_not_set`).
- After any switch, tell the Pocket Tabs session and the Waypoint website coordinator.

**Done 2026-12-08.** Paddle approved `pay.fulllioncreativeworks.com` (Checkout and Apple Pay). A real, unpaid Pocket Tabs Plus transaction opened from `?_ptxn=` here, the page named only Pocket Tabs™, and closing the checkout showed the closed message. On Fulllion's word, the live default payment link was changed in one step from `https://waypointvtt.com/pay` to `https://pay.fulllioncreativeworks.com`. Both sessions were told.

## Local preview

`python -m http.server 9010 --directory pay-site/public`, then open http://localhost:9010 for the store view, or http://localhost:9010/?_ptxn=test for the payment view. Without a token, the console says Paddle isn't set up. That's expected.
