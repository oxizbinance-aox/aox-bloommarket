// economy.js — coins, the market stall, and the day's orders. The basket
// holds what was picked; the stall buys it at the season price (double for
// the season's favourite crops) and pays a bonus when an order is filled.
// Seeds are bought here too, so the shop is the whole money loop.

import { CROPS, cropById, ORDERS_PER_DAY } from "./config.js";
import { stallPrice } from "./seasons.js";

export function freshOrders(day, rng) {
  // Three orders, each for a random crop that can actually grow this season:
  // early days only ask for fast crops, later days for anything.
  const pool = day < 4 ? CROPS.slice(0, 3) : CROPS;
  const orders = [];
  for (let i = 0; i < ORDERS_PER_DAY; i++) {
    const crop = pool[Math.floor(rng() * pool.length)];
    const qty = 2 + Math.floor(rng() * 3); // 2..4
    orders.push({
      crop: crop.id,
      qty,
      filled: 0,
      bonus: qty * 4 + 6,
    });
  }
  return orders;
}

// Fill orders from the basket first: every basket crop that an order wants
// counts toward it, and a filled order pays its bonus on top of the price.
export function fillOrders(basket, orders) {
  let bonus = 0;
  const filledNames = [];
  for (const o of orders) {
    if (o.filled >= o.qty) continue;
    const have = basket[o.crop] ?? 0;
    const take = Math.min(have, o.qty - o.filled);
    if (take > 0) {
      o.filled += take;
      basket[o.crop] = have - take;
      if (o.filled >= o.qty) {
        bonus += o.bonus;
        filledNames.push(cropById(o.crop).name);
      }
    }
  }
  return { bonus, filledNames };
}

// Sell everything left in the basket at today's stall prices.
export function sellBasket(basket, day) {
  let coins = 0;
  let count = 0;
  for (const [id, n] of Object.entries(basket)) {
    if (!n) continue;
    coins += stallPrice(cropById(id), day) * n;
    count += n;
    basket[id] = 0;
  }
  return { coins, count };
}

export function seedCostTotal(seeds) {
  return CROPS.reduce((sum, c) => sum + (seeds[c.id] ?? 0) * c.seedCost, 0);
}

export const basketCount = (basket) =>
  Object.values(basket).reduce((a, b) => a + b, 0);

export const seedCount = (seeds) =>
  Object.values(seeds).reduce((a, b) => a + b, 0);
