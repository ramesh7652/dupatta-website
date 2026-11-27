import React from "react";
import {
  IconUser,
  IconCrown,
  IconLogout,
  IconBoutique,
  IconBag,
  IconWhatsApp,
} from "./Icons.jsx";

export default function BuyerView({
  currentUser,
  shopInfo,
  bagCount,
  bagTotal,
  onOpenBag,
  onBackToStore,
  onLogout,
  onOpenAdmin,
  inr,
}) {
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
          gap: 20px;
          margin-bottom: 24px;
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
      `}</style>
    </div>
  );
}
