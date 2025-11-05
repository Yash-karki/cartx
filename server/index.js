import express from "express";
import cors from "cors";
import productRepository from "./repositories/productRepository.js";

const app = express();

app.use(cors());
app.use(express.json());

const apiRouter = express.Router();

apiRouter.get("/products", async (req, res, next) => {
  try {
    const products = await productRepository.list();
    res.json({ products });
  } catch (error) {
    next(error);
  }
});

apiRouter.post("/products", async (req, res, next) => {
  try {
    const { name, description, price, image, quantity } = req.body ?? {};
    if (!name || !description || !image || typeof price === "undefined" || typeof quantity === "undefined") {
      return res.status(400).json({ error: "Missing required product fields." });
    }
    const parsedPrice = Number(price);
    const parsedQuantity = Number(quantity);
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      return res.status(400).json({ error: "Price must be a positive number." });
    }
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 0) {
      return res.status(400).json({ error: "Quantity must be a non-negative integer." });
    }
    const product = await productRepository.create({
      name: name.trim(),
      description: description.trim(),
      price: parsedPrice,
      image: image.trim(),
      quantity: parsedQuantity,
    });
    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
});

apiRouter.post("/checkout", async (req, res, next) => {
  try {
    const { items } = req.body ?? {};
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Checkout requires at least one cart item." });
    }

    const normalized = items.map((item) => ({
      productId: String(item.productId ?? "").trim(),
      quantity: Number(item.quantity ?? 0),
    }));

    for (const item of normalized) {
      if (!item.productId) {
        return res.status(400).json({ error: "Each item must include a productId." });
      }
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        return res.status(400).json({ error: "Each item must include a positive integer quantity." });
      }
    }

    const updatedProducts = await productRepository.checkout(normalized);
    res.json({ success: true, products: updatedProducts });
  } catch (error) {
    if (error.code === "INSUFFICIENT_STOCK") {
      return res.status(409).json({ error: "INSUFFICIENT_STOCK", details: error.details });
    }
    if (error.code === "PRODUCT_NOT_FOUND") {
      return res.status(404).json({ error: "PRODUCT_NOT_FOUND", details: error.details });
    }
    next(error);
  }
});

app.use("/api", apiRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 5174;

app.listen(PORT, () => {
  console.log(`CartX API listening on http://localhost:${PORT}`);
});

export default app;
