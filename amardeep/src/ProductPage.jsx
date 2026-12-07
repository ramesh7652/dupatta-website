import React, { useState, useEffect, useCallback } from "react";
import "./ProductPage.css";
import api from "./api.js";
import {
  IconTruck,
  IconQuality,
  IconCash,
  IconFactory,
  IconStar,
  IconStarFilled,
  IconZoom,
  IconWhatsApp,
  IconCheck,
  IconCard,
  IconPackage,
  IconBag,
  IconPhone,
  IconBoutique,
  IconClose,
} from "./Icons.jsx";

export default function ProductPage({
  product: initialProduct,
  productId,
  products = [],
  shopInfo,
  onBack,
  onSelectProduct,
  onAddToCart,
  currentUser,
  inr,
  onOpenBag,
  bagCount = 0,
  bagTotal = 0,
  onOpenAuth,
  onOpenAdmin,
}) {
  const targetId = productId || initialProduct?._id || initialProduct?.id;
  const [product, setProduct] = useState(initialProduct || null);
  const [loading, setLoading] = useState(!initialProduct && Boolean(targetId));
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [addedNotice, setAddedNotice] = useState(false);
  const [activeTab, setActiveTab] = useState("description"); // "description" | "specs" | "shipping"

  // Interactive Zoom & Lightbox States
  const [isHoverZooming, setIsHoverZooming] = useState(false);
  const [zoomCoords, setZoomCoords] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(1.5);
  const [lightboxPan, setLightboxPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const fetchProduct = useCallback(async () => {
    if (!targetId) return;
    setLoading((prev) => prev || !initialProduct);
    setError("");
    try {
      const fresh = await api.getProductById(targetId);
      setProduct(fresh);
    } catch (err) {
      if (!initialProduct) {
        setError(err.message || "Failed to load product details.");
      }
    } finally {
      setLoading(false);
    }
  }, [targetId, initialProduct]);

  useEffect(() => {
    if (initialProduct) {
      setProduct(initialProduct);
      setLoading(false);
      setError("");
    }
    fetchProduct();
  }, [targetId, initialProduct, fetchProduct]);

  // Extract product variants or synthesize fallback
  const variants = React.useMemo(() => {
    if (!product) return [];
    if (Array.isArray(product?.variants) && product.variants.length > 0) {
      return product.variants;
    }
    return [
      {
        id: `${product?.code || product?.id || "ADH"}-v1`,
        color: product?.color || "Standard",
        price: Number(product?.price) || 0,
        stock: product?.stock !== undefined ? Number(product.stock) : (product?.inStock !== false ? 25 : 0),
        image: product?.image || "/images/1.jpeg",
      },
    ];
  }, [product]);

  const [selectedVariantId, setSelectedVariantId] = useState(variants[0]?.id);

  // Sync selected variant on product change
  useEffect(() => {
    if (variants.length > 0) {
      setSelectedVariantId(variants[0].id);
    }
  }, [product?.id, variants]);

  // Scroll to top when product changes & reset zoom
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setQty(1);
    setSelectedImageIndex(0);
    setAddedNotice(false);
    setIsHoverZooming(false);
    setLightboxOpen(false);
    setLightboxZoom(1.5);
    setLightboxPan({ x: 0, y: 0 });
  }, [product?.id, targetId]);

  // Keyboard navigation for Lightbox (Esc to close, +/- to zoom)
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "+" || e.key === "=") setLightboxZoom((z) => Math.min(3.5, Number((z + 0.5).toFixed(1))));
      if (e.key === "-") setLightboxZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))));
      if (e.key === "0") {
        setLightboxZoom(1);
        setLightboxPan({ x: 0, y: 0 });
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxOpen]);

  const handleImageMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomCoords({ x, y });
  };

  if (loading && !product) {
    return (
      <div className="product-page-empty" style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", textAlign: "center" }}>
        <h2>Loading Dupatta Details...</h2>
        <p>Please wait while we fetch product information.</p>
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="product-page-empty" style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", textAlign: "center" }}>
        <h2>Unable to Load Product</h2>
        <p style={{ color: "#991B1B", marginBottom: "16px" }}>{error}</p>
        <div style={{ display: "flex", gap: "10px" }}>
          <button type="button" className="back-btn" onClick={fetchProduct}>
            Retry
          </button>
          <button type="button" className="back-btn" onClick={onBack}>
            Back to Catalog
          </button>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-page-empty" style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", textAlign: "center" }}>
        <h2>Product Not Found</h2>
        <p>The requested dupatta is not available or has been moved.</p>
        <button type="button" className="back-btn" onClick={onBack}>
          Back to Catalog
        </button>
      </div>
    );
  }

  // Find next and previous products for easy navigation
  const currentIndex = products.findIndex((p) => p.id === product.id);
  const prevProduct = currentIndex > 0 ? products[currentIndex - 1] : null;
  const nextProduct = currentIndex >= 0 && currentIndex < products.length - 1 ? products[currentIndex + 1] : null;

  // Related products from the same category or overall catalog
  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.cat === product.cat || p.fabric === product.fabric))
    .slice(0, 4);

  // If not enough related in same category, fill from remaining
  const finalRelated =
    relatedProducts.length >= 3
      ? relatedProducts
      : [
          ...relatedProducts,
          ...products.filter((p) => p.id !== product.id && !relatedProducts.some((r) => r.id === p.id)),
        ].slice(0, 4);

  const currentVariant = variants.find((v) => v.id === selectedVariantId) || variants[0];
  const activePrice = Number(currentVariant?.price) || Number(product?.price) || 0;
  const activeImage = currentVariant?.image || product?.image || "/images/1.jpeg";
  const isCurrentInStock = currentVariant?.stock !== undefined ? Number(currentVariant.stock) > 0 : (product?.inStock !== false);

  const discountPercent = product?.mrp > activePrice ? Math.round((1 - activePrice / product.mrp) * 100) : 0;

  // WhatsApp order text including chosen color
  const getWhatsAppOrderLink = () => {
    const customerInfo = currentUser ? ` My name is ${currentUser.name}.` : "";
    const colorText = currentVariant?.color || product?.color || "Standard";
    const text = `Hello ${shopInfo?.name || "Amardeep Dupatta House"}, I would like to order:\n\n• Product: [${product.code}] ${product.name}\n• Color: ${colorText}\n• Fabric: ${product.fabric}\n• Cut / Length: ${product.cut}\n• Quantity: ${qty} pcs\n• Price: ${inr(activePrice)} each (Total: ${inr(activePrice * qty)})\n${customerInfo}\n\nPlease confirm availability and wholesale dispatch.`;
    return `https://wa.me/${shopInfo?.whatsapp || "918696386967"}?text=${encodeURIComponent(text)}`;
  };

  const handleAdd = () => {
    onAddToCart(product.id, qty, currentVariant);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2500);
  };

  return (
    <div className="product-page-wrapper">

      {/* Top Announcement Bar */}
      <div className="pp-announcement-bar">
        <div className="pp-announcement-text">
          <span>Surat Wholesale Showroom · Free shipping across India on wholesale orders · Cash on Delivery available</span>
        </div>
      </div>

      {/* Product Page Header */}
      <header className="pp-header">
        <div className="pp-header-container">
          <button type="button" className="pp-back-catalog-btn" onClick={onBack}>
            <span className="back-arrow">←</span>
            <span>Back to Catalog</span>
          </button>

          <div
            className="pp-header-brand"
            onClick={onBack}
            title="Return to Storefront"
            role="button"
            tabIndex={0}
          >
            <img
              src="/logo.jpg"
              alt={shopInfo?.name || "Amardeep Dupatta House"}
              className="pp-brand-logo"
            />
          </div>

          <div className="pp-header-right">
            {currentUser ? (
              <span className="pp-user-tag">{currentUser.name}</span>
            ) : onOpenAuth ? (
              <button type="button" className="pp-login-btn" onClick={onOpenAuth}>
                Sign In
              </button>
            ) : null}
            {onOpenBag && (
              <button
                type="button"
                className="pp-bag-trigger-btn"
                onClick={onOpenBag}
                aria-label="View shopping bag"
                title="Shopping Bag"
              >
                <IconBag size={18} />
                {bagCount > 0 && <span className="bag-badge">{bagCount}</span>}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Breadcrumbs & Pager Navigation */}
      <nav className="pp-breadcrumb-bar" aria-label="Breadcrumb">
        <div className="pp-container pp-breadcrumb-inner">
          <div className="pp-breadcrumbs">
            <span className="crumb-link" onClick={onBack}>
              Home
            </span>
            <span className="crumb-sep">/</span>
            <span className="crumb-link" onClick={onBack}>
              Dupattas
            </span>
            <span className="crumb-sep">/</span>
            <span className="crumb-link" onClick={onBack}>
              {product.cat}
            </span>
            <span className="crumb-sep">/</span>
            <span className="crumb-active">{product.name}</span>
          </div>

          <div className="pp-pager">
            {prevProduct && (
              <button
                type="button"
                className="pager-btn"
                onClick={() => onSelectProduct(prevProduct)}
                title={`Previous: ${prevProduct.name}`}
              >
                ‹ Prev
              </button>
            )}
            <span className="pager-counter">
              {currentIndex + 1} of {products.length}
            </span>
            {nextProduct && (
              <button
                type="button"
                className="pager-btn"
                onClick={() => onSelectProduct(nextProduct)}
                title={`Next: ${nextProduct.name}`}
              >
                Next ›
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Main Product Showcase Section */}
      <main className="pp-container pp-main-content">
        <div className="pp-layout-grid">
          {/* Left Column: Product Gallery */}
          <div className="pp-gallery-column">
            <div
              className={`pp-main-image-card ${isHoverZooming ? "is-zooming" : ""}`}
              onMouseEnter={() => setIsHoverZooming(true)}
              onMouseLeave={() => setIsHoverZooming(false)}
              onMouseMove={handleImageMouseMove}
              onClick={() => {
                setLightboxOpen(true);
                setLightboxZoom(1.5);
                setLightboxPan({ x: 0, y: 0 });
              }}
              title="Click to view Fullscreen Zoom"
              role="button"
              tabIndex={0}
            >
              <span className="pp-code-tag">{product.code}</span>
              <span className="pp-discount-badge">{discountPercent}% OFF</span>

              {/* Floating Zoom Indicator Pill */}
              <div className="pp-zoom-pill">
                <IconZoom size={13} />
                <span>Fullscreen Zoom</span>
              </div>

              <img
                src={activeImage}
                alt={product.name}
                className="pp-featured-image"
                style={{
                  transform: isHoverZooming ? "scale(2.4)" : "scale(1)",
                  transformOrigin: `${zoomCoords.x}% ${zoomCoords.y}%`,
                  transition: isHoverZooming ? "none" : "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
                  cursor: "zoom-in",
                }}
              />
            </div>

            {/* Thumbnail views preview */}
            <div className="pp-thumbnails-strip">
              <div
                className={`pp-thumb-box ${selectedImageIndex === 0 ? "active" : ""}`}
                onClick={() => setSelectedImageIndex(0)}
              >
                <img src={activeImage} alt="Full drape view" />
                <span>Full Drape</span>
              </div>
              <div
                className={`pp-thumb-box ${selectedImageIndex === 1 ? "active" : ""}`}
                onClick={() => setSelectedImageIndex(1)}
              >
                <img src={activeImage} alt="Border detailing" />
                <span>Border Work</span>
              </div>
              <div
                className={`pp-thumb-box ${selectedImageIndex === 2 ? "active" : ""}`}
                onClick={() => setSelectedImageIndex(2)}
              >
                <img src={activeImage} alt="Fabric texture" />
                <span>Fabric Detail</span>
              </div>
            </div>

            {/* Trust Assurances */}
            <div className="pp-trust-grid">
              <div className="trust-card">
                <span className="trust-icon"><IconTruck size={20} color="#C5A059" /></span>
                <div>
                  <b>Pan-India Shipping</b>
                  <small>Wholesale speed courier & transport</small>
                </div>
              </div>
              <div className="trust-card">
                <span className="trust-icon"><IconQuality size={20} color="#C5A059" /></span>
                <div>
                  <b>Surat Mill Quality</b>
                  <small>Tested zari, sequence & lace hem</small>
                </div>
              </div>
              <div className="trust-card">
                <span className="trust-icon"><IconCash size={20} color="#C5A059" /></span>
                <div>
                  <b>COD & Clear Pricing</b>
                  <small>Cash on Delivery available</small>
                </div>
              </div>
              <div className="trust-card">
                <span className="trust-icon"><IconFactory size={20} color="#C5A059" /></span>
                <div>
                  <b>Wholesale Direct</b>
                  <small>Kashi Market Surat showroom stock</small>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Product Details & Purchase Form */}
          <div className="pp-info-column">
            <div className="pp-brand-badge-label">
              <span>AMARDEEP DUPATTA HOUSE · SURAT</span>
              {isCurrentInStock ? (
                <span className="stock-pill in-stock">In Stock · Ready to Dispatch</span>
              ) : (
                <span className="stock-pill out-of-stock">Temporarily Out of Stock</span>
              )}
            </div>

            <h1 className="pp-product-title">{product.name}</h1>

            <div className="pp-rating-row">
              <div className="pp-stars" style={{ display: "inline-flex", gap: "2px", verticalAlign: "middle" }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <IconStarFilled key={s} size={14} color="#C5A059" />
                ))}
              </div>
              <span className="pp-rating-score">4.9 / 5.0</span>
              <span className="pp-review-count">· 48 Verified Boutique & Retail Buyer Reviews</span>
            </div>

            {/* Price Box */}
            <div className="pp-price-box">
              <div className="pp-price-row">
                <span className="pp-current-price">{inr(activePrice)}</span>
                <s className="pp-mrp-price">{inr(product.mrp)}</s>
                <span className="pp-savings-tag">Save {inr(product.mrp - activePrice)} ({discountPercent}% off)</span>
              </div>
              <p className="pp-price-subtext">
                Wholesale rate per piece · All taxes included · Extra 5% off on carton lots (50+ pcs)
              </p>
            </div>

            {/* Color Shade Swatches */}
            <div className="pp-variants-swatches-box">
              <div className="pp-swatch-header">
                <span className="pp-swatch-title">Select Color Shade:</span>
                <strong className="pp-swatch-selected-name">{currentVariant?.color || product.color}</strong>
                {currentVariant?.stock !== undefined && (
                  <span className={`pp-swatch-stock-badge ${isCurrentInStock ? "in-stock" : "out-of-stock"}`}>
                    {isCurrentInStock ? `${currentVariant.stock} pcs in stock` : "Sold Out"}
                  </span>
                )}
              </div>

              <div className="pp-swatches-row" role="radiogroup" aria-label="Available Colors">
                {variants.map((v) => {
                  const isSelected = v.id === currentVariant?.id;
                  const isOutOfStock = v.stock !== undefined && Number(v.stock) <= 0;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`pp-color-swatch-card ${isSelected ? "selected" : ""} ${isOutOfStock ? "out-of-stock" : ""}`}
                      onClick={() => setSelectedVariantId(v.id)}
                      title={`${v.color} - ₹${v.price}${isOutOfStock ? " (Out of stock)" : ""}`}
                    >
                      <div className="pp-swatch-img-box">
                        <img
                          src={v.image || product.image}
                          alt={v.color}
                          onError={(e) => { e.target.src = "/logo.jpg"; }}
                        />
                        {isSelected && <span className="pp-swatch-check-badge">✓</span>}
                      </div>
                      <div className="pp-swatch-meta">
                        <span className="pp-swatch-name-text">{v.color}</span>
                        <span className="pp-swatch-price-text">₹{v.price}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Information Tabs */}
            <div className="pp-tabs-wrapper">
              <div className="pp-tabs-nav" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "description"}
                  className={`pp-tab-btn ${activeTab === "description" ? "active" : ""}`}
                  onClick={() => setActiveTab("description")}
                >
                  Description & Craft
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "specs"}
                  className={`pp-tab-btn ${activeTab === "specs" ? "active" : ""}`}
                  onClick={() => setActiveTab("specs")}
                >
                  Specifications
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "shipping"}
                  className={`pp-tab-btn ${activeTab === "shipping" ? "active" : ""}`}
                  onClick={() => setActiveTab("shipping")}
                >
                  Shipping & Delivery
                </button>
              </div>

              <div className="pp-tab-content">
                {activeTab === "description" && (
                  <div className="pp-tab-pane">
                    <p className="tab-p">{product.description}</p>
                    <div className="tab-craft-highlights">
                      <h4>Craftsmanship Highlights</h4>
                      <ul>
                        <li><b>Artisan Weaving:</b> Woven on authentic Surat mill looms with soft {product.fabric} foundation.</li>
                        <li><b>Border & Hem Detailing:</b> Finished with refined zari lace, delicate sequence highlights, or handcrafted jhallar tassels.</li>
                        <li><b>Drape & Silhouette:</b> Lightweight, breathable drape that pairs gracefully with suits, lehengas, kurtis, and gowns.</li>
                        <li><b>Color Longevity:</b> Premium colorfast dye resisting fading with gentle care.</li>
                      </ul>
                    </div>
                  </div>
                )}

                {activeTab === "specs" && (
                  <div className="pp-tab-pane">
                    <div className="pp-specs-grid">
                      <div className="pp-spec-item">
                        <span className="spec-label">Item Code (SKU)</span>
                        <b className="spec-val">{product.code}</b>
                      </div>
                      {(currentVariant?.color || product.color) && (
                        <div className="pp-spec-item">
                          <span className="spec-label">Selected Color</span>
                          <b className="spec-val">{currentVariant?.color || product.color}</b>
                        </div>
                      )}
                      <div className="pp-spec-item">
                        <span className="spec-label">Fabric Foundation</span>
                        <b className="spec-val">{product.fabric}</b>
                      </div>
                      <div className="pp-spec-item">
                        <span className="spec-label">Cut & Length</span>
                        <b className="spec-val">{product.cut} Full Standard</b>
                      </div>
                      <div className="pp-spec-item">
                        <span className="spec-label">Collection Category</span>
                        <b className="spec-val">{product.cat}</b>
                      </div>
                      <div className="pp-spec-item">
                        <span className="spec-label">Craft & Border</span>
                        <b className="spec-val">Sequence, Zari & Border Lace</b>
                      </div>
                      <div className="pp-spec-item">
                        <span className="spec-label">Recommended Occasion</span>
                        <b className="spec-val">Festive, Bridal, Boutique Wear</b>
                      </div>
                      <div className="pp-spec-item">
                        <span className="spec-label">Wash Care</span>
                        <b className="spec-val">Gentle Dry Clean / Hand Wash</b>
                      </div>
                      <div className="pp-spec-item">
                        <span className="spec-label">Place of Origin</span>
                        <b className="spec-val">Surat, Gujarat (India)</b>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "shipping" && (
                  <div className="pp-tab-pane">
                    <div className="tab-shipping-info">
                      <div className="shipping-sub-block">
                        <h4 style={{ margin: "0 0 10px", color: "#1C1917", fontSize: "13px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
                          <IconTruck size={16} color="#C5A059" />
                          <span>Shipping Methods & Logistics</span>
                        </h4>
                        <p>• <b>Pan-India Delivery:</b> Available on all prepaid and wholesale orders across India.</p>
                        <p>• <b>Cash on Delivery (COD):</b> Available for domestic deliveries across India.</p>
                        <p>• <b>Surat Showroom Dispatch:</b> Directly shipped within 24–48 hours from Kashi Market, Surat with live tracking.</p>
                        <p>• <b>International Shipping:</b> We ship worldwide via speed courier (contact on WhatsApp for quotes).</p>
                      </div>

                      <div className="shipping-sub-block" style={{ marginTop: "16px", paddingTop: "14px", borderTop: "1px solid #E8E2D9" }}>
                        <h4 style={{ margin: "0 0 10px", color: "#1C1917", fontSize: "13px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
                          <IconCard size={16} color="#C5A059" />
                          <span>Accepted Payment Methods</span>
                        </h4>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                          <span className="pay-pill"><IconCash size={13} color="#7A1C2E" /> Cash on Delivery</span>
                          <span className="pay-pill"><IconCheck size={13} color="#7A1C2E" /> UPI (GPay / PhonePe / Paytm)</span>
                          <span className="pay-pill"><IconCard size={13} color="#7A1C2E" /> Visa / MasterCard / RuPay</span>
                          <span className="pay-pill"><IconQuality size={13} color="#7A1C2E" /> Net Banking & NEFT</span>
                          <span className="pay-pill"><IconWhatsApp size={13} color="#128C7E" /> WhatsApp Pay</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Quantity Selector & Action Buttons */}
            <div className="pp-actions-panel">
              <div className="pp-qty-row">
                <label className="pp-qty-label">Select Quantity:</label>
                <div className="pp-qty-control">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="pp-qty-display">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <span className="pp-subtotal-text">
                  Subtotal: <b>{inr(activePrice * qty)}</b>
                </span>
              </div>

              {addedNotice && (
                <div className="pp-added-alert" role="status">
                  Added {qty} pcs to your shopping bag
                </div>
              )}

              <div className="pp-buttons-group">
                {isCurrentInStock ? (
                  <button type="button" className="pp-btn-add-bag" onClick={handleAdd}>
                    <IconBag size={17} color="#fff" />
                    <span>Add {qty} pcs to Bag ({inr(activePrice * qty)})</span>
                  </button>
                ) : (
                  <button type="button" className="pp-btn-add-bag out-of-stock" disabled>
                    <span>Temporarily Out of Stock</span>
                  </button>
                )}

                <a
                  href={getWhatsAppOrderLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="pp-btn-whatsapp"
                >
                  <IconWhatsApp size={18} color="#fff" />
                  <span>{isCurrentInStock ? "Inquire on WhatsApp" : "Inquire Restock on WhatsApp"}</span>
                </a>
              </div>

              <div className="pp-call-direct-row">
                <span>Direct showroom inquiry:</span>
                <a
                  href={`tel:${shopInfo?.phone || "+919998350609"}`}
                  className="pp-call-link"
                  style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
                >
                  <IconPhone size={13} color="#C5A059" />
                  <span>{shopInfo?.phoneDisplay || "+91 99983 50609 (Prakash Bhai)"}</span>
                </a>
              </div>
            </div>

            {/* Wholesale Trade Box */}
            <div className="pp-wholesale-box">
              <div className="wholesale-badge" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <IconBoutique size={14} color="#C5A059" /> WHOLESALE & BOUTIQUE ORDERS
              </div>
              <h4>Direct Mill Supply for Boutiques & Resellers</h4>
              <p>
                Visiting Surat? Visit our wholesale showroom at <b>Kashi Market (L-512/513, Ring Road, Surat)</b>.
                We supply bulk rolls, matching sets, and catalogue boxes at direct mill rates.
              </p>
            </div>
          </div>
        </div>

        {/* Customer Testimonials Section */}
        <section className="pp-reviews-section">
          <div className="section-header-centered">
            <span className="sub-title">BUYER EXPERIENCES</span>
            <h2>What Boutiques Say About This Drape</h2>
          </div>
          <div className="pp-reviews-grid">
            <div className="pp-review-card">
              <div className="review-stars" style={{ display: "inline-flex", gap: "2px" }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <IconStarFilled key={i} size={14} color="#C5A059" />
                ))}
              </div>
              <p className="review-quote">
                "The sequence and border finishing on this dupatta exceeded my expectations. The fabric has an elegant fall and the color is exactly as pictured."
              </p>
              <div className="reviewer-info">
                <b>Pooja Sharma</b>
                <small>Boutique Owner · Jaipur</small>
              </div>
            </div>
            <div className="pp-review-card">
              <div className="review-stars" style={{ display: "inline-flex", gap: "2px" }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <IconStarFilled key={i} size={14} color="#C5A059" />
                ))}
              </div>
              <p className="review-quote">
                "We ordered 35 pieces of this design for our festive collection. All pieces arrived in Surat speed post safely packed. Very high quality craftsmanship."
              </p>
              <div className="reviewer-info">
                <b>Meena Ben Patel</b>
                <small>Ethnic Wear Retailer · Ahmedabad</small>
              </div>
            </div>
            <div className="pp-review-card">
              <div className="review-stars" style={{ display: "inline-flex", gap: "2px" }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <IconStarFilled key={i} size={14} color="#C5A059" />
                ))}
              </div>
              <p className="review-quote">
                "Prakash Bhai gave us excellent guidance. The cut is full 2.25m and the lace doesn't fray. Will definitely reorder this SKU."
              </p>
              <div className="reviewer-info">
                <b>Sunita Verma</b>
                <small>Online Reseller · Delhi NCR</small>
              </div>
            </div>
          </div>
        </section>

        {/* Related Products Section */}
        {finalRelated.length > 0 && (
          <section className="pp-related-section">
            <div className="pp-related-header">
              <div>
                <span className="sub-title">COORDINATED WEAVES</span>
                <h2>Complementary Dupattas</h2>
              </div>
              <button type="button" className="view-all-link" onClick={onBack}>
                Explore Full Catalog →
              </button>
            </div>

            <div className="pp-related-grid">
              {finalRelated.map((item) => (
                <div
                  key={item.id}
                  className="pp-related-card"
                  onClick={() => onSelectProduct(item)}
                  title={`View details for ${item.name}`}
                  role="button"
                  tabIndex={0}
                >
                  <div className="related-img-wrap">
                    <span className="related-code">{item.code}</span>
                    <img src={item.image} alt={item.name} loading="lazy" />
                  </div>
                  <div className="related-body">
                    <span className="related-cat">{item.cat}</span>
                    <h4 className="related-title">{item.name}</h4>
                    <div className="related-price-row">
                      <b>{inr(item.price)}</b>
                      <s>{inr(item.mrp)}</s>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="pp-footer">
        <div className="pp-container pp-footer-inner">
          <div className="pp-footer-brand">
            <h3>AMARDEEP DUPATTA HOUSE</h3>
            <p>Kashi Market, L-512/513, Ring Road, Surat, Gujarat 395002</p>
            <p>Specialists in Najmin, Chinon, Organza and Pure Cotton Artisan Dupattas.</p>
          </div>
          <div className="pp-footer-actions">
            <button type="button" className="pp-btn-back-home" onClick={onBack}>
              ← Return to Storefront
            </button>
            <a
              href={`https://wa.me/${shopInfo?.whatsapp || "918696386967"}`}
              target="_blank"
              rel="noreferrer"
              className="pp-footer-wa-link"
            >
              <IconWhatsApp size={16} color="#fff" style={{ marginRight: 6 }} />
              <span>Inquire with Showroom</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Fullscreen Zoom Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="pp-lightbox-backdrop"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="pp-lightbox-content" onClick={(e) => e.stopPropagation()}>
            {/* Lightbox Top Control Bar */}
            <div className="pp-lightbox-header">
              <div className="pp-lightbox-title-wrap">
                <span className="pp-lightbox-badge">{product.code}</span>
                <h3 className="pp-lightbox-title">{product.name}</h3>
                <span className="pp-lightbox-subtitle">· {product.fabric} ({product.cut})</span>
              </div>

              <div className="pp-lightbox-controls">
                <button
                  type="button"
                  className="pp-lightbox-tool-btn"
                  onClick={() => setLightboxZoom((z) => Math.min(3.5, Number((z + 0.5).toFixed(1))))}
                  title="Zoom in (+)"
                  aria-label="Zoom in"
                >
                  <IconZoom size={14} />
                  <span>Zoom In</span>
                </button>

                <span className="pp-zoom-level-badge">{Math.round(lightboxZoom * 100)}%</span>

                <button
                  type="button"
                  className="pp-lightbox-tool-btn"
                  onClick={() => setLightboxZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                  title="Zoom out (-)"
                  aria-label="Zoom out"
                >
                  <span>Zoom Out</span>
                </button>

                <button
                  type="button"
                  className="pp-lightbox-tool-btn reset"
                  onClick={() => {
                    setLightboxZoom(1);
                    setLightboxPan({ x: 0, y: 0 });
                  }}
                  title="Reset zoom (0)"
                  aria-label="Reset zoom"
                >
                  <span>Reset (100%)</span>
                </button>

                <button
                  type="button"
                  className="pp-lightbox-close-btn"
                  onClick={() => setLightboxOpen(false)}
                  title="Close (Esc)"
                  aria-label="Close fullscreen view"
                >
                  <IconClose size={15} />
                  <span>Close</span>
                </button>
              </div>
            </div>

            {/* Lightbox Body with Panable Image */}
            <div
              className="pp-lightbox-stage"
              onMouseDown={(e) => {
                if (lightboxZoom > 1) {
                  setIsDragging(true);
                  setDragStart({ x: e.clientX - lightboxPan.x, y: e.clientY - lightboxPan.y });
                }
              }}
              onMouseMove={(e) => {
                if (isDragging && lightboxZoom > 1) {
                  setLightboxPan({
                    x: e.clientX - dragStart.x,
                    y: e.clientY - dragStart.y,
                  });
                }
              }}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
              style={{
                cursor: lightboxZoom > 1 ? (isDragging ? "grabbing" : "grab") : "zoom-in",
              }}
              onClick={() => {
                if (!isDragging) {
                  setLightboxZoom((z) => (z >= 2.5 ? 1 : Number((z + 0.75).toFixed(1))));
                }
              }}
            >
              <img
                src={activeImage}
                alt={product.name}
                className="pp-lightbox-img"
                style={{
                  transform: `translate(${lightboxPan.x}px, ${lightboxPan.y}px) scale(${lightboxZoom})`,
                  transition: isDragging ? "none" : "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                draggable={false}
              />

              {/* Navigation arrows for Next/Prev product inside lightbox */}
              {prevProduct && (
                <button
                  type="button"
                  className="pp-lightbox-arrow prev"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectProduct(prevProduct);
                  }}
                  title={`Previous: ${prevProduct.name}`}
                  aria-label="Previous product"
                >
                  ‹
                </button>
              )}
              {nextProduct && (
                <button
                  type="button"
                  className="pp-lightbox-arrow next"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectProduct(nextProduct);
                  }}
                  title={`Next: ${nextProduct.name}`}
                  aria-label="Next product"
                >
                  ›
                </button>
              )}

              <div className="pp-lightbox-hint">
                <span>Drag to pan · Click or use +/- to zoom · Esc to close</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   AUTHENTIC SURAT HAVELI BOUTIQUE STYLES (UNSLOPPED)
   ========================================================================== */
