import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../context/StoreContext";

import img1 from '../images/1.jpeg'
import img2 from '../images/2.jpeg'
import img3 from '../images/3.jpeg'
import img14 from '../images/14.png'
import img15 from '../images/15.png'
import img16 from '../images/16.png'

const TEE_OPTIONS = [
  { name: "Ink Black", src: img14, hex: "#1C1D24" },
  { name: "Off White", src: img15, hex: "#DDD5C4" },
  { name: "Oat Beige", src: img16, hex: "#E8D8C3" },
];

const SIZES = ["S", "M", "L", "XL", "XXL"];
const CUSTOM_PRICE_BASE = 449;
const CUSTOM_PRICE_BOTH = 499;

const PRODUCTS = [
  { name: "Orbit", image: img1, price: 399, tag: "BEST SELLER" },
  { name: "Voltage", image: img2, price: 399, tag: "NEW" },
  { name: "Raw Type", image: img3, price: 449, tag: "LIMITED" },
];

export default function Customize() {
  const { addItem, openDrawer } = useStore();
  const [customTee, setCustomTee] = useState(TEE_OPTIONS[0]);
  const [customSize, setCustomSize] = useState("M");
  const [customQty, setCustomQty] = useState(1);
  const [pocketImage, setPocketImage] = useState(null);
  const [chestImage, setChestImage] = useState(null);
  const [pocketName, setPocketName] = useState("");
  const [chestName, setChestName] = useState("");
  const [pocketScale, setPocketScale] = useState(100);
  const [chestScale, setChestScale] = useState(100);
  const [pocketPos, setPocketPos] = useState({ x: 20, y: 22 });
  const [chestPos, setChestPos] = useState({ x: 50, y: 40 });
  const [adding, setAdding] = useState(false);

  const teeFrameRef = useRef(null);
  const dragRef = useRef(null);

  const hasDesign = Boolean(pocketImage || chestImage);
  const price = pocketImage && chestImage ? CUSTOM_PRICE_BOTH : CUSTOM_PRICE_BASE;
  const studioPrice = price * customQty;

  useEffect(() => {
    const move = (event) => {
      if (!dragRef.current || !teeFrameRef.current) return;

      const { zone, offsetX, offsetY } = dragRef.current;
      const frame = teeFrameRef.current.getBoundingClientRect();
      const scale = zone === "pocket" ? pocketScale : chestScale;
      const base = zone === "pocket" ? { width: 18, height: 20 } : { width: 40, height: 36 };
      const width = base.width * scale / 100;
      const height = base.height * scale / 100;

      const left = event.clientX - frame.left - offsetX + (width / 2 / 100) * frame.width;
      const top = event.clientY - frame.top - offsetY + (height / 2 / 100) * frame.height;

      const next = {
        x: Math.min(85, Math.max(15, (left / frame.width) * 100)),
        y: Math.min(88, Math.max(10, (top / frame.height) * 100)),
      };

      if (zone === "pocket") setPocketPos(next);
      else setChestPos(next);
    };

    const up = () => {
      dragRef.current = null;
      document.body.style.userSelect = "";
    };

    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
    };
  }, [pocketScale, chestScale]);

  const startDrag = (event, zone) => {
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    dragRef.current = {
      zone,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
    };
    target.setPointerCapture?.(event.pointerId);
    document.body.style.userSelect = "none";
  };

  const readFile = (file, zone) => {
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (zone === "pocket") {
        setPocketImage(event.target.result);
        setPocketName(file.name);
      } else {
        setChestImage(event.target.result);
        setChestName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const addFromUrl = (url, zone) => {
    const clean = url.trim();
    if (!clean) return;

    const image = new Image();
    image.onload = () => {
      if (zone === "pocket") {
        setPocketImage(clean);
        setPocketName("Image link added");
      } else {
        setChestImage(clean);
        setChestName("Image link added");
      }
    };
    image.onerror = () => {
      window.alert("Image load nahi hui. Direct .jpg/.png/.webp image URL try karo.");
    };
    image.src = clean;
  };

  const composePreview = async () => {
    const W = 1000;
    const H = Math.round(W / 0.92);
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const loadImg = (src) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    const drawCover = (ctx, img, x, y, w, h) => {
      const imgRatio = img.width / img.height;
      const boxRatio = w / h;
      let sx, sy, sw, sh;

      if (imgRatio > boxRatio) {
        sh = img.height;
        sw = sh * boxRatio;
        sx = (img.width - sw) / 2;
        sy = 0;
      } else {
        sw = img.width;
        sh = sw / boxRatio;
        sx = 0;
        sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    };

    const drawContain = (ctx, img, x, y, w, h) => {
      const imgRatio = img.width / img.height;
      const boxRatio = w / h;
      let dw, dh, dx, dy;

      if (imgRatio > boxRatio) {
        dw = w;
        dh = w / imgRatio;
        dx = x;
        dy = y + (h - dh) / 2;
      } else {
        dh = h;
        dw = h * imgRatio;
        dx = x + (w - dw) / 2;
        dy = y;
      }
      ctx.drawImage(img, dx, dy, dw, dh);
    };

    const teeImg = await loadImg(customTee.src);
    drawCover(ctx, teeImg, 0, 0, W, H);

    const designs = [
      ["pocket", pocketImage, pocketPos, pocketScale, 18, 20],
      ["chest", chestImage, chestPos, chestScale, 40, 36],
    ];

    for (const [, src, pos, scale, baseWidth, baseHeight] of designs) {
      if (!src) continue;
      const artImg = await loadImg(src);
      const zw = (baseWidth * scale / 100 / 100) * W;
      const zh = (baseHeight * scale / 100 / 100) * H;
      const zx = (pos.x / 100) * W - zw / 2;
      const zy = (pos.y / 100) * H - zh / 2;
      drawContain(ctx, artImg, zx, zy, zw, zh);
    }

    return canvas.toDataURL("image/png");
  };

  const addCustomTee = async () => {
    if (!hasDesign || adding) return;

    setAdding(true);
    let previewImage = chestImage || pocketImage || customTee.src;

    try {
      const composedDataUrl = await composePreview();
      previewImage = await uploadToImgbb(composedDataUrl);
    } catch (err) {
      console.error("Preview compose/upload failed:", err);
      // Fallback: previewImage stays as whatever it was set to above
    }

    const item = {
      id: `custom-${Date.now()}`,
      name: "Custom Tee",
      price,
      size: customSize,
      qty: customQty,
      custom: true,
      pocketImage,
      chestImage,
      teeSource: customTee.src,
      previewImage, // ab ye ya to hosted imgbb URL hoga, ya fallback base64/local image
    };

    addItem(item);
    openDrawer();
    setAdding(false);
  };

  const zoneStyle = (zone) => {
    const isPocket = zone === "pocket";
    const pos = isPocket ? pocketPos : chestPos;
    const scale = isPocket ? pocketScale : chestScale;
    const baseWidth = isPocket ? 18 : 40;
    const baseHeight = isPocket ? 20 : 36;

    return {
      left: `${pos.x}%`,
      top: `${pos.y}%`,
      width: `${baseWidth * scale / 100}%`,
      height: `${baseHeight * scale / 100}%`,
      transform: "translate(-50%, -50%)",
    };
  };

  const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY;

  async function uploadToImgbb(dataUrl) {
    if (!IMGBB_API_KEY) {
      console.warn("VITE_IMGBB_API_KEY missing — falling back to base64 image.");
      return dataUrl;
    }

    // imgbb expects raw base64 without the "data:image/png;base64," prefix
    const base64 = dataUrl.split(",")[1];

    const formData = new FormData();
    formData.append("image", base64);

    const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("imgbb upload failed");
    }

    const json = await response.json();

    if (!json?.data?.url) {
      throw new Error("imgbb response missing url");
    }

    return json.data.url; // hosted image link
  }

  return (
    <div className="pressed-page">
      <section className="pressed-section" id="studio">
        <div className="section-head">
          <h2 className="display">Design Studio</h2>
          <div className="section-tag">
            Upload a logo or graphic and preview it live on a plain tee with pocket and chest print zones.
          </div>
        </div>

        <div className="studio-grid">
          <div className="preview-panel">
            <div className="preview-header">
              <div>
                <div className="field-label">Preview</div>
                <h3>Live mockup</h3>
              </div>
              <div className="hint">Drag each print zone to reposition it on the tee.</div>
            </div>

            <div className="preview-frame">
              <div className="tee-frame" ref={teeFrameRef}>
                <img src={customTee.src} alt="Plain tee" className="tee-base" />

                <div
                  className={`print-zone ${pocketImage ? "active" : ""}`}
                  style={zoneStyle("pocket")}
                  onPointerDown={(e) => pocketImage && startDrag(e, "pocket")}
                >
                  {pocketImage ? <img src={pocketImage} alt="Pocket print" /> : "POCKET LOGO"}
                </div>

                <div
                  className={`print-zone ${chestImage ? "active" : ""}`}
                  style={zoneStyle("chest")}
                  onPointerDown={(e) => chestImage && startDrag(e, "chest")}
                >
                  {chestImage ? <img src={chestImage} alt="Chest print" /> : "CHEST PRINT"}
                </div>
              </div>
            </div>

            <div className="action-footer">
              <div className="price-tag">₹{studioPrice}</div>
              <button className="add-btn" disabled={!hasDesign || adding} onClick={addCustomTee}>
                {adding ? "ADDING..." : "ADD CUSTOM TEE"}
              </button>
            </div>
          </div>

          <div className="side-panel">
            <div className="studio-card">
              <h4>Choose blank tee</h4>
              <div className="color-row">
                {TEE_OPTIONS.map((option) => (
                  <button
                    key={option.name}
                    className={`color-btn ${customTee.name === option.name ? "active" : ""}`}
                    title={option.name}
                    onClick={() => setCustomTee(option)}
                  >
                    <span className="color-dot" style={{ background: option.hex }} />
                  </button>
                ))}
              </div>
            </div>

            <ArtworkUploader
              title="Pocket design"
              description="Small logo or mark."
              imageName={pocketName}
              onFile={(file) => readFile(file, "pocket")}
              onUrl={(url) => addFromUrl(url, "pocket")}
              onRemove={() => {
                setPocketImage(null);
                setPocketName("");
              }}
            />

            <ArtworkUploader
              title="Chest design"
              description="Main print or large graphic."
              imageName={chestName}
              onFile={(file) => readFile(file, "chest")}
              onUrl={(url) => addFromUrl(url, "chest")}
              onRemove={() => {
                setChestImage(null);
                setChestName("");
              }}
            />

            <div className="studio-card">
              <h4>Adjust print</h4>

              <Slider
                label="Pocket size"
                value={pocketScale}
                onChange={setPocketScale}
              />

              <Slider
                label="Chest size"
                value={chestScale}
                onChange={setChestScale}
              />
            </div>

            <div className="studio-card">
              <h4>Order details</h4>

              <span className="field-label">Size</span>
              <div className="size-row order-size-row">
                {SIZES.map((size) => (
                  <button
                    key={size}
                    className={`size-btn ${customSize === size ? "active" : ""}`}
                    onClick={() => setCustomSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>

              <span className="field-label">Quantity</span>
              <div className="qty-inline">
                <button
                  className="qty-btn"
                  onClick={() => setCustomQty((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span className="qty-val">{customQty}</span>
                <button
                  className="qty-btn"
                  onClick={() => setCustomQty((q) => q + 1)}
                >
                  +
                </button>
              </div>

              <p className="hint order-hint">
                Your order will be confirmed over WhatsApp once you place it.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="pressed-section" id="shop">
        <div className="section-head">
          <h2 className="display">This Drop</h2>
          <div className="section-tag">
            Browse the latest press-run tees and tap any style for a closer look.
          </div>
        </div>

        <div className="rail">
          {PRODUCTS.map((product) => (
            <a className="product-card" href="/#shop" key={product.name}>
              <div className="card-tag mono">{product.tag}</div>
              <div className="shirt-wrap">
                <img src={product.image} alt={product.name} />
              </div>
              <h3>{product.name}</h3>
              <div className="card-meta">
                <span>PRINTED TO ORDER</span>
                <span className="card-price">₹{product.price}</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <footer>
        <div>© PRESSED — PRINTED IN SURAT, INDIA</div>
        <div>ORDERS CONFIRMED VIA WHATSAPP</div>
      </footer>

    </div>
  );
}

function ArtworkUploader({
  title,
  description,
  imageName,
  onFile,
  onUrl,
  onRemove,
}) {
  const inputRef = useRef(null);
  const [url, setUrl] = useState("");
  const [drag, setDrag] = useState(false);

  return (
    <div className="studio-card">
      <h4>{title}</h4>

      <div
        className={`upload-zone ${drag ? "drag" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          onFile(e.dataTransfer.files?.[0]);
        }}
      >
        <div className="upload-icon">↑</div>
        <div className="upload-main">{title}</div>
        <div className="upload-sub">{description}</div>
        <div className="upload-filename">{imageName ? `✓ ${imageName}` : ""}</div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => onFile(e.target.files?.[0])}
      />

      <div className="url-row">
        <input
          className="url-input"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onUrl(url);
            }
          }}
          placeholder="Or paste image link (https://...)"
        />
        <button
          type="button"
          className="url-btn"
          onClick={() => onUrl(url)}
        >
          ADD
        </button>
      </div>

      {imageName && (
        <button type="button" className="remove-design-btn visible" onClick={onRemove}>
          ✕ REMOVE {title.toUpperCase()}
        </button>
      )}
    </div>
  );
}

function Slider({ label, value, onChange }) {
  return (
    <div className="slider-row">
      <span className="field-label slider-title">{label}</span>
      <div className="slider-labels">
        <input
          type="range"
          min="50"
          max="180"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <div className="slider-val">{value}%</div>
      </div>
    </div>
  );
}
