import CartItem from "./CartItem.jsx";

export default function CartSidebar({
  items,
  subtotal,
  discountValue,
  discountLabel,
  total,
  totalItems,
  discountInput,
  onDiscountInputChange,
  onApplyDiscount,
  onResetDiscount,
  discountStatus,
  onIncrement,
  onDecrement,
  onRemove,
  onClear,
  onCheckout,
  canCheckout,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  checkoutReceipt,
  isLoading,
}) {
  const hasDiscount = Boolean(discountValue);

  return (
    <aside className="cart">
      <header className="cart__header">
        <div>
          <h2>Cart</h2>
          <p>{totalItems} item{totalItems === 1 ? "" : "s"}</p>
        </div>
        <div className="cart__history">
          <button type="button" onClick={onUndo} disabled={!canUndo}>
            Undo
          </button>
          <button type="button" onClick={onRedo} disabled={!canRedo}>
            Redo
          </button>
        </div>
      </header>
      <div className="cart__body">
        {items.length === 0 ? (
          <div className="cart__empty">
            <p>Your selections will appear here.</p>
          </div>
        ) : (
          <ul className="cart__list">
            {items.map((item) => (
              <li key={item.id}>
                <CartItem
                  item={item}
                  onIncrement={() => onIncrement(item.id)}
                  onDecrement={() => onDecrement(item.id)}
                  onRemove={() => onRemove(item.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
      <footer className="cart__footer">
        <div className="cart__coupon">
          <label className="cart__coupon-label" htmlFor="coupon">
            Coupons
          </label>
          <div className="cart__coupon-input">
            <input
              id="coupon"
              type="text"
              value={discountInput}
              onChange={(event) => onDiscountInputChange(event.target.value)}
              placeholder="DISCOUNT10"
              autoComplete="off"
            />
            <button type="button" onClick={onApplyDiscount}>
              Apply
            </button>
            <button
              type="button"
              className="ghost"
              onClick={onResetDiscount}
              disabled={!discountInput && !hasDiscount}
            >
              Clear
            </button>
          </div>
          {discountStatus && (
            <p className={`cart__coupon-status cart__coupon-status--${discountStatus.type}`}>
              {discountStatus.message}
            </p>
          )}
        </div>
        <div className="cart__summary">
          <div>
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div>
            <span>Discount</span>
            <span className={hasDiscount ? "highlight" : ""}>
              {hasDiscount ? `-${discountValue.toFixed(2)} ${discountLabel ? `(${discountLabel})` : ""}` : "—"}
            </span>
          </div>
          <div className="cart__total">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
        {checkoutReceipt && (
          <div className="cart__receipt">
            <h3>Order snapshot</h3>
            <ul>
              <li>
                <span>Subtotal</span>
                <span>${checkoutReceipt.subtotal.toFixed(2)}</span>
              </li>
              <li>
                <span>Discount</span>
                <span>-${checkoutReceipt.discount.toFixed(2)}</span>
              </li>
              <li>
                <span>Total</span>
                <span>${checkoutReceipt.total.toFixed(2)}</span>
              </li>
              <li>
                <span>Time</span>
                <span>{checkoutReceipt.timestamp}</span>
              </li>
            </ul>
          </div>
        )}
        <div className="cart__actions">
          <button type="button" className="ghost" onClick={onClear} disabled={!canCheckout || isLoading}>
            Clear cart
          </button>
          <button type="button" className="primary" onClick={onCheckout} disabled={!canCheckout || isLoading}>
            {isLoading ? "Processing..." : "Checkout"}
          </button>
        </div>
      </footer>
    </aside>
  );
}
