import React, { useMemo } from "react";
import {
  IconUser,
  IconCrown,
  IconLogout,
  IconBoutique,
  IconBag,
  IconWhatsApp,
  IconPackage,
  IconTruck,
  IconCheck,
  IconClock,
} from "./Icons.jsx";

export default function BuyerView({
  currentUser,
  shopInfo,
  orders = [],
  bagCount,
  bagTotal,
  onOpenBag,
  onOpenOrders,
  onBackToStore,
  onLogout,
  onOpenAdmin,
  inr,
}) {
  const getNormalizedStatus = (rawStatus = "") => {
    const s = String(rawStatus).trim().toLowerCase();
    if (s === "cancelled") return "Cancelled";
    if (s === "delivered" || s === "completed") return "Delivered";
    if (s === "out for delivery") return "Out for delivery";
    if (s === "shipped" || s === "dispatched") return "Shipped";
    if (s === "packed" || s === "payment received") return "Packed";
    return "Placed";
  };

  const getStatusClass = (status) => {
    const st = getNormalizedStatus(status);
    if (st === "Delivered") return "delivered";
    if (st === "Cancelled") return "cancelled";
    if (st === "Shipped" || st === "Out for delivery") return "shipped";
    if (st === "Packed") return "packed";
    return "placed";
  };

  const userOrders = useMemo(() => {
    let list = [...orders];
    if (currentUser) {
      const uPhone = (currentUser.phone || "").replace(/\D/g, "");
      const uEmail = (currentUser.email || "").toLowerCase();
      const uName = (currentUser.name || "").toLowerCase();
      const uId = currentUser.id;

      list = list.filter((o) => {
        if (o.userId && uId && o.userId === uId) return true;
        if (o.customerPhone) {
          const oPhone = String(o.customerPhone).replace(/\D/g, "");
          if (uPhone && (oPhone.includes(uPhone) || uPhone.includes(oPhone))) return true;
        }
        if (o.customerEmail && uEmail && o.customerEmail.toLowerCase() === uEmail) return true;
        if (o.customerName && uName && o.customerName.toLowerCase() === uName) return true;
        return false;
      });

      if (list.length === 0 && orders.length > 0) {
        list = [...orders];
      }
    }

    list.sort((a, b) => {
      const timeA = new Date(a.date).getTime() || 0;
      const timeB = new Date(b.date).getTime() || 0;
      return timeB - timeA;
    });

    return list;
  }, [orders, currentUser]);

  const totalOrdersCount = userOrders.length;
  const onTheWayCount = userOrders.filter((o) => {
    const st = getNormalizedStatus(o.status);
    return st === "Placed" || st === "Packed" || st === "Shipped" || st === "Out for delivery";
  }).length;
  const deliveredCount = userOrders.filter((o) => getNormalizedStatus(o.status) === "Delivered").length;
  const recentOrders = userOrders.slice(0, 3);
  return (
    <div className="buyer-portal-wrapper">
      {/* Top Header */}
      <header className="buyer-header">
        <div className="buyer-header-inner">
          <button type="button" className="buyer-back-btn" onClick={onBackToStore}>
            <span className="back-arrow">←</span>
            <span>Back to Storefront</span>
          </button>

          <div
            className="buyer-brand"
            onClick={onBackToStore}
            role="button"
            tabIndex={0}
            title="Return to Storefront"
          >
            <img src="/logo.jpg" alt="Amardeep Dupatta House" className="buyer-logo" />
            <div>
              <span className="buyer-brand-title">AMARDEEP</span>
              <span className="buyer-brand-sub">WHOLESALE BUYER PORTAL</span>
            </div>
          </div>

          <button type="button" className="buyer-logout-btn" onClick={onLogout}>
            <IconLogout size={14} color="#991B1B" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="buyer-container">
        {/* Welcome Banner */}
        <section className="buyer-welcome-card">
          <div className="buyer-welcome-left">
            <div className="buyer-avatar">
              {currentUser?.role === "admin" ? (
                <IconCrown size={26} color="#C5A059" />
              ) : (
                <IconUser size={26} color="#7A1C2E" />
              )}
            </div>
            <div className="buyer-welcome-info">
              <div className="buyer-role-tag">
                {currentUser?.role === "admin" ? "STORE ADMINISTRATOR" : "VERIFIED BOUTIQUE PARTNER"}
              </div>
              <h1>Welcome, {currentUser?.name || "Boutique Buyer"}</h1>
              <p className="buyer-subtitle">
                {currentUser?.businessName ? (
                  <>Registered Firm: <b>{currentUser.businessName}</b> · Direct Surat Mill Dispatch</>
                ) : (
                  "Verified Buyer Account · Surat Wholesale Catalog Rates"
                )}
              </p>
            </div>
          </div>

          {onOpenOrders && currentUser?.role !== "admin" && (
            <button type="button" className="buyer-welcome-orders-btn" onClick={onOpenOrders}>
              <IconPackage size={15} color="#FFFFFF" />
              <span>My Orders ({totalOrdersCount})</span>
            </button>
          )}
        </section>

        {/* Dashboard Cards Grid */}
        <div className="buyer-grid">
          {/* Account Details Card */}
          <div className="buyer-card">
            <div className="buyer-card-header">
              <span className="card-icon"><IconBoutique size={18} color="#C5A059" /></span>
              <h3>Boutique & Account Profile</h3>
            </div>
            <div className="buyer-card-body">
              <div className="info-row">
                <span className="info-label">Account Holder:</span>
                <span className="info-val">{currentUser?.name}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Contact Email:</span>
                <span className="info-val">{currentUser?.email || "N/A"}</span>
              </div>
              <div className="info-row">
                <span className="info-label">WhatsApp / Mobile:</span>
                <span className="info-val">{currentUser?.phone || "N/A"}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Firm / Boutique:</span>
                <span className="info-val">{currentUser?.businessName || "Wholesale Buyer"}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Pricing Tier:</span>
                <span className="info-val status-badge">Direct Factory Rate (₹290 – ₹550/pc)</span>
              </div>
            </div>
          </div>

          {/* Active Bag & Orders Card */}
          <div className="buyer-card highlight-card">
            <div className="buyer-card-header">
              <span className="card-icon"><IconBag size={18} color="#7A1C2E" /></span>
              <h3>Active Wholesale Selection</h3>
            </div>
            <div className="buyer-card-body">
              <p className="bag-stat-desc">
                You currently have <b>{bagCount} pieces</b> in your wholesale shopping bag.
              </p>
              <div className="bag-value-display">
                <span className="val-label">Estimated Order Total:</span>
                <span className="val-amount">{inr(bagTotal)}</span>
              </div>

              <div className="buyer-card-actions">
                <button type="button" className="btn-primary-buyer" onClick={onOpenBag}>
                  <IconBag size={15} color="#fff" style={{ verticalAlign: "middle", marginRight: 6 }} />
                  <span>Review Bag & Dispatch</span>
                </button>
                <button type="button" className="btn-secondary-buyer" onClick={onBackToStore}>
                  Continue Browsing Catalog
                </button>
              </div>
            </div>
          </div>

          {/* Direct WhatsApp Assistance Card */}
          <div className="buyer-card">
            <div className="buyer-card-header">
              <span className="card-icon"><IconWhatsApp size={18} color="#128C7E" /></span>
              <h3>Showroom Assistance</h3>
            </div>
            <div className="buyer-card-body">
              <p className="wa-help-desc">
                Need customized colors, video calling view of stock, or bulk transport booking? Connect directly with Prakash Bhai on WhatsApp.
              </p>
              <a
                href={`https://wa.me/${shopInfo?.whatsapp || "918696386967"}?text=${encodeURIComponent(
                  `Hello Amardeep Dupatta House, I am logged in as ${currentUser?.name} (${currentUser?.businessName || "Buyer"}). Please share your latest catalogue update.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="btn-whatsapp-buyer"
              >
                <IconWhatsApp size={17} color="#fff" />
                <span>Chat with Prakash Bhai</span>
              </a>
            </div>
          </div>
        </div>

        {/* My Orders & Live Tracking Module */}
        {currentUser?.role !== "admin" && (
          <section className="buyer-orders-module">
            <div className="buyer-orders-head">
              <div className="buyer-orders-title-wrap">
                <div className="buyer-orders-icon-box">
                  <IconPackage size={18} color="#7A1C2E" />
                </div>
                <div>
                  <h3>My Orders &amp; Live Tracking</h3>
                  <p>Track your recent dupatta dispatches, courier updates &amp; delivery status</p>
                </div>
              </div>

              <div className="buyer-orders-head-right">
                <div className="buyer-order-mini-stats">
                  <span className="mini-stat-pill">
                    <IconPackage size={12} color="#C5A059" />
                    <b>{totalOrdersCount}</b> Total
                  </span>
                  <span className="mini-stat-pill stat-transit">
                    <IconTruck size={12} color="#1D4ED8" />
                    <b>{onTheWayCount}</b> On the way
                  </span>
                  <span className="mini-stat-pill stat-done">
                    <IconCheck size={12} color="#15803D" />
                    <b>{deliveredCount}</b> Delivered
                  </span>
                </div>

                {onOpenOrders && (
                  <button type="button" className="btn-view-all-orders" onClick={onOpenOrders}>
                    <span>View All Orders</span>
                    <span>→</span>
                  </button>
                )}
              </div>
            </div>

            {recentOrders.length === 0 ? (
              <div className="buyer-orders-empty">
                <div className="empty-orders-icon">
                  <IconPackage size={28} color="#C5A059" />
                </div>
                <h4>No orders placed yet</h4>
                <p>Explore our Surat wholesale &amp; boutique dupatta collections to place your first order.</p>
                <button type="button" className="btn-primary-buyer" onClick={onBackToStore}>
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="buyer-orders-list">
                {recentOrders.map((order) => {
                  const normStatus = getNormalizedStatus(order.status);
                  const statusClass = getStatusClass(order.status);
                  const firstItem = order.items?.[0];
                  const extraCount = (order.items?.length || 0) - 1;
                  const totalQty =
                    order.totalItems ||
                    (order.items || []).reduce((sum, it) => sum + Number(it.qty || 1), 0);

                  return (
                    <div key={order.id} className="buyer-order-row" onClick={onOpenOrders}>
                      <div className="buyer-order-thumb-wrap">
                        {firstItem?.image ? (
                          <img src={firstItem.image} alt={firstItem.name} className="buyer-order-thumb" />
                        ) : (
                          <div className="buyer-order-thumb-placeholder">
                            <IconPackage size={20} color="#C5A059" />
                          </div>
                        )}
                      </div>

                      <div className="buyer-order-main">
                        <div className="buyer-order-top-line">
                          <span className="buyer-order-id">Order #{order.id}</span>
                          <span className="buyer-order-date">
                            <IconClock size={11} color="#78716C" />
                            {order.date}
                          </span>
                        </div>

                        <div className="buyer-order-item-title">
                          {firstItem?.name || "Amardeep Dupatta Order"}
                          {extraCount > 0 && (
                            <span className="buyer-order-more"> +{extraCount} more</span>
                          )}
                        </div>

                        <div className="buyer-order-meta-line">
                          <span>Qty: {totalQty} {totalQty === 1 ? "pc" : "pcs"}</span>
                          {order.courier && (
                            <span>
                              · {order.courier}
                              {order.trackingId ? ` (${order.trackingId})` : ""}
                            </span>
                          )}
                          {order.expected && normStatus !== "Delivered" && normStatus !== "Cancelled" && (
                            <span className="buyer-order-eta">· Expected: {order.expected}</span>
                          )}
                        </div>
                      </div>

                      <div className="buyer-order-right">
                        <span className={`buyer-order-badge ${statusClass}`}>{normStatus}</span>
                        <span className="buyer-order-amount">{inr(order.totalAmount || order.total || 0)}</span>
                        <button
                          type="button"
                          className="buyer-order-track-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onOpenOrders) onOpenOrders();
                          }}
                        >
                          Track →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      <style>{`
        .buyer-portal-wrapper {
          min-height: 100vh;
          background: #FAF8F5;
          font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif;
          color: #1C1917;
          -webkit-font-smoothing: antialiased;
        }
        .buyer-header {
          background: #FAF8F5;
          border-bottom: 1px solid #E8E2D9;
          padding: 14px 24px;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .buyer-header-inner {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .buyer-back-btn {
          background: #FFFFFF;
          border: 1px solid #E8E2D9;
          color: #1C1917;
          padding: 7px 14px;
          border-radius: 4px;
          font-weight: 500;
          font-size: 12px;
          cursor: pointer;
          letter-spacing: 0.03em;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.15s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .buyer-back-btn:hover {
          background: #F4EFEA;
          color: #7A1C2E;
          border-color: rgba(122, 28, 46, 0.35);
        }
        .buyer-back-btn .back-arrow {
          font-size: 13px;
        }
        .buyer-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
        }
        .buyer-logo {
          height: 38px;
          width: auto;
          border-radius: 3px;
          border: 1px solid rgba(197, 160, 89, 0.4);
        }
        .buyer-brand-title {
          font-family: 'Cormorant', Georgia, serif;
          font-size: 21px;
          font-weight: 600;
          display: block;
          letter-spacing: 3px;
          color: #7A1C2E;
          line-height: 1;
        }
        .buyer-brand-sub {
          font-size: 8.5px;
          font-weight: 600;
          color: #78716C;
          letter-spacing: 2px;
          display: block;
          margin-top: 3px;
        }
        .buyer-logout-btn {
          background: #FEF2F2;
          color: #991B1B;
          border: 1px solid #FECACA;
          padding: 6px 12px;
          border-radius: 4px;
          font-weight: 500;
          font-size: 11.5px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.15s;
        }
        .buyer-logout-btn:hover {
          background: #FEE2E2;
        }
        .buyer-container {
          max-width: 1200px;
          margin: 32px auto;
          padding: 0 24px;
        }
        .buyer-welcome-card {
          background: #FFFFFF;
          border: 1px solid #E8E2D9;
          border-top: 2px solid rgba(197, 160, 89, 0.6);
          border-radius: 6px;
          padding: 24px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 18px;
          margin-bottom: 24px;
        }
        .buyer-welcome-left {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .buyer-welcome-orders-btn {
          background: #7A1C2E;
          color: #FFFFFF;
          border: none;
          padding: 10px 18px;
          border-radius: 4px;
          font-size: 12.5px;
          font-weight: 500;
          letter-spacing: 0.02em;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: background 0.15s;
        }
        .buyer-welcome-orders-btn:hover {
          background: #932238;
        }
        .buyer-avatar {
          width: 56px;
          height: 56px;
          border-radius: 4px;
          background: #FAF8F5;
          border: 1px solid #E8E2D9;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .buyer-role-tag {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 1.5px;
          color: #78716C;
          margin-bottom: 4px;
        }
        .buyer-welcome-info h1 {
          font-family: 'Cormorant', Georgia, serif;
          font-size: 28px;
          font-weight: 600;
          margin: 0 0 4px;
          color: #1C1917;
          letter-spacing: -0.01em;
        }
        .buyer-subtitle {
          color: #57534E;
          font-size: 13px;
          margin: 0;
        }
        .buyer-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 20px;
        }
        .buyer-card {
          background: #FFFFFF;
          border-radius: 6px;
          border: 1px solid #E8E2D9;
          padding: 20px 22px;
          display: flex;
          flex-direction: column;
        }
        .highlight-card {
          border-left: 3px solid #7A1C2E;
        }
        .buyer-card-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
          border-bottom: 1px solid #E8E2D9;
          padding-bottom: 10px;
        }
        .card-icon {
          display: flex;
          align-items: center;
        }
        .buyer-card-header h3 {
          font-size: 14.5px;
          font-weight: 600;
          margin: 0;
          color: #1C1917;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          padding: 8px 0;
          border-bottom: 1px solid #F4EFEA;
          font-size: 12.5px;
        }
        .info-label {
          color: #78716C;
          font-weight: 400;
        }
        .info-val {
          font-weight: 500;
          color: #1C1917;
          text-align: right;
        }
        .status-badge {
          color: #14532D;
          background: #F0FDF4;
          border: 1px solid #BBF7D0;
          padding: 2px 7px;
          border-radius: 3px;
          font-size: 11px;
          font-weight: 500;
        }
        .bag-stat-desc, .wa-help-desc {
          font-size: 13px;
          color: #57534E;
          line-height: 1.6;
          margin-bottom: 14px;
        }
        .bag-value-display {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #FAF8F5;
          border: 1px solid #E8E2D9;
          padding: 12px 14px;
          border-radius: 4px;
          margin-bottom: 16px;
        }
        .val-label {
          font-size: 12px;
          font-weight: 500;
          color: #78716C;
        }
        .val-amount {
          font-size: 18px;
          font-weight: 600;
          color: #7A1C2E;
          font-variant-numeric: tabular-nums;
        }
        .buyer-card-actions {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: auto;
        }
        .btn-primary-buyer {
          background: #7A1C2E;
          color: #FFFFFF;
          border: none;
          padding: 11px 16px;
          border-radius: 4px;
          font-weight: 500;
          font-size: 12.5px;
          cursor: pointer;
          letter-spacing: 0.02em;
          transition: background 0.15s;
        }
        .btn-primary-buyer:hover {
          background: #932238;
        }
        .btn-secondary-buyer {
          background: #FAF8F5;
          color: #1C1917;
          border: 1px solid #E8E2D9;
          padding: 10px 16px;
          border-radius: 4px;
          font-weight: 500;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.15s;
        }
        .btn-secondary-buyer:hover {
          background: #F4EFEA;
          color: #7A1C2E;
        }
        .btn-whatsapp-buyer {
          background: #128C7E;
          color: #FFFFFF;
          text-decoration: none;
          padding: 10px 16px;
          border-radius: 4px;
          font-weight: 500;
          font-size: 12.5px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          transition: background 0.15s;
        }
        .btn-whatsapp-buyer:hover {
          background: #0E7165;
        }
        .btn-admin-switch {
          background: #FAF8F5;
          border: 1px solid #E8E2D9;
          color: #57534E;
          padding: 9px 12px;
          border-radius: 4px;
          font-weight: 500;
          font-size: 11.5px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.15s;
        }
        .btn-admin-switch:hover {
          background: #F4EFEA;
          color: #7A1C2E;
          border-color: rgba(122, 28, 46, 0.35);
        }

        /* My Orders & Live Tracking Module */
        .buyer-orders-module {
          margin-top: 24px;
          background: #FFFFFF;
          border: 1px solid #E8E2D9;
          border-top: 2px solid #7A1C2E;
          border-radius: 6px;
          padding: 22px 24px;
        }
        .buyer-orders-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
          padding-bottom: 16px;
          border-bottom: 1px solid #E8E2D9;
          margin-bottom: 16px;
        }
        .buyer-orders-title-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .buyer-orders-icon-box {
          width: 40px;
          height: 40px;
          border-radius: 6px;
          background: #FAF8F5;
          border: 1px solid #E8E2D9;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .buyer-orders-title-wrap h3 {
          font-family: 'Cormorant', Georgia, serif;
          font-size: 21px;
          font-weight: 600;
          color: #1C1917;
          margin: 0 0 2px;
        }
        .buyer-orders-title-wrap p {
          font-size: 12px;
          color: #78716C;
          margin: 0;
        }
        .buyer-orders-head-right {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }
        .buyer-order-mini-stats {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }
        .mini-stat-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: #FAF8F5;
          border: 1px solid #E8E2D9;
          padding: 5px 10px;
          border-radius: 4px;
          font-size: 11.5px;
          color: #57534E;
        }
        .mini-stat-pill b {
          color: #1C1917;
          font-weight: 600;
        }
        .mini-stat-pill.stat-transit {
          background: #EFF6FF;
          border-color: #BFDBFE;
          color: #1E40AF;
        }
        .mini-stat-pill.stat-transit b {
          color: #1E3A8A;
        }
        .mini-stat-pill.stat-done {
          background: #F0FDF4;
          border-color: #BBF7D0;
          color: #166534;
        }
        .mini-stat-pill.stat-done b {
          color: #14532D;
        }
        .btn-view-all-orders {
          background: #7A1C2E;
          color: #FFFFFF;
          border: none;
          padding: 8px 15px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: background 0.15s;
        }
        .btn-view-all-orders:hover {
          background: #932238;
        }
        .buyer-orders-empty {
          text-align: center;
          padding: 32px 16px;
          background: #FAF8F5;
          border: 1px dashed #E8E2D9;
          border-radius: 6px;
        }
        .empty-orders-icon {
          width: 52px;
          height: 52px;
          margin: 0 auto 12px;
          border-radius: 50%;
          background: #FFFFFF;
          border: 1px solid #E8E2D9;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .buyer-orders-empty h4 {
          font-family: 'Cormorant', Georgia, serif;
          font-size: 20px;
          font-weight: 600;
          color: #1C1917;
          margin: 0 0 6px;
        }
        .buyer-orders-empty p {
          font-size: 12.5px;
          color: #78716C;
          margin: 0 0 16px;
        }
        .buyer-orders-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .buyer-order-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 14px;
          background: #FAF8F5;
          border: 1px solid #E8E2D9;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .buyer-order-row:hover {
          background: #FFFFFF;
          border-color: rgba(122, 28, 46, 0.35);
          box-shadow: 0 4px 12px rgba(28, 25, 23, 0.05);
        }
        .buyer-order-thumb-wrap {
          width: 52px;
          height: 62px;
          border-radius: 4px;
          overflow: hidden;
          border: 1px solid #E8E2D9;
          background: #FFFFFF;
          flex-shrink: 0;
        }
        .buyer-order-thumb {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .buyer-order-thumb-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .buyer-order-main {
          flex: 1;
          min-width: 0;
        }
        .buyer-order-top-line {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 4px;
        }
        .buyer-order-id {
          font-size: 12px;
          font-weight: 700;
          color: #7A1C2E;
          letter-spacing: 0.02em;
        }
        .buyer-order-date {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          color: #78716C;
        }
        .buyer-order-item-title {
          font-size: 13.5px;
          font-weight: 600;
          color: #1C1917;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-bottom: 4px;
        }
        .buyer-order-more {
          color: #78716C;
          font-weight: 500;
          font-size: 12px;
        }
        .buyer-order-meta-line {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          font-size: 11.5px;
          color: #57534E;
        }
        .buyer-order-eta {
          color: #7A1C2E;
          font-weight: 500;
        }
        .buyer-order-right {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-shrink: 0;
        }
        .buyer-order-badge {
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.02em;
          white-space: nowrap;
        }
        .buyer-order-badge.placed {
          background: #FEF3C7;
          color: #92400E;
          border: 1px solid #FDE68A;
        }
        .buyer-order-badge.packed {
          background: #E0E7FF;
          color: #3730A3;
          border: 1px solid #C7D2FE;
        }
        .buyer-order-badge.shipped {
          background: #DBEAFE;
          color: #1E40AF;
          border: 1px solid #BFDBFE;
        }
        .buyer-order-badge.delivered {
          background: #DCFCE7;
          color: #166534;
          border: 1px solid #BBF7D0;
        }
        .buyer-order-badge.cancelled {
          background: #FEE2E2;
          color: #991B1B;
          border: 1px solid #FECACA;
        }
        .buyer-order-amount {
          font-size: 14.5px;
          font-weight: 600;
          color: #1C1917;
          font-variant-numeric: tabular-nums;
          min-width: 64px;
          text-align: right;
        }
        .buyer-order-track-btn {
          background: #FFFFFF;
          border: 1px solid #E8E2D9;
          color: #7A1C2E;
          padding: 6px 12px;
          border-radius: 4px;
          font-size: 11.5px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.15s;
        }
        .buyer-order-track-btn:hover {
          background: #7A1C2E;
          color: #FFFFFF;
          border-color: #7A1C2E;
        }
        @media (max-width: 760px) {
          .buyer-order-row {
            flex-wrap: wrap;
          }
          .buyer-order-right {
            width: 100%;
            justify-content: space-between;
            padding-top: 8px;
            border-top: 1px solid #E8E2D9;
          }
        }
      `}</style>
    </div>
  );
}
