import { useEffect } from "react";

export default function CheckoutModal({ receipt, onClose }) {
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  if (!receipt) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Order Complete</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="modal-body">
          <div className="modal-icon">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="10" strokeWidth="2" />
              <path d="M8 12l2 2 4-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="modal-message">Your order has been successfully placed.</p>
          <div className="modal-receipt">
            <div className="modal-receipt__row">
              <span>Subtotal</span>
              <span>${receipt.subtotal.toFixed(2)}</span>
            </div>
            <div className="modal-receipt__row">
              <span>Discount</span>
              <span className="highlight">-${receipt.discount.toFixed(2)}</span>
            </div>
            <div className="modal-receipt__row modal-receipt__total">
              <span>Total</span>
              <span>${receipt.total.toFixed(2)}</span>
            </div>
            <div className="modal-receipt__row">
              <span>Time</span>
              <span>{new Date(receipt.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="primary" onClick={onClose}>
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
