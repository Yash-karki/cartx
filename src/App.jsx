import { useCallback, useEffect, useMemo, useState } from "react";
import ProductCard from "./components/ProductCard.jsx";
import CartSidebar from "./components/CartSidebar.jsx";
import AddProductPanel from "./components/AddProductPanel.jsx";
import CheckoutModal from "./components/CheckoutModal.jsx";
import ErrorToast from "./components/ErrorToast.jsx";
import { useStore } from "./store/StoreContext.jsx";

export default function App() {
  const { state, actions, history, isLoading, error } = useStore();
  const products = useMemo(() => state.inventory.toArray(), [state.inventory]);
  const [pulseId, setPulseId] = useState(null);
  const [discountInput, setDiscountInput] = useState(state.discount.code || "");
  const [discountStatus, setDiscountStatus] = useState(null);
  const [checkoutReceipt, setCheckoutReceipt] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    setDiscountInput(state.discount.code || "");
  }, [state.discount.code]);

  const handleAddToCart = useCallback(
    (productId) => {
      actions.addToCart(productId);
      setPulseId(productId);
      setTimeout(() => setPulseId(null), 600);
      setCheckoutReceipt(null);
    },
    [actions],
  );

  const handleApplyDiscount = useCallback(() => {
    if (!discountInput.trim()) {
      setDiscountStatus({ type: "error", message: "Enter a coupon code" });
      return;
    }
    const success = actions.applyDiscount(discountInput);
    setDiscountStatus(
      success
        ? { type: "success", message: "Discount applied" }
        : { type: "error", message: "Coupon not recognised" },
    );
  }, [actions, discountInput]);

  const handleResetDiscount = useCallback(() => {
    actions.resetDiscount();
    setDiscountStatus(null);
    setDiscountInput("");
  }, [actions]);

  const handleCheckout = useCallback(async () => {
    if (state.cart.isEmpty()) return;
    try {
      const receipt = await actions.checkout();
      setCheckoutReceipt(receipt);
      setShowModal(true);
      setDiscountStatus(null);
    } catch (err) {
      console.error("Checkout error:", err);
    }
  }, [actions, state.cart]);

  const handleCreateProduct = useCallback(
    async (productInput) => {
      const product = await actions.addProductToInventory(productInput);
      setCheckoutReceipt(null);
      return product;
    },
    [actions],
  );

  const totalItems = state.cart.totalItemsCount();

  const handleCloseModal = useCallback(() => {
    setShowModal(false);
  }, []);

  const handleCloseToast = useCallback(() => {
    actions.clearError();
  }, [actions]);

  return (
    <div className="app-shell">
      <header className="hero">
        <div className="hero__copy">
          <span className="hero__eyebrow">CartX Atelier</span>
          <h1>Modern commerce, reimagined.</h1>
          <p>
            Curate your collection with precision controls powered by data structures under the hood —
            Maps, Linked Lists, and Stacks keep every interaction fluid and reversible.
          </p>
        </div>
        <AddProductPanel onAdd={handleCreateProduct} />
      </header>
      <main className="layout">
        <section className="catalog">
          <div className="catalog__head">
            <h2>Featured Editions</h2>
            <span className="catalog__count">{products.length} products</span>
          </div>
          <div className="catalog__grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
                isHighlighted={pulseId === product.id}
              />
            ))}
          </div>
        </section>
        <CartSidebar
          items={state.totals.items}
          subtotal={state.totals.subtotal}
          discountValue={state.totals.discount}
          discountLabel={state.discount.label}
          total={state.totals.total}
          totalItems={totalItems}
          discountInput={discountInput}
          onDiscountInputChange={setDiscountInput}
          onApplyDiscount={handleApplyDiscount}
          onResetDiscount={handleResetDiscount}
          discountStatus={discountStatus}
          onIncrement={actions.addToCart}
          onDecrement={actions.decrementFromCart}
          onRemove={actions.removeFromCart}
          onClear={actions.clearCart}
          onCheckout={handleCheckout}
          canCheckout={!state.cart.isEmpty()}
          canUndo={history.canUndo}
          canRedo={history.canRedo}
          onUndo={actions.undo}
          onRedo={actions.redo}
          checkoutReceipt={checkoutReceipt}
          isLoading={isLoading}
        />
      </main>
      <CheckoutModal receipt={showModal ? checkoutReceipt : null} onClose={handleCloseModal} />
      <ErrorToast message={error} onClose={handleCloseToast} />
    </div>
  );
}
