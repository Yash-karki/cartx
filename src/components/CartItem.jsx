export default function CartItem({ item, onIncrement, onDecrement, onRemove }) {
  return (
    <div className="cart-item">
      <div className="cart-item__media">
        <img src={item.image} alt="" loading="lazy" />
      </div>
      <div className="cart-item__details">
        <div className="cart-item__head">
          <h3>{item.name}</h3>
          <button type="button" className="ghost" onClick={onRemove}>
            Remove
          </button>
        </div>
        <p>{item.description}</p>
        <div className="cart-item__controls">
          <div className="cart-item__quantity">
            <button type="button" onClick={onDecrement} aria-label="Decrease quantity">
              −
            </button>
            <span>{item.quantity}</span>
            <button type="button" onClick={onIncrement} aria-label="Increase quantity">
              +
            </button>
          </div>
          <div className="cart-item__pricing">
            <span>${item.lineTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
