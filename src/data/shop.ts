/**
 * Items for sale on /shop.
 *
 * Prices come from the Society's email (Dec 2026): "The coin is $10…Coffee Mug $10..Shot Glass $5.
 * These items do not include shipping." The same prices are recorded in content-reference.md
 * ("Shop" section), and scripts/check-shop.mjs fails the build if this file, that table, or the
 * built page disagree.
 *
 * checkout_url: a Stripe Payment Link (https://buy.stripe.com/...). Until the Society's Stripe
 * account exists it stays 'TODO_STRIPE_LINK_<ID>', and the page shows "Call to order" instead
 * of a buy button. Swapping in the real link is a data-only change.
 *
 * If the Society goes with one Payment Link holding all three items, put that same URL on
 * every item.
 */
export interface ShopItem {
  id: string;
  name: string;
  /** Whole US dollars, shipping not included. */
  price: number;
  description: string;
  /** file_name in image-assets.json; the file must exist in src/images and public/images. */
  image: string;
  checkout_url: string;
}

export const shopItems: ShopItem[] = [
  {
    id: 'coin',
    name: 'Chanute AFB Golden Anniversary Coin',
    price: 10,
    description:
      'Bronze-toned coin marking 50 years of Chanute Air Force Base, 1917–1967. Comes in a protective plastic sleeve.',
    image: 'chanute-air-force-base-50th-anniversary-coin.jpg',
    checkout_url: 'TODO_STRIPE_LINK_COIN',
  },
  {
    id: 'mug',
    name: 'Chanute "End of an Era" Coffee Mug',
    price: 10,
    description:
      'White ceramic mug printed with the Chanute logo and "End of an Era, 1917–1993, Rantoul, Illinois."',
    image: 'chanute-air-force-base-commemorative-mug-rantoul.jpg',
    checkout_url: 'TODO_STRIPE_LINK_MUG',
  },
  {
    id: 'shot-glass',
    name: 'Chanute Shot Glass',
    price: 5,
    description:
      'Clear glass printed in blue with the Chanute logo, "We Sustain The Wings," and "1917–1993, Rantoul, Illinois."',
    image: 'chanute-air-force-base-shot-glass-rantoul.jpg',
    checkout_url: 'TODO_STRIPE_LINK_SHOT_GLASS',
  },
];

/** Group photo for the top of the shop page (file_name in image-assets.json). */
export const SHOP_GROUP_IMAGE = 'chanute-memorabilia-coin-mug-shot-glass.jpg';

export function isCheckoutPending(item: ShopItem): boolean {
  return item.checkout_url.startsWith('TODO');
}
