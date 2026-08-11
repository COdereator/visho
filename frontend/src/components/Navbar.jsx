import React from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import logo from "../images/logo.png";

export default function Navbar() {
    const navigate = useNavigate();
    const { totalQty, openDrawer } = useStore();

    return (
        <nav className="ps-nav">
            {/* LOGO */}
            <button
                className="ps-logo"
                onClick={() => navigate("/")}
            >
                <img src={logo} alt="PRESSED" />
            </button>

            {/* DESKTOP NAV */}
            <div className="ps-nav-links">
                <button
                    className="ps-nav-link"
                    onClick={() => navigate("/")}
                >
                    SHOP
                </button>

                <button
                    className="ps-nav-link ps-nav-link-highlight"
                    onClick={() => navigate("/customize")}
                >
                    CUSTOMIZE T-SHIRT
                </button>
            </div>

            {/* CART */}
            <button
                className="ps-cart-btn"
                onClick={openDrawer}
            >
                CART
                <span className="ps-cart-count">
                    {totalQty}
                </span>
            </button>
        </nav>
    );
}