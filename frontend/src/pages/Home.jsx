import React, { useCallback } from "react";
import { useStore } from "../context/StoreContext";
import { NavLink } from 'react-router-dom'
import img1 from '../images/1.jpeg'
import img2 from '../images/2.jpeg'
import img3 from '../images/3.jpeg'
import img4 from '../images/4.jpeg'
import img5 from '../images/5.jpeg'
import img6 from '../images/6.jpeg'
import img7 from '../images/7.jpeg'
import img8 from '../images/8.jpeg'
import img9 from '../images/9.jpeg'
import img10 from '../images/10.jpeg'
import img11 from '../images/11.jpeg'
import img12 from '../images/12.jpeg'
import img13 from '../images/13.jpeg'

const SIZES = ["S", "M", "L", "XL", "XXL"];

const PRODUCTS = [
  { id: 1, name: "Orbit", tag: "BEST SELLER", accent: "#FF6B1A", price: 449, desc: "Front chest print. 220 GSM combed cotton, oversized fit.", img: img1 },
  { id: 2, name: "Voltage", tag: "NEW", accent: "#2E6E62", price: 449, desc: "Bold print for people who don't do subtle. Regular fit, high-density ink.", img: img2 },
  { id: 3, name: "Blueprint", tag: "", accent: "#8A8578", price: 449, desc: "Clean, minimal print. Regular fit.", img: img3 },
  { id: 4, name: "Raw Type", tag: "LIMITED", accent: "#FF6B1A", price: 449, desc: "Oversized wordmark print. Heavyweight cotton, boxy fit.", img: img4 },
  { id: 5, name: "Frequency", tag: "", accent: "#2E6E62", price: 449, desc: "Soft-hand print, regular fit.", img: img5 },
  { id: 6, name: "Bullseye", tag: "BEST SELLER", accent: "#FF6B1A", price: 449, desc: "Front chest print. Everyday oversized tee.", img: img6 },
  { id: 7, name: "Design 07", tag: "", accent: "#8A8578", price: 449, desc: "Front chest print. 220 GSM combed cotton. [Edit this name/price/desc]", img: img7 },
  { id: 8, name: "Design 08", tag: "", accent: "#2E6E62", price: 449, desc: "Front chest print. 220 GSM combed cotton. [Edit this name/price/desc]", img: img8 },
  { id: 9, name: "Design 09", tag: "", accent: "#FF6B1A", price: 449, desc: "Front chest print. 220 GSM combed cotton. [Edit this name/price/desc]", img: img9 },
  { id: 10, name: "Design 10", tag: "", accent: "#8A8578", price: 449, desc: "Front chest print. 220 GSM combed cotton. [Edit this name/price/desc]", img: img10 },
  { id: 11, name: "Design 11", tag: "", accent: "#2E6E62", price: 449, desc: "Front chest print. 220 GSM combed cotton. [Edit this name/price/desc]", img: img11 },
  { id: 12, name: "Design 12", tag: "", accent: "#FF6B1A", price: 449, desc: "Front chest print. 220 GSM combed cotton. [Edit this name/price/desc]", img: img12 },
  { id: 13, name: "Design 13", tag: "", accent: "#8A8578", price: 449, desc: "Front chest print. 220 GSM combed cotton. [Edit this name/price/desc]", img: img13 },
];


export default function Home() {
  const { addItem, openDrawer } = useStore();
  const [activeProduct, setActiveProduct] = React.useState(null);
  const [selectedSize, setSelectedSize] = React.useState("M");
  const [selectedQty, setSelectedQty] = React.useState(1);

  const openModal = useCallback((product) => {
    setActiveProduct(product);
    setSelectedSize("M");
    setSelectedQty(1);
  }, []);
  const closeModal = useCallback(() => setActiveProduct(null), []);

  const addToCart = useCallback(() => {
    if (!activeProduct) return;
    addItem({ ...activeProduct, size: selectedSize, qty: selectedQty, custom: false });
    closeModal();
    openDrawer();
  }, [activeProduct, selectedSize, selectedQty, addItem, closeModal, openDrawer]);

  return (
    <div style={{ background: "var(--ink)", color: "var(--paper)", minHeight: "100vh" }}>
      <div className="ps-root">
        {/* HERO */}
        <section className="ps-hero">
          <div className="ps-hero-eyebrow">SMALL BATCH · PRINTED TO ORDER</div>
          <h1 className="ps-display">
            DESIGNS THAT
            <br />
            <span className="ps-outline" style={{ position: 'relative', top: '10px' }}>DON'T</span> <span style={{ position: 'relative', top: '10px' }}>BLEND IN</span>
          </h1>
          <p className="ps-hero-sub">
            Every tee is printed only after you order it — no dead stock, no mass production. Pick a design, choose your size, and it's on its way.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 36 }}>
            <a href="#shop" className="ps-hero-cta">BROWSE THE DROP →</a>
            <button className="ps-hero-cta outline-btn"><NavLink to='/customize' style={{ color : 'white' }}>CUSTOMIZE YOUR TEE</NavLink></button>
          </div>
        </section>

        {/* SHOP */}
        <section className="ps-section" id="shop">
          <div className="ps-section-head">
            <h2 className="ps-display">This Drop</h2>
            <div className="ps-section-tag">Tap any tee to pick a size and see it up close.</div>
          </div>
          <div className="ps-rail">
            {PRODUCTS.map((p) => (
              <div className="ps-card" key={p.id} onClick={() => openModal(p)}>
                {p.tag && <div className="ps-card-tag ps-mono">{p.tag}</div>}
                <div className="ps-shirt-wrap">
                  <img src={p.img} alt="" height={'100%'} width={'100%'} style={{ objectFit: 'cover' }} />
                </div>
                <h3>{p.name}</h3>
                <div className="ps-card-meta">
                  <span>PRINTED TO ORDER</span>
                  <span className="ps-card-price">₹{p.price}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="ps-footer">
          <div>© PRESSED — PRINTED IN SURAT, INDIA</div>
          <div>ORDERS CONFIRMED VIA WHATSAPP</div>
        </footer>

        {activeProduct && (
          <div className="ps-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
            <div className="ps-modal">
              <button className="ps-modal-close" onClick={closeModal}>×</button>
              <div className="ps-modal-visual">
                <img src={activeProduct.img} alt="" height={'500px'} width={'100%'} style={{ objectFit: 'cover' }} />
              </div>
              <div className="ps-modal-body">
                <h3>{activeProduct.name}</h3>
                <p className="ps-modal-desc">{activeProduct.desc}</p>

                <span className="ps-field-label">Size</span>
                <div className="ps-size-row">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      className={`ps-size-btn${selectedSize === s ? " active" : ""}`}
                      onClick={() => setSelectedSize(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                <span className="ps-field-label">Quantity</span>
                <div className="ps-qty-row">
                  <button className="ps-qty-btn" onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}>−</button>
                  <span className="ps-qty-val">{selectedQty}</span>
                  <button className="ps-qty-btn" onClick={() => setSelectedQty((q) => q + 1)}>+</button>
                </div>

                <div className="ps-modal-price">
                  <span className="ps-field-label" style={{ margin: 0 }}>Total</span>
                  <span className="amount">₹{activeProduct.price * selectedQty}</span>
                </div>

                <button className="ps-add-btn" onClick={addToCart}>ADD TO CART</button>
              </div>
            </div>
          </div>
        )}

        {/* CART DRAWER */}
      </div>
    </div>
  );
}
