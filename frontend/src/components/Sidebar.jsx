import React from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";

export default function Sidebar() {
    const navigate = useNavigate();
    const { cart, cartTotal, drawerOpen, closeDrawer, removeItem } = useStore();

    const goToCheckout = () => {
        closeDrawer();
        navigate("/checkout");
    };

    return (
        <>
            <style>
                {`
            * {
                font-family: 'Anton', sans-serif;
                }
            `}
            </style>
            <div className={`ps-drawer-overlay ${drawerOpen ? "open" : ""}`} onClick={closeDrawer} />

            <aside className={`ps-drawer ${drawerOpen ? "open" : ""}`}>
                <div className="ps-drawer-head">
                    <h3 style={{ color: 'white' }}>Your Cart</h3>
                    <button className="ps-modal-close" style={{ position: "static" }} onClick={closeDrawer}>
                        ×
                    </button>
                </div>

                <div className="ps-drawer-items">
                    {cart.length === 0 ? (
                        <div className="ps-drawer-empty">
                            Your cart is empty.
                            <br />
                            Go pick a design.
                        </div>
                    ) : (
                        cart.map((item, index) => (
                            <div className="ps-drawer-item" key={item.id || index}>
                                <img
                                    src={item.previewImage || item.teeSource || item.img || item.image}
                                    alt={item.name || "Cart item"}
                                    height="50"
                                    width="50"
                                    style={{ objectFit: "cover" }}
                                />
                                <div className="ps-drawer-item-info">
                                    <span style={{ color: 'white' }}>{item.name}</span>
                                    <div className="ps-drawer-item-meta">
                                        SIZE {item.size || "—"} · QTY {item.qty} · ₹{item.price * item.qty}
                                    </div>
                                </div>
                                <button className="ps-drawer-remove" onClick={() => removeItem(index)}>
                                    ×
                                </button>
                            </div>
                        ))
                    )}
                </div>

                <div className="ps-drawer-foot">
                    <div className="ps-drawer-total">
                        <span style={{ color: 'white' }}>TOTAL</span>
                        <span className="amount">₹{cartTotal}</span>
                    </div>

                    <button className="ps-checkout-btn" disabled={!cart.length} onClick={goToCheckout}>
                        CHECKOUT →
                    </button>

                    <div className="ps-checkout-note">
                        You'll fill delivery details and place the order on WhatsApp from the checkout page.
                    </div>
                </div>
            </aside>
        </>
    );
}
