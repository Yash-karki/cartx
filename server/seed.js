import pool from "./db.js";

const INITIAL_PRODUCTS = [
  {
    id: "p-aurora",
    name: "Aurora Wireless Headphones",
    description: "Spatial audio, adaptive noise cancellation, 30-hour battery life.",
    price: 249,
    image:
      "https://images.unsplash.com/photo-1518444028784-466f39c5290a?auto=format&fit=crop&w=600&q=80",
    quantity: 15,
  },
  {
    id: "p-lumen",
    name: "Lumen Smart Watch",
    description: "Titanium build, ECG, VO2, and dual-band GPS with sapphire glass.",
    price: 329,
    image:
      "https://images.unsplash.com/photo-1544117519-31a4b719223d?auto=format&fit=crop&w=600&q=80",
    quantity: 20,
  },
  {
    id: "p-silk",
    name: "Silk Ultrabook Sleeve",
    description: "Handcrafted Italian leather with magnetic snap and microfibre lining.",
    price: 119,
    image:
      "https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=600&q=80",
    quantity: 35,
  },
  {
    id: "p-nova",
    name: "Nova Desk Lamp",
    description: "Qi charging pad, ambient light sensors, and 64 million colour gradients.",
    price: 189,
    image:
      "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=600&q=80",
    quantity: 12,
  },
];

(async () => {
  try {
    for (const product of INITIAL_PRODUCTS) {
      await pool.query(
        `INSERT INTO products (id, name, description, price, image, quantity)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           description = EXCLUDED.description,
           price = EXCLUDED.price,
           image = EXCLUDED.image,
           quantity = EXCLUDED.quantity`,
        [product.id, product.name, product.description, product.price, product.image, product.quantity],
      );
    }

    console.log("Seed completed with", INITIAL_PRODUCTS.length, "records.");
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
})();
