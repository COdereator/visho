import React, { useMemo, useState } from "react";
import { useStore } from "../context/StoreContext";

const WHATSAPP_NUMBER = "919730508603";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

const initialForm = {
  fullName: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  landmark: "",
  note: "",
};

export default function Checkout() {
  const { cart, totalQty, cartTotal, changeQty, removeItem } = useStore();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [paid, setPaid] = useState(false);
  const [paying, setPaying] = useState(false);
  const [serverOrderId, setServerOrderId] = useState(null);
  const [serverMessage, setServerMessage] = useState("");

  /* ---------------- TOTALS ---------------- */

  const total = cartTotal;

  /* ---------------- QUANTITY ---------------- */

  const changeQtyHandler = (index, delta) => {
    changeQty(index, delta);
  };

  /* ---------------- REMOVE ---------------- */

  const removeItemHandler = (index) => {
    removeItem(index);
  };

  const validateForm = () => {
    if (!cart.length) {
      alert("Your cart is empty. Add items before checkout.");
      return false;
    }

    if (
      !form.fullName ||
      !form.phone ||
      !form.address ||
      !form.city ||
      !form.state ||
      !form.pincode
    ) {
      alert("Please fill all required delivery details.");
      return false;
    }

    if (!/^[6-9][0-9]{9}$/.test(form.phone)) {
      alert("Please enter a valid 10-digit mobile number.");
      return false;
    }

    if (!/^[0-9]{6}$/.test(form.pincode)) {
      alert("Please enter a valid 6-digit pincode.");
      return false;
    }

    return true;
  };

  const createServerOrder = async (method) => {
    const payload = {
      fullName: form.fullName,
      phone: form.phone,
      address: form.address,
      city: form.city,
      state: form.state,
      pincode: form.pincode,
      landmark: form.landmark,
      note: form.note,
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: Number(item.price || 0),
        qty: Number(item.qty || 1),
        size: item.size,
        custom: item.custom,
        image: item.previewImage || item.image || item.img || item.teeSource || "",
      })),
      paymentMethod: method,
      total,
    };

    const response = await fetch(`${API_BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData?.error || "Unable to create order on server.");
    }

    const json = await response.json();
    return { server: json, payload };
  };

  const payOnline = async () => {
    if (!validateForm()) return;
    if (!cart.length) return;
    if (paid) {
      alert("Online payment already completed. You can now place the order via WhatsApp.");
      return;
    }

    setPaying(true);
    setServerMessage("");

    try {
      if (!window.Razorpay) {
        throw new Error("Razorpay checkout library is not loaded.");
      }

      const data = await createServerOrder("online");
      // data.server contains the server response (razorpay info), data.payload is the order payload
      setServerOrderId(null);
      const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID || "";

      if (!razorpayKey) {
        setPaying(false);
        setServerMessage("Razorpay key is not configured in the frontend. Set VITE_RAZORPAY_KEY_ID in frontend/.env");
        alert("Payment cannot proceed: Razorpay key missing. Please set VITE_RAZORPAY_KEY_ID in frontend/.env and restart the dev server.");
        return;
      }

      const options = {
        key: razorpayKey,
        amount: data.server.razorpay.amount,
        currency: data.server.razorpay.currency,
        name: "VISHØ",
        description: "Order payment",
        order_id: data.server.razorpay.orderId,
        modal: {
          ondismiss: function () {
            setPaying(false);
            setServerMessage("Payment cancelled by user.");
          },
        },
        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await fetch(`${API_BASE}/api/orders/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                order: data.payload,
                razorpayPaymentId: paymentResponse.razorpay_payment_id,
                razorpayOrderId: paymentResponse.razorpay_order_id,
                razorpaySignature: paymentResponse.razorpay_signature,
              }),
            });

            if (!verifyResponse.ok) {
              const errorData = await verifyResponse.json();
              throw new Error(errorData?.error || "Payment verification failed.");
            }

            const saved = await verifyResponse.json();

            setPaid(true);
            setServerOrderId(saved.order?._id || null);
            setServerMessage("Payment successful. Press ORDER VIA WHATSAPP to confirm.");
            alert("Payment successful. Now press ORDER VIA WHATSAPP to confirm your order.");
          } catch (verifyError) {
            setServerMessage(verifyError.message);
            alert(verifyError.message);
          } finally {
            setPaying(false);
          }
        },
        prefill: {
          name: form.fullName,
          contact: form.phone,
        },
        theme: {
          color: "#FF6B1A",
        },
      };

      const checkout = new window.Razorpay(options);
      checkout.on("payment.failed", function () {
        setPaying(false);
        setServerMessage("Payment was not completed. Please try again.");
      });
      checkout.open();
    } catch (error) {
      setServerMessage(error.message);
      setPaying(false);
    }
  };

  const openWhatsApp = () => {
    let message = `Hi! I'd like to place an order from PRESSED.

CUSTOMER DETAILS
Name: ${form.fullName}
Mobile: ${form.phone}

DELIVERY ADDRESS
${form.address}
${form.city}, ${form.state} - ${form.pincode}
`;

    if (form.landmark) {
      message += `Landmark: ${form.landmark}\n`;
    }

    if (form.note) {
      message += `Delivery note: ${form.note}\n`;
    }

    message += `Payment method: ${paymentMethod === "online" ? (paid ? "Paid online" : "Online (pending)") : "Cash on delivery (COD)"}\n`;

    message += `\nORDER DETAILS\n`;

    cart.forEach((item) => {
      const qty = Number(item.qty || 1);
      const price = Number(item.price || 0);
      const label = item.custom ? `${item.name} (my uploaded design)` : item.name;
      message += `• ${label} — Size ${item.size || "—"} × ${qty} — ₹${price * qty}\n`;

      if (item.custom) {
        const designLink = item.previewImage || item.image || item.img || item.teeSource;
        if (designLink) {
          message += `  Design: ${designLink}\n`;
        }
      }
    });

    message += `\nTOTAL: ₹${total}\nDELIVERY: FREE\n\nPlease confirm availability, delivery and payment details.`;

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`, "_blank");
  };

  const checkoutWhatsApp = async () => {
    if (!validateForm()) return;

    if (paymentMethod === "online" && !paid) {
      alert("Please complete online payment before placing your order via WhatsApp.");
      return;
    }

    setLoading(true);
    setServerMessage("");

    try {
      if (paymentMethod === "COD") {
        const data = await createServerOrder("COD");
        setServerOrderId(data.server.order._id);
      }

      openWhatsApp();
    } catch (error) {
      setServerMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- FORM ---------------- */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  return (
    <div className="checkout-page">

      {/* ================= HEADER ================= */}

      <section className="checkout-hero">

        <div className="hero-eyebrow">
          CHECKOUT
        </div>

        <div className="checkout-head">

          <h1 className="display">
            Your Cart
          </h1>

          <p>
            Everything you've added from the
            store and the design studio.
          </p>

        </div>

      </section>


      {/* ================= MAIN ================= */}

      <section className="checkout-section">

        {/* CART */}

        <div className="cart-section">

          <div className="form-section">

            <div className="form-title">

              <span className="form-number">
                01
              </span>

              <h3>
                Review Your Cart
              </h3>

            </div>


            <div className="cart-topline">

              <span>
                {totalQty}{" "}
                {totalQty === 1
                  ? "ITEM"
                  : "ITEMS"}
              </span>

              <span>
                EDIT QUANTITY BELOW
              </span>

            </div>


            {cart.length === 0 ? (

              <div className="empty-state">

                Your cart is empty.
                <br />

                Go pick a design or build
                your own.

                <br />

                <a href="/shop">
                  Browse the drop →
                </a>

              </div>

            ) : (

              <div className="cart-list">

                {cart.map((item, index) => (

                  <div
                    className="cart-item"
                    key={item.id || index}
                  >

                    <img
                      src={
                        item.previewImage ||
                        item.image ||
                        item.img ||
                        item.teeSource
                      }
                      alt={
                        item.name ||
                        "Product"
                      }
                    />


                    <div className="item-meta">

                      <strong>
                        {item.name ||
                          "Product"}
                      </strong>

                      <span>
                        SIZE{" "}
                        {item.size || "—"}{" "}
                        · ₹
                        {Number(
                          item.price || 0
                        )} EACH
                      </span>


                      <div className="item-controls">

                        <div className="qty-control">

                          <button
                            type="button"
                            onClick={() =>
                              changeQty(
                                index,
                                -1
                              )
                            }
                          >
                            −
                          </button>

                          <span>
                            {Number(
                              item.qty || 1
                            )}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              changeQty(
                                index,
                                1
                              )
                            }
                          >
                            +
                          </button>

                        </div>


                        <span className="item-price">
                          ₹
                          {Number(
                            item.price || 0
                          ) *
                            Number(
                              item.qty || 1
                            )}
                        </span>

                      </div>

                    </div>


                    <button
                      className="remove-btn"
                      type="button"
                      onClick={() =>
                        removeItem(index)
                      }
                    >
                      ×
                    </button>

                  </div>

                ))}

              </div>

            )}

          </div>


          {/* DELIVERY */}

          <form
            className="checkout-form"
            onSubmit={(e) =>
              e.preventDefault()
            }
          >

            <div className="form-section">

              <div className="form-title">

                <span className="form-number">
                  02
                </span>

                <h3>
                  Delivery Details
                </h3>

              </div>


              <div className="form-grid">

                <Input
                  label="Full Name *"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                />


                <Input
                  label="Mobile Number *"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  type="tel"
                />


                <div className="field full">

                  <label>
                    Full Address *
                  </label>

                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="House / Flat no., building, street, area"
                  />

                </div>


                <Input
                  label="City *"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Mumbai"
                />


                <div className="field">

                  <label>
                    State *
                  </label>

                  <select
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                  >

                    <option value="">
                      Select state
                    </option>

                    <option>
                      Maharashtra
                    </option>

                    <option>
                      Gujarat
                    </option>

                    <option>
                      Delhi
                    </option>

                    <option>
                      Karnataka
                    </option>

                    <option>
                      Tamil Nadu
                    </option>

                    <option>
                      Telangana
                    </option>

                    <option>
                      West Bengal
                    </option>

                    <option>
                      Rajasthan
                    </option>

                    <option>
                      Uttar Pradesh
                    </option>

                    <option>
                      Madhya Pradesh
                    </option>

                    <option>
                      Other
                    </option>

                  </select>

                </div>


                <Input
                  label="Pincode *"
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="6-digit pincode"
                  maxLength={6}
                />


                <Input
                  label="Landmark (Optional)"
                  name="landmark"
                  value={form.landmark}
                  onChange={handleChange}
                  placeholder="Nearby landmark"
                />


                <Input
                  label="Delivery Note (Optional)"
                  name="note"
                  value={form.note}
                  onChange={handleChange}
                  placeholder="Any useful instruction for delivery"
                  full
                />

                <div className="field full">
                  <label>Payment Method</label>

                  <div className="payment-method-grid">
                    <button
                      type="button"
                      className={`payment-option ${paymentMethod === 'COD' ? 'active' : ''}`}
                      onClick={() => { setPaymentMethod('COD'); setPaid(false); }}
                    >
                      <span className="payment-icon">💵</span>
                      <span className="payment-option-text">
                        <span style={{ color: 'white', fontSize: '15px' }}>Cash on Delivery</span>
                        <span>Pay when it arrives</span>
                      </span>
                      <span className="payment-radio-dot" />
                    </button>

                    <button
                      type="button"
                      className={`payment-option ${paymentMethod === 'online' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('online')}
                    >
                      <span className="payment-icon">⚡</span>
                      <span className="payment-option-text">
                        <span style={{ color: 'white', fontSize: '15px' }}>Online Payment</span>
                        <span>Card, UPI, wallet</span>
                      </span>
                      <span className="payment-radio-dot" />
                    </button>
                  </div>

                  {paymentMethod === 'online' && !paid && (
                    <button type="button" className="ps-add-btn" style={{ marginTop: 16 }} onClick={payOnline} disabled={!cart.length || paying}>
                      {paying ? 'PROCESSING PAYMENT...' : 'PAY ONLINE'}
                    </button>
                  )}

                  {paymentMethod === 'online' && paid && (
                    <div className="payment-success">✓ Payment complete</div>
                  )}

                  <div style={{ marginTop: 12 }}>
                    {(paymentMethod === 'COD' || (paymentMethod === 'online' && paid)) && (
                      <button
                        type="button"
                        className="whatsapp-checkout-btn"
                        onClick={checkoutWhatsApp}
                        disabled={!cart.length || loading}
                      >
                        ORDER VIA WHATSAPP →
                      </button>
                    )}
                  </div>
                </div>

              </div>


              <p className="delivery-note">
                Enter the address where you want
                the order delivered. We'll confirm
                delivery and payment with you on
                WhatsApp.
              </p>

            </div>

          </form>

        </div>


        {/* ================= SUMMARY ================= */}

        <aside className="summary-column">

          <div className="card">

            <h4>
              Order Summary
            </h4>


            <div className="summary-lines">

              <div className="summary-line">

                <span>
                  ITEMS
                </span>

                <strong>
                  ₹{total}
                </strong>

              </div>


              <div className="summary-line">

                <span>
                  DELIVERY
                </span>

                <strong>
                  {total
                    ? "FREE"
                    : "—"}
                </strong>

              </div>

            </div>


            <div className="cart-total">

              <span>
                TOTAL
              </span>

              <span className="amount">
                ₹{total}
              </span>

            </div>


          </div>


          {/* HELP */}

          <div className="card help-card">

            <h4>
              Need Help?
            </h4>

            <p>
              If something looks off, update
              your quantity or continue shopping
              before placing the order.
            </p>

            <a
              className="secondary-link"
              href="/shop"
            >
              ← Continue shopping
            </a>

          </div>

        </aside>

      </section>


      {/* ================= FOOTER ================= */}

      <footer>

        <div>
          © VISHO — PRINTED IN SURAT, INDIA
        </div>

        <div>
          ORDERS CONFIRMED VIA WHATSAPP
        </div>

      </footer>

    </div>
  );
}


/* ================= INPUT COMPONENT ================= */

function Input({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  maxLength,
  full = false,
}) {
  return (
    <div
      className={`field ${full ? "full" : ""
        }`}
    >

      <label>
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
      />

    </div>
  );
}