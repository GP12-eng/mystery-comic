const KEY = process.argv[2];
if (!KEY) { console.error("Usage: node setup-stripe.mjs <stripe_secret_key>"); process.exit(1); }

async function stripe(path, method = "GET", body = null) {
  const opts = { method, headers: { Authorization: `Bearer ${KEY}` } };
  if (body) { opts.headers["Content-Type"] = "application/x-www-form-urlencoded"; opts.body = new URLSearchParams(body).toString(); }
  const res = await fetch(`https://api.stripe.com/v1${path}`, opts);
  if (!res.ok) { console.error(`Stripe error: ${res.status} ${await res.text()}`); process.exit(1); }
  return res.json();
}

async function main() {
  // Create Basic product
  const basic = await stripe("/products", "POST", {
    name: "Nebula Noir Basic",
    description: "All games unlimited. Single-player & multiplayer.",
  });
  const basicPrice = await stripe("/prices", "POST", {
    product: basic.id,
    unit_amount: 599,
    currency: "usd",
    "recurring[interval]": "month",
  });
  console.log(`STRIPE_BASIC_PRICE_ID=${basicPrice.id}`);

  // Create Pro product
  const pro = await stripe("/products", "POST", {
    name: "Nebula Noir Pro",
    description: "All games + AI Chat + Script Murder (10/mo).",
  });
  const proPrice = await stripe("/prices", "POST", {
    product: pro.id,
    unit_amount: 999,
    currency: "usd",
    "recurring[interval]": "month",
  });
  console.log(`STRIPE_PRO_PRICE_ID=${proPrice.id}`);

  // Create Token pack products (one-time)
  for (const [tokens, price, name] of [[100, 299, "100 Tokens"], [500, 999, "500 Tokens"], [2000, 2499, "2000 Tokens"]]) {
    const p = await stripe("/products", "POST", { name, description: `${tokens} tokens for Nebula Noir games.` });
    const pr = await stripe("/prices", "POST", { product: p.id, unit_amount: price, currency: "usd" });
    console.log(`STRIPE_TOKEN_${tokens}_PRICE_ID=${pr.id}`);
  }

  console.log("\nDone. Add these to your .env.local file.");
}

main();
