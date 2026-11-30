# RB Shield: Shopify theme

Web Developer Assignment, Task 2. Built on Dawn 16.2.0. No apps.

**Store:** https://rbh-shield.myshopify.com (password in my email)
**Build your box:** https://rbh-shield.myshopify.com/pages/build-your-box

## The brand

RB Shield is a made-up brand selling protective fight gear for MMA, boxing and Muay Thai. A box of 3 makes sense here because fighters usually buy gloves, wraps and a mouthguard together.

## What I changed

### Branding
- Colours, fonts and logo set through theme settings, so the shop owner can change them without code
- `assets/rb-shield.css`: a small brand layer loaded after Dawn's `base.css`, so Dawn's own files stay untouched and future updates merge cleanly. It uses Dawn's colour scheme variables, so nothing is hard-coded.

### Header, footer and mobile menu
- Sticky header, announcement bar, uppercase nav with a red bar under the current page
- Mobile menu drawer with bigger tap targets and the current page in red
- Dark footer with help links, brand text and email signup

### Homepage
Hero with two calls to action, the Fight Kit collection, a "Why RB Shield" section and a Build your box promo.

### Build your box
**`sections/build-your-box.liquid`**
- Products come from a collection picked in the theme editor
- Box size (default 3) and box name are section settings, so the owner can make a box of 4 without a developer
- Shows variant options and marks sold-out products

**`assets/build-your-box.js`**
- A custom element that tracks picks, stops at the box size, and keeps a running total
- Adds the whole box in **one** request to `/cart/add.js` using an `items` array
- Every item gets two line item properties:
  - `_box_id`: hidden, used to group the items (Dawn hides properties starting with `_`)
  - `Box`: visible label such as "Fight Kit #4F2A", which also shows at checkout and on the order, so the warehouse knows to pack them together
- Opens Dawn's cart drawer with the new contents, or goes to `/cart` if the drawer is turned off

**Cart grouping**
- `snippets/cart-box-header.liquid` prints a header row whenever a new box starts in the cart, with the box name, item count and box total
- Used in both `sections/main-cart-items.liquid` and `snippets/cart-drawer.liquid`
- `assets/cart-box.js`: the "Remove box" button removes every item in that box in one request to `/cart/update.js`

## Run locally

```bash
shopify theme dev --store rbh-shield
```

## Next steps if this were live
- Lock quantities on boxed items so a shopper can't break a box by changing one line
- Add a bundle discount, for example 10% off when 3 Fight Kit items are in the cart, using an automatic discount
- Update the drawer without a page reload after "Remove box"
- Replace the product photos with original RB Shield shots
