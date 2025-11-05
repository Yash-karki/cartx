import { randomUUID } from "node:crypto";
import pool from "../db.js";

const productRowToEntity = (row) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  price: row.price,
  image: row.image,
  quantity: row.quantity,
  createdAt: row.created_at,
});

const list = async () => {
  const result = await pool.query("SELECT * FROM products ORDER BY created_at DESC");
  return result.rows.map(productRowToEntity);
};

const findById = async (id) => {
  const result = await pool.query("SELECT * FROM products WHERE id = $1", [id]);
  return result.rows.length > 0 ? productRowToEntity(result.rows[0]) : null;
};

const create = async ({ name, description, price, image, quantity }) => {
  const id = `p-${randomUUID()}`;
  await pool.query(
    "INSERT INTO products (id, name, description, price, image, quantity) VALUES ($1, $2, $3, $4, $5, $6)",
    [id, name, description, price, image, quantity],
  );
  return findById(id);
};

const updateQuantity = async (id, quantityDelta) => {
  await pool.query("UPDATE products SET quantity = quantity + $1 WHERE id = $2", [quantityDelta, id]);
  return findById(id);
};

const setQuantity = async (id, quantity) => {
  await pool.query("UPDATE products SET quantity = $1 WHERE id = $2", [quantity, id]);
  return findById(id);
};

const checkout = async (items) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    for (const item of items) {
      const result = await client.query("SELECT * FROM products WHERE id = $1", [item.productId]);
      
      if (result.rows.length === 0) {
        const error = new Error(`Product ${item.productId} not found`);
        error.code = "PRODUCT_NOT_FOUND";
        error.details = { productId: item.productId };
        throw error;
      }

      const product = result.rows[0];

      if (product.quantity < item.quantity) {
        const error = new Error("Insufficient stock");
        error.code = "INSUFFICIENT_STOCK";
        error.details = {
          productId: item.productId,
          available: product.quantity,
          requested: item.quantity,
          name: product.name,
        };
        throw error;
      }

      await client.query(
        "UPDATE products SET quantity = quantity - $1 WHERE id = $2",
        [item.quantity, item.productId],
      );
    }

    await client.query("COMMIT");
    return list();
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export default {
  list,
  findById,
  create,
  updateQuantity,
  setQuantity,
  checkout,
};
