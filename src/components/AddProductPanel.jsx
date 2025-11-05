import { useMemo, useState } from "react";

const INITIAL_FORM = {
  name: "",
  description: "",
  price: "",
  image: "",
  quantity: "",
};

const placeHolderImages = [
  "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1462396881884-de2c07cb95ed?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1523475472560-d2df97ec485c?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
];

export default function AddProductPanel({ onAdd }) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [status, setStatus] = useState(null);

  const isValid = useMemo(() => {
    return (
      form.name.trim().length >= 3 &&
      form.description.trim().length >= 10 &&
      Number(form.price) > 0 &&
      form.image.trim().length > 0 &&
      Number.isInteger(Number(form.quantity)) &&
      Number(form.quantity) >= 0
    );
  }, [form]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRandomImage = () => {
    const randomUrl = placeHolderImages[Math.floor(Math.random() * placeHolderImages.length)];
    setForm((prev) => ({ ...prev, image: randomUrl }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isValid) {
      setStatus({ type: "error", message: "Fill out all fields to add a product." });
      return;
    }

    try {
      const product = await onAdd({
        name: form.name,
        description: form.description,
        price: form.price,
        image: form.image,
        quantity: Number(form.quantity),
      });

      setStatus({ type: "success", message: `${product.name} added to catalog.` });
      setForm(INITIAL_FORM);
    } catch (error) {
      setStatus({ type: "error", message: error.message || "Failed to add product." });
    }
  };

  return (
    <section className={`add-product ${isOpen ? "add-product--open" : ""}`}>
      <button
        type="button"
        className="add-product__toggle"
        onClick={() => setIsOpen((value) => !value)}
        aria-expanded={isOpen}
      >
        <span>{isOpen ? "Close" : "Add"} product</span>
        <span className="add-product__icon" aria-hidden="true" />
      </button>
      <div className="add-product__panel">
        <form className="add-product__form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="product-name">Name</label>
            <input
              id="product-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="E.g. Nebula Soundbar"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="product-description">Description</label>
            <textarea
              id="product-description"
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="Premium materials, seamless experience"
              required
            />
          </div>
          <div className="form-layout">
            <div className="form-group">
              <label htmlFor="product-price">Price</label>
              <input
                id="product-price"
                name="price"
                type="number"
                min="1"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="349"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="product-quantity">Stock Quantity</label>
              <input
                id="product-quantity"
                name="quantity"
                type="number"
                min="0"
                step="1"
                value={form.quantity}
                onChange={handleChange}
                placeholder="10"
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="product-image">Image URL</label>
            <div className="form-group__inline">
              <input
                id="product-image"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="https://..."
                required
              />
              <button type="button" className="ghost" onClick={handleRandomImage}>
                Surprise
              </button>
            </div>
          </div>
          {status && <p className={`form-status form-status--${status.type}`}>{status.message}</p>}
          <div className="add-product__actions">
            <button type="submit" className="primary" disabled={!isValid}>
              Add product
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
