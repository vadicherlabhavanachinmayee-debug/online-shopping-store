import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  CreditCard,
  Smartphone,
  Banknote,
  ArrowLeft,
  Trash2,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import "./Payment.css";

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();

  const { product, items } = location.state || {};

  const groupItems = (rawItems) => {
    const map = new Map();
    rawItems.forEach((item) => {
      const existing = map.get(item.name);
      if (existing) {
        existing.quantity += item.quantity || 1;
      } else {
        map.set(item.name, { ...item, quantity: item.quantity || 1 });
      }
    });
    return Array.from(map.values());
  };

  const [checkoutItems, setCheckoutItems] = useState(() =>
    groupItems(items || (product ? [product] : []))
  );
  const [paymentMethod, setPaymentMethod] = useState("UPI");

  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    street: "",
    city: "",
    pincode: "",
  });

  const [orderConfirmation, setOrderConfirmation] = useState(null);

  const syncCartStorage = (groupedItems) => {
    if (!items) return;
    const flat = groupedItems.flatMap((item) =>
      Array.from({ length: item.quantity }, () => {
        const { quantity, ...rest } = item;
        return rest;
      })
    );
    localStorage.setItem("cartItems", JSON.stringify(flat));
  };

  const grandTotal = checkoutItems.reduce(
    (total, item) => total + Number(item.price || 0) * (item.quantity || 1),
    0
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setAddress((previousAddress) => ({
      ...previousAddress,
      [name]: value,
    }));
  };

  const updateQuantity = (index, delta) => {
    setCheckoutItems((previousItems) => {
      const updatedItems = previousItems
        .map((item, i) =>
          i === index ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0);
      syncCartStorage(updatedItems);
      return updatedItems;
    });
  };

  const removeItem = (index) => {
    setCheckoutItems((previousItems) => {
      const updatedItems = previousItems.filter((_, i) => i !== index);
      syncCartStorage(updatedItems);
      return updatedItems;
    });
  };

  const placeOrder = () => {
    const cleanedAddress = {
      fullName: address.fullName.trim(),
      phone: address.phone.trim(),
      street: address.street.trim(),
      city: address.city.trim(),
      pincode: address.pincode.trim(),
    };

    if (Object.values(cleanedAddress).some((value) => !value)) {
      alert("Please fill in all shipping details!");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(cleanedAddress.phone)) {
      alert("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(cleanedAddress.pincode)) {
      alert("Please enter a valid 6-digit pincode.");
      return;
    }

    if (checkoutItems.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    const totalCount = checkoutItems.reduce(
      (sum, item) => sum + (item.quantity || 1),
      0
    );

    if (items) {
      localStorage.removeItem("cartItems");
    }

    setOrderConfirmation({
      orderId: `URB-${Math.floor(100000 + Math.random() * 900000)}`,
      fullName: cleanedAddress.fullName,
      addressText: `${cleanedAddress.street}, ${cleanedAddress.city} - ${cleanedAddress.pincode}`,
      total: grandTotal,
      paymentMethod,
      itemCount: totalCount,
    });
  };

  if (orderConfirmation) {
    return (
      <div className="payment-wrapper">
        <div className="confirmation-card glass-card">
          <CheckCircle2 size={56} color="#16a34a" />
          <h1>Order Confirmed!</h1>
          <p className="order-id">Order ID: {orderConfirmation.orderId}</p>

          <div className="confirmation-details">
            <p><strong>Deliver to:</strong> {orderConfirmation.fullName}</p>
            <p><strong>Address:</strong> {orderConfirmation.addressText}</p>
            <p><strong>Items:</strong> {orderConfirmation.itemCount}</p>
            <p><strong>Payment:</strong> {orderConfirmation.paymentMethod}</p>
            <p>
              <strong>Total Paid:</strong> ₹
              {orderConfirmation.total.toLocaleString("en-IN")}
            </p>
          </div>

          <p className="secure-text">
            🔒 Demo checkout — no real payment is processed.
          </p>

          <button
            className="confirm-btn"
            onClick={() => navigate("/home", { replace: true })}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="empty-payment">
        <h2>Your checkout is empty</h2>
        <button
          className="back-btn"
          onClick={() => navigate("/home")}
        >
          Back to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="payment-wrapper">
      <div className="payment-container">
        <header className="payment-header">
          <button
            className="back-link"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={20} /> Back
          </button>

          <h1>Complete Your Purchase</h1>
        </header>

        <div className="payment-grid">
          <div className="left-column">
            <div className="shipping-form glass-card">
              <div className="section-title">
                <MapPin size={20} color="#6366f1" />
                <h2>Shipping Address</h2>
              </div>

              <div className="form-group">
                <input
                  type="text"
                  name="fullName"
                  placeholder="Full Name"
                  value={address.fullName}
                  onChange={handleInputChange}
                  autoComplete="name"
                  required
                />

                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  value={address.phone}
                  onChange={handleInputChange}
                  autoComplete="tel"
                  maxLength={10}
                  required
                />
              </div>

              <input
                type="text"
                name="street"
                placeholder="Street Address / House No."
                value={address.street}
                onChange={handleInputChange}
                autoComplete="street-address"
                required
              />

              <div className="form-group">
                <input
                  type="text"
                  name="city"
                  placeholder="City"
                  value={address.city}
                  onChange={handleInputChange}
                  autoComplete="address-level2"
                  required
                />

                <input
                  type="text"
                  name="pincode"
                  placeholder="Pincode"
                  value={address.pincode}
                  onChange={handleInputChange}
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="postal-code"
                  required
                />
              </div>
            </div>

            <div className="order-summary glass-card">
              <h2>Order Summary</h2>

              <div className="items-list">
                {checkoutItems.map((item, index) => (
                  <div
                    key={item._id || `${item.name}-${index}`}
                    className="order-item"
                  >
                    <img src={item.image} alt={item.name} />

                    <div className="item-info">
                      <h4>{item.name}</h4>
                      <p className="item-price">
                        ₹{(Number(item.price) * item.quantity).toLocaleString("en-IN")}
                      </p>
                      <div className="qty-controls">
                        <button
                          type="button"
                          onClick={() => updateQuantity(index, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(index, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <button
                      className="remove-btn"
                      onClick={() => removeItem(index)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="grand-total">
                <span>Total Amount:</span>
                <span>₹{grandTotal.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          <div className="right-column">
            <div className="payment-methods glass-card">
              <h2>Payment Method</h2>

              <div className="method-options">
                <label
                  className={`method-label ${
                    paymentMethod === "UPI" ? "active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="UPI"
                    checked={paymentMethod === "UPI"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <Smartphone className="method-icon" color="#6366f1" />
                  <span>UPI (GPay / PhonePe)</span>
                </label>

                <label
                  className={`method-label ${
                    paymentMethod === "Card" ? "active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Card"
                    checked={paymentMethod === "Card"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <CreditCard className="method-icon" color="#ff00ff" />
                  <span>Debit / Credit Card</span>
                </label>

                <label
                  className={`method-label ${
                    paymentMethod === "COD" ? "active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <Banknote className="method-icon" color="#d4b900" />
                  <span>Cash on Delivery</span>
                </label>
              </div>

              <button
                className="confirm-btn"
                onClick={placeOrder}
                disabled={checkoutItems.length === 0}
              >
                Place Order • ₹{grandTotal.toLocaleString("en-IN")}
              </button>

              <p className="secure-text">
                🔒 Demo checkout — no real payment is processed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Payment;