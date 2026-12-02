import React, { useState, useMemo } from "react";
import {
  IconPackage,
  IconTruck,
  IconCheck,
  IconClose,
  IconSearch,
  IconWhatsApp,
  IconClock,
  IconBuilding,
  IconPhone,
  IconBag,
  IconTag,
  IconLogout,
  IconUser,
  IconCrown,
} from "./Icons.jsx";

const TRACKING_STEPS = [
  { key: "Placed", label: "Placed", desc: "Order confirmed & booked" },
  { key: "Packed", label: "Packed", desc: "Fabric inspected & packed at Surat" },
  { key: "Shipped", label: "Shipped", desc: "Handed over to courier partner" },
  { key: "Out for delivery", label: "Out for delivery", desc: "With local courier agent" },
  { key: "Delivered", label: "Delivered", desc: "Delivered to destination" },
];

export default function CustomerOrders({
  currentUser,
  orders = [],
  loading = false,
  error = "",
  onRetry,
  shopInfo,
  onBackToStore,
  onOpenBag,
  bagCount = 0,
  onLogout,
  onOpenAuth,
  onOpenAdmin,
  inr = (val) => `₹${Number(val || 0).toLocaleString("en-IN")}`,
}) {
  const [filterTab, setFilterTab] = useState("all"); // 'all' | 'active' | 'delivered'
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedOrders, setExpandedOrders] = useState({});
  const [copiedTracking, setCopiedTracking] = useState(null);

  // Normalize order status to match 5 steps
  const getNormalizedStatus = (rawStatus = "") => {
    const s = String(rawStatus).trim().toLowerCase();
    if (s === "cancelled") return "Cancelled";
    if (s === "delivered" || s === "completed") return "Delivered";
    if (s === "out for delivery") return "Out for delivery";
    if (s === "shipped" || s === "dispatched") return "Shipped";
    if (s === "packed" || s === "payment received") return "Packed";
    return "Placed"; // default / 'New'
  };

  const getStepIndex = (status) => {
    const normalized = getNormalizedStatus(status);
    if (normalized === "Cancelled") return -1;
    return TRACKING_STEPS.findIndex((st) => st.key.toLowerCase() === normalized.toLowerCase());
  };

  const toggleExpand = (orderId) => {
    setExpandedOrders((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const handleCopy = (text, id) => {
    if (!text) return;
    try {
      navigator.clipboard.writeText(text);
      setCopiedTracking(id);
      setTimeout(() => setCopiedTracking(null), 2500);
    } catch (e) { }
  };

  // Orders come directly from GET /api/orders/my (already scoped to the logged-in buyer)
  const userOrders = useMemo(() => {
    const list = [...orders];
    list.sort((a, b) => {
      const timeA = new Date(a.createdAt || a.date).getTime() || 0;
      const timeB = new Date(b.createdAt || b.date).getTime() || 0;
      return timeB - timeA;
    });
    return list;
  }, [orders]);

  // Status counters for summary boxes
  const totalOrdersCount = userOrders.length;
  const onTheWayCount = userOrders.filter((o) => {
    const st = getNormalizedStatus(o.status);
    return st === "Placed" || st === "Packed" || st === "Shipped" || st === "Out for delivery";
  }).length;
  const deliveredCount = userOrders.filter(
    (o) => getNormalizedStatus(o.status) === "Delivered"
  ).length;

  // Filtered list based on active tab and search
  const displayedOrders = useMemo(() => {
    return userOrders.filter((o) => {
      const norm = getNormalizedStatus(o.status);
      if (filterTab === "active" && norm !== "Placed" && norm !== "Packed" && norm !== "Shipped" && norm !== "Out for delivery") {
        return false;
      }
      if (filterTab === "delivered" && norm !== "Delivered") {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchId = (o.id || "").toLowerCase().includes(q);
        const matchTracking = (o.trackingId || "").toLowerCase().includes(q);
        const matchCourier = (o.courier || "").toLowerCase().includes(q);
        const matchItem = o.items?.some(
          (it) =>
            (it.name || "").toLowerCase().includes(q) ||
            (it.code || "").toLowerCase().includes(q)
        );
        return matchId || matchTracking || matchCourier || matchItem;
      }
      return true;
    });
  }, [userOrders, filterTab, searchQuery]);

  const customerDisplayName = currentUser?.name || "Boutique Guest";

  return (
    <div className="orders-page-wrapper">
      <style>{`
        .orders-page-wrapper {
          min-height: 100vh;
          background-color: #FAF8F5;
          color: #1C1917;
          font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          padding-bottom: 80px;
        }

        /* Top Luxury Header */
        .orders-top-header {
          position: sticky;
          top: 0;
          z-index: 100;
          background: #FFFFFF;
          border-bottom: 1px solid #EAE5DE;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
        }
        .orders-top-header-inner {
          max-width: 1200px;
          margin: 0 auto;
          padding: 14px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .orders-back-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: none;
          border: 1px solid #E2E8F0;
          border-radius: 20px;
          padding: 8px 16px;
          color: #1C1917;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .orders-back-btn:hover {
          background: #F8FAFC;
          border-color: #CBD5E1;
          color: #7A1C2E;
        }
        .orders-brand-logo-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          text-decoration: none;
        }
        .orders-brand-logo-img {
          height: 38px;
          width: auto;
          border-radius: 4px;
          object-fit: cover;
        }
        .orders-brand-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 20px;
          font-weight: 700;
          letter-spacing: 1.5px;
          color: #7A1C2E;
          line-height: 1.1;
        }
        .orders-brand-subtitle {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 1.2px;
          color: #C8963E;
          text-transform: uppercase;
        }
        .orders-header-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .orders-header-icon-btn {
          background: none;
          border: 1px solid #E2E8F0;
          border-radius: 50%;
          width: 38px;
          height: 38px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          position: relative;
          color: #1C1917;
          transition: all 0.2s;
        }
        .orders-header-icon-btn:hover {
          background: #F1F5F9;
          border-color: #CBD5E1;
        }
        .orders-badge-count {
          position: absolute;
          top: -4px;
          right: -4px;
          background: #7A1C2E;
          color: #FFF;
          font-size: 11px;
          font-weight: 700;
          border-radius: 10px;
          padding: 2px 6px;
          min-width: 18px;
          text-align: center;
        }

        /* Hero Banner */
        .orders-hero-banner {
          background: linear-gradient(135deg, #7A1C2E 0%, #581320 100%);
          color: #FFFFFF;
          padding: 40px 24px 70px;
          position: relative;
          overflow: hidden;
        }
        .orders-hero-banner::after {
          content: "";
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 30px;
          background: #FAF8F5;
          border-radius: 30px 30px 0 0;
        }
        .orders-hero-inner {
          max-width: 1200px;
          margin: 0 auto;
          position: relative;
          z-index: 2;
        }
        .orders-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(200, 150, 62, 0.22);
          border: 1px solid rgba(200, 150, 62, 0.4);
          color: #F8E7C9;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          padding: 4px 12px;
          border-radius: 20px;
          margin-bottom: 12px;
        }
        .orders-hero-title {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 38px;
          font-weight: 600;
          letter-spacing: 0.5px;
          margin: 0 0 6px 0;
        }
        .orders-hero-greeting {
          font-size: 16px;
          color: #E2D9CC;
          font-weight: 400;
          margin: 0;
        }
        .orders-hero-greeting b {
          color: #FFFFFF;
          font-weight: 600;
        }

        /* Main Content Container */
        .orders-main-container {
          max-width: 1200px;
          margin: -40px auto 0;
          padding: 0 24px;
          position: relative;
          z-index: 10;
        }

        /* 3 Summary Counter Boxes */
        .orders-summary-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-bottom: 32px;
        }
        .orders-summary-card {
          background: #FFFFFF;
          border: 1px solid #EAE5DE;
          border-radius: 12px;
          padding: 22px 24px;
          display: flex;
          align-items: center;
          gap: 18px;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .orders-summary-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(122, 28, 46, 0.08);
        }
        .orders-summary-icon {
          width: 52px;
          height: 52px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .orders-summary-icon.total {
          background: #FDF4E6;
          color: #C8963E;
        }
        .orders-summary-icon.ontheway {
          background: #EFF6FF;
          color: #2563EB;
        }
        .orders-summary-icon.delivered {
          background: #ECFDF5;
          color: #059669;
        }
        .orders-summary-meta {
          display: flex;
          flex-direction: column;
        }
        .orders-summary-label {
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          color: #64748B;
          margin-bottom: 4px;
        }
        .orders-summary-value {
          font-size: 26px;
          font-weight: 700;
          color: #1C1917;
          line-height: 1;
        }
        .orders-summary-sub {
          font-size: 11px;
          color: #94A3B8;
          margin-top: 4px;
        }

        /* Filter Tabs and Search Bar */
        .orders-control-bar {
          background: #FFFFFF;
          border: 1px solid #EAE5DE;
          border-radius: 12px;
          padding: 12px 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 24px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
          flex-wrap: wrap;
        }
        .orders-filter-tabs {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .orders-tab-btn {
          background: none;
          border: none;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 600;
          color: #64748B;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .orders-tab-btn:hover {
          color: #1C1917;
          background: #F1F5F9;
        }
        .orders-tab-btn.active {
          background: #7A1C2E;
          color: #FFFFFF;
        }
        .orders-search-input-wrap {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: 20px;
          padding: 6px 14px;
          width: 280px;
        }
        .orders-search-input-wrap input {
          border: none;
          background: transparent;
          font-size: 13px;
          width: 100%;
          outline: none;
          color: #1C1917;
        }

        /* Order Cards List */
        .orders-list {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .order-card {
          background: #FFFFFF;
          border: 1px solid #EAE5DE;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
          transition: all 0.2s ease;
        }
        .order-card:hover {
          box-shadow: 0 8px 26px rgba(0, 0, 0, 0.06);
          border-color: #D6CEC5;
        }

        /* Order Card Header */
        .order-card-header {
          background: #FAF8F5;
          border-bottom: 1px solid #EAE5DE;
          padding: 16px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }
        .order-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .order-id-tag {
          font-family: 'Montserrat', sans-serif;
          font-size: 15px;
          font-weight: 700;
          color: #7A1C2E;
          letter-spacing: 0.5px;
        }
        .order-date-tag {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          color: #64748B;
        }
        .order-header-right {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .courier-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #FFFFFF;
          border: 1px solid #CBD5E1;
          border-radius: 20px;
          padding: 4px 12px;
          font-size: 12px;
          color: #1E293B;
          font-weight: 500;
        }
        .courier-copy-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #C8963E;
          font-size: 11px;
          font-weight: 600;
          padding: 0 2px;
          text-decoration: underline;
        }

        /* Order Card Body */
        .order-card-body {
          padding: 22px 24px;
        }
        .order-products-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
        }
        .order-items-sublist {
          flex: 1;
          min-width: 280px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .order-item-unit {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .order-item-img {
          width: 68px;
          height: 68px;
          border-radius: 8px;
          object-fit: cover;
          border: 1px solid #E2E8F0;
          background: #F8FAFC;
          flex-shrink: 0;
        }
        .order-item-details {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .order-item-name {
          font-size: 14px;
          font-weight: 600;
          color: #1C1917;
          line-height: 1.3;
        }
        .order-item-meta {
          font-size: 12px;
          color: #64748B;
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .order-item-sku {
          background: #F1F5F9;
          color: #475569;
          font-weight: 600;
          font-size: 11px;
          padding: 1px 6px;
          border-radius: 4px;
        }
        .order-item-pricing {
          font-size: 13px;
          font-weight: 600;
          color: #7A1C2E;
          margin-top: 2px;
        }

        /* Status Badge on Right */
        .order-status-badge-wrap {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 6px;
        }
        .order-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          padding: 6px 14px;
          border-radius: 20px;
        }
        .order-status-badge.placed {
          background: #FEF3C7;
          color: #92400E;
          border: 1px solid #FCD34D;
        }
        .order-status-badge.packed {
          background: #FDE68A;
          color: #78350F;
          border: 1px solid #F59E0B;
        }
        .order-status-badge.shipped {
          background: #DBEAFE;
          color: #1E40AF;
          border: 1px solid #93C5FD;
        }
        .order-status-badge.out-for-delivery {
          background: #EEF2FF;
          color: #3730A3;
          border: 1px solid #C7D2FE;
        }
        .order-status-badge.delivered {
          background: #D1FAE5;
          color: #065F46;
          border: 1px solid #6EE7B7;
        }
        .order-status-badge.cancelled {
          background: #FEE2E2;
          color: #991B1B;
          border: 1px solid #FCA5A5;
        }
        .order-total-summary-text {
          font-size: 13px;
          color: #64748B;
        }
        .order-total-summary-text b {
          font-size: 15px;
          color: #1C1917;
          font-weight: 700;
        }

        /* 5-Step Visual Tracking Bar */
        .order-tracking-section {
          margin-top: 26px;
          padding-top: 24px;
          border-top: 1px solid #F1F5F9;
        }
        .order-tracking-headline {
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: #64748B;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .tracking-bar-container {
          position: relative;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          padding: 0 10px;
        }
        .tracking-step-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          z-index: 2;
          flex: 1;
          text-align: center;
        }
        .tracking-step-circle {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          background: #F1F5F9;
          color: #94A3B8;
          border: 2px solid #E2E8F0;
          margin-bottom: 10px;
          transition: all 0.3s ease;
        }
        .tracking-step-item.completed .tracking-step-circle {
          background: #10B981;
          color: #FFFFFF;
          border-color: #10B981;
        }
        .tracking-step-item.active .tracking-step-circle {
          background: #7A1C2E;
          color: #FFFFFF;
          border-color: #C8963E;
          box-shadow: 0 0 0 4px rgba(200, 150, 62, 0.25);
          animation: pulseStep 2s infinite;
        }
        @keyframes pulseStep {
          0% { box-shadow: 0 0 0 0 rgba(200, 150, 62, 0.5); }
          70% { box-shadow: 0 0 0 8px rgba(200, 150, 62, 0); }
          100% { box-shadow: 0 0 0 0 rgba(200, 150, 62, 0); }
        }
        .tracking-step-label {
          font-size: 13px;
          font-weight: 600;
          color: #64748B;
          margin-bottom: 2px;
        }
        .tracking-step-item.completed .tracking-step-label {
          color: #065F46;
        }
        .tracking-step-item.active .tracking-step-label {
          color: #7A1C2E;
          font-weight: 700;
        }
        .tracking-step-desc {
          font-size: 10.5px;
          color: #94A3B8;
          max-width: 120px;
          line-height: 1.25;
        }
        .tracking-step-item.active .tracking-step-desc {
          color: #C8963E;
          font-weight: 500;
        }

        /* Connecting Line Behind Circles */
        .tracking-connector-line {
          position: absolute;
          top: 17px;
          left: calc(10% + 17px);
          right: calc(10% + 17px);
          height: 3px;
          background: #E2E8F0;
          z-index: 1;
        }
        .tracking-connector-progress {
          height: 100%;
          background: linear-gradient(90deg, #10B981 0%, #C8963E 100%);
          transition: width 0.4s ease;
        }

        /* Cancelled Banner */
        .cancelled-tracking-alert {
          background: #FEF2F2;
          border: 1px solid #FCA5A5;
          border-radius: 8px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 10px;
          color: #991B1B;
          font-size: 13px;
          font-weight: 500;
        }

        /* Card Footer */
        .order-card-footer {
          background: #FAF8F5;
          border-top: 1px solid #EAE5DE;
          padding: 14px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }
        .order-footer-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .expected-delivery-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 600;
          color: #1E293B;
        }
        .payment-status-chip {
          background: #E2E8F0;
          color: #334155;
          font-size: 11px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 4px;
        }
        .order-footer-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .btn-view-details {
          background: #FFFFFF;
          border: 1px solid #CBD5E1;
          color: #1E293B;
          font-size: 12px;
          font-weight: 600;
          border-radius: 6px;
          padding: 6px 14px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
        }
        .btn-view-details:hover {
          background: #F8FAFC;
          border-color: #94A3B8;
        }
        .btn-wa-inquire {
          background: #25D366;
          color: #FFFFFF;
          border: none;
          font-size: 12px;
          font-weight: 600;
          border-radius: 6px;
          padding: 6px 14px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          text-decoration: none;
          transition: background 0.2s;
        }
        .btn-wa-inquire:hover {
          background: #1EBE5B;
        }

        /* Expandable Order Details Box */
        .order-expanded-details {
          background: #FFFFFF;
          border-top: 1px dashed #E2E8F0;
          padding: 20px 24px;
          animation: slideDown 0.2s ease;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .order-details-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }
        .order-detail-block h4 {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.8px;
          text-transform: uppercase;
          color: #64748B;
          margin: 0 0 8px 0;
        }
        .order-detail-block p {
          font-size: 13px;
          color: #1C1917;
          margin: 0 0 4px 0;
          line-height: 1.4;
        }
        .receipt-breakdown {
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 12px;
        }
        .receipt-row {
          display: flex;
          justify-content: space-between;
          color: #475569;
        }
        .receipt-row.total-row {
          border-top: 1px solid #E2E8F0;
          padding-top: 6px;
          margin-top: 4px;
          font-size: 14px;
          font-weight: 700;
          color: #7A1C2E;
        }

        /* Empty State */
        .orders-empty-state {
          background: #FFFFFF;
          border: 1px dashed #CBD5E1;
          border-radius: 14px;
          padding: 60px 24px;
          text-align: center;
          margin-top: 20px;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.02);
        }
        .orders-empty-icon {
          width: 72px;
          height: 72px;
          background: #FDF4E6;
          color: #C8963E;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 18px;
        }
        .orders-empty-title {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 28px;
          font-weight: 600;
          color: #1C1917;
          margin: 0 0 8px 0;
        }
        .orders-empty-sub {
          font-size: 14px;
          color: #64748B;
          max-width: 460px;
          margin: 0 auto 24px;
          line-height: 1.5;
        }
        .orders-empty-cta {
          background: #7A1C2E;
          color: #FFFFFF;
          border: none;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.5px;
          border-radius: 24px;
          padding: 12px 28px;
          cursor: pointer;
          transition: background 0.2s;
        }
        .orders-empty-cta:hover {
          background: #581320;
        }

        /* Responsive Media Queries */
        @media (max-width: 768px) {
          .orders-summary-grid {
            grid-template-columns: 1fr;
            gap: 12px;
          }
          .orders-control-bar {
            flex-direction: column;
            align-items: stretch;
          }
          .orders-search-input-wrap {
            width: 100%;
          }
          .tracking-bar-container {
            overflow-x: auto;
            padding-bottom: 10px;
          }
          .tracking-step-item {
            min-width: 80px;
          }
          .order-details-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .orders-hero-title {
            font-size: 28px;
          }
          .order-status-badge-wrap {
            align-items: flex-start;
            margin-top: 10px;
          }
        }
      `}</style>

      {/* Top Header */}
      <header className="orders-top-header">
        <div className="orders-top-header-inner">
          <button type="button" className="orders-back-btn" onClick={onBackToStore}>
            <span>←</span>
            <span>Back to Storefront</span>
          </button>

          <div
            className="orders-brand-logo-wrap"
            onClick={onBackToStore}
            role="button"
            tabIndex={0}
            title="Return to Catalog"
          >
            <img src="/logo.jpg" alt="Amardeep" className="orders-brand-logo-img" />
            <div>
              <div className="orders-brand-title">AMARDEEP</div>
              <div className="orders-brand-subtitle">SURAT TEXTILE ATELIER · ORDER TRACKING</div>
            </div>
          </div>

          <div className="orders-header-actions">
            <button
              type="button"
              className="orders-header-icon-btn"
              onClick={onOpenBag}
              title={`Shopping Bag (${bagCount})`}
            >
              <IconBag size={18} color="#1C1917" />
              {bagCount > 0 && <span className="orders-badge-count">{bagCount}</span>}
            </button>

            {currentUser ? (
              <button
                type="button"
                className="orders-back-btn"
                onClick={onLogout}
                style={{ padding: "8px 12px", color: "#DC2626", borderColor: "#FECACA" }}
                title="Sign Out"
              >
                <IconLogout size={14} color="#DC2626" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                className="orders-back-btn"
                onClick={() => onOpenAuth && onOpenAuth("login")}
              >
                <IconUser size={14} />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Welcome Banner */}
      <section className="orders-hero-banner">
        <div className="orders-hero-inner">
          <div className="orders-hero-badge">
            <IconPackage size={14} color="#C8963E" />
            <span>REAL-TIME SURAT DISPATCH PORTAL</span>
          </div>
          <h1 className="orders-hero-title">My Orders</h1>
          <p className="orders-hero-greeting">
            Hi, <b>{customerDisplayName}</b> · track your orders here
          </p>
        </div>
      </section>

      {/* Main Container */}
      <main className="orders-main-container">
        {/* 3 Summary Counter Boxes */}
        <section className="orders-summary-grid">
          <div className="orders-summary-card">
            <div className="orders-summary-icon total">
              <IconPackage size={26} />
            </div>
            <div className="orders-summary-meta">
              <span className="orders-summary-label">Total Orders</span>
              <strong className="orders-summary-value">{totalOrdersCount}</strong>
              <small className="orders-summary-sub">Lifetime orders placed</small>
            </div>
          </div>

          <div className="orders-summary-card">
            <div className="orders-summary-icon ontheway">
              <IconTruck size={26} />
            </div>
            <div className="orders-summary-meta">
              <span className="orders-summary-label">On the Way</span>
              <strong className="orders-summary-value">{onTheWayCount}</strong>
              <small className="orders-summary-sub">In transit & processing</small>
            </div>
          </div>

          <div className="orders-summary-card">
            <div className="orders-summary-icon delivered">
              <IconCheck size={26} />
            </div>
            <div className="orders-summary-meta">
              <span className="orders-summary-label">Delivered</span>
              <strong className="orders-summary-value">{deliveredCount}</strong>
              <small className="orders-summary-sub">Successfully received</small>
            </div>
          </div>
        </section>

        {/* Filter Tabs and Search Bar */}
        <div className="orders-control-bar">
          <div className="orders-filter-tabs">
            <button
              type="button"
              className={`orders-tab-btn ${filterTab === "all" ? "active" : ""}`}
              onClick={() => setFilterTab("all")}
            >
              All Orders ({totalOrdersCount})
            </button>
            <button
              type="button"
              className={`orders-tab-btn ${filterTab === "active" ? "active" : ""}`}
              onClick={() => setFilterTab("active")}
            >
              On The Way ({onTheWayCount})
            </button>
            <button
              type="button"
              className={`orders-tab-btn ${filterTab === "delivered" ? "active" : ""}`}
              onClick={() => setFilterTab("delivered")}
            >
              Delivered ({deliveredCount})
            </button>
          </div>

          <div className="orders-search-input-wrap">
            <IconSearch size={16} color="#94A3B8" />
            <input
              type="text"
              placeholder="Search by Order # or Dupatta..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
              >
                <IconClose size={14} color="#94A3B8" />
              </button>
            )}
          </div>
        </div>

        {/* Orders List / Loading / Error / Empty */}
        {!currentUser ? (
          <div className="orders-empty-state">
            <div className="orders-empty-icon">
              <IconUser size={34} />
            </div>
            <h3 className="orders-empty-title">Sign in to view your orders</h3>
            <p className="orders-empty-sub">
              Please log in to your account to view your placed orders and live dispatch tracking.
            </p>
            <button
              type="button"
              className="orders-empty-cta"
              onClick={() => onOpenAuth && onOpenAuth("login")}
            >
              Sign In
            </button>
          </div>
        ) : loading ? (
          <div className="orders-empty-state">
            <h3 className="orders-empty-title">Loading your orders...</h3>
            <p className="orders-empty-sub">Fetching live order and tracking updates from the server.</p>
          </div>
        ) : error ? (
          <div className="orders-empty-state">
            <h3 className="orders-empty-title">Could not load orders</h3>
            <p className="orders-empty-sub" style={{ color: "#991B1B" }}>{error}</p>
            {onRetry && (
              <button type="button" className="orders-empty-cta" onClick={onRetry}>
                Retry
              </button>
            )}
          </div>
        ) : displayedOrders.length === 0 ? (
          <div className="orders-empty-state">
            <div className="orders-empty-icon">
              <IconPackage size={34} />
            </div>
            <h3 className="orders-empty-title">You haven't placed any orders yet</h3>
            <p className="orders-empty-sub">
              Explore our handcrafted Surat heritage dupattas — Banarasi, Najmin sequence drapes, and artisan weaves — to start your order.
            </p>
            <button type="button" className="orders-empty-cta" onClick={onBackToStore}>
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="orders-list">
            {displayedOrders.map((order) => {
              const currentStepIdx = getStepIndex(order.status);
              const isCancelled = getNormalizedStatus(order.status) === "Cancelled";
              const isExpanded = !!expandedOrders[order.id];

              // Calculate progress line percentage
              const progressPercent = isCancelled
                ? 0
                : currentStepIdx >= 0
                ? (currentStepIdx / (TRACKING_STEPS.length - 1)) * 100
                : 0;

              const statusBadgeClass = getNormalizedStatus(order.status)
                .toLowerCase()
                .replace(/\s+/g, "-");

              const waOrderText = `Hello Amardeep Dupatta House, I am inquiring regarding my order *${order.id}* placed on ${order.date}. Total Value: ${inr(order.totalAmount)}. Please share update.`;
              const waLink = `https://wa.me/${shopInfo?.whatsapp || "919998350609"}?text=${encodeURIComponent(waOrderText)}`;

              return (
                <article key={order.id} className="order-card">
                  {/* Card Header */}
                  <div className="order-card-header">
                    <div className="order-header-left">
                      <span className="order-id-tag">Order #{order.id}</span>
                      <span className="order-date-tag">
                        <IconClock size={13} color="#94A3B8" /> Placed on {order.date}
                      </span>
                    </div>

                    <div className="order-header-right">
                      {order.courier && (
                        <div className="courier-pill">
                          <IconTruck size={14} color="#C8963E" />
                          <span>{order.courier}</span>
                          {order.trackingId && (
                            <>
                              <span>·</span>
                              <b>{order.trackingId}</b>
                              <button
                                type="button"
                                className="courier-copy-btn"
                                onClick={() => handleCopy(order.trackingId, order.id)}
                                title="Copy Tracking ID"
                              >
                                {copiedTracking === order.id ? "Copied!" : "Copy"}
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="order-card-body">
                    <div className="order-products-row">
                      {/* Products List */}
                      <div className="order-items-sublist">
                        {order.items?.map((it, idx) => {
                          const itemImg = it.image || "/images/1.jpeg";
                          return (
                            <div key={idx} className="order-item-unit">
                              <img
                                src={itemImg}
                                alt={it.name}
                                className="order-item-img"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = "/images/1.jpeg";
                                }}
                              />
                              <div className="order-item-details">
                                <span className="order-item-name">{it.name}</span>
                                <div className="order-item-meta">
                                  {it.code && <span className="order-item-sku">[{it.code}]</span>}
                                  {it.fabric && <span>{it.fabric}</span>}
                                  {it.cut && <span>· {it.cut}</span>}
                                  <span>· Qty: <b>{it.qty} pcs</b></span>
                                </div>
                                <span className="order-item-pricing">
                                  {inr(it.price)} each
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Status Badge & Total */}
                      <div className="order-status-badge-wrap">
                        <span className={`order-status-badge ${statusBadgeClass}`}>
                          {getNormalizedStatus(order.status)}
                        </span>
                        <div className="order-total-summary-text">
                          Total Value: <b>{inr(order.totalAmount)}</b>
                        </div>
                      </div>
                    </div>

                    {/* Visual 5-Step Progress Bar */}
                    <div className="order-tracking-section">
                      <div className="order-tracking-headline">
                        <IconTruck size={14} color="#7A1C2E" />
                        <span>Fulfillment & Dispatch Progress</span>
                      </div>

                      {isCancelled ? (
                        <div className="cancelled-tracking-alert">
                          <IconClose size={16} color="#DC2626" />
                          <span>This order was cancelled. Please contact our Surat showroom if you have questions.</span>
                        </div>
                      ) : (
                        <div className="tracking-bar-container">
                          {/* Background Connector Line */}
                          <div className="tracking-connector-line">
                            <div
                              className="tracking-connector-progress"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>

                          {/* 5 Milestone Steps */}
                          {TRACKING_STEPS.map((step, idx) => {
                            const isCompleted = currentStepIdx > idx;
                            const isActive = currentStepIdx === idx;
                            const stepClass = isCompleted ? "completed" : isActive ? "active" : "pending";

                            return (
                              <div key={step.key} className={`tracking-step-item ${stepClass}`}>
                                <div className="tracking-step-circle">
                                  {isCompleted ? <IconCheck size={16} /> : idx + 1}
                                </div>
                                <span className="tracking-step-label">{step.label}</span>
                                <span className="tracking-step-desc">{step.desc}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="order-card-footer">
                    <div className="order-footer-left">
                      <div className="expected-delivery-badge">
                        <IconClock size={14} color="#C8963E" />
                        <span>
                          {order.expected
                            ? `Expected Delivery: ${order.expected}`
                            : getNormalizedStatus(order.status) === "Delivered"
                            ? "Delivered Successfully"
                            : "Expected Delivery within 3-5 business days"}
                        </span>
                      </div>
                      <span className="payment-status-chip">
                        {order.payment || "COD / Advance Verified"}
                      </span>
                    </div>

                    <div className="order-footer-right">
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-wa-inquire"
                        title="Chat with Surat dispatch team on WhatsApp"
                      >
                        <IconWhatsApp size={14} color="#FFFFFF" />
                        <span>Inquire</span>
                      </a>

                      <button
                        type="button"
                        className="btn-view-details"
                        onClick={() => toggleExpand(order.id)}
                      >
                        <span>{isExpanded ? "Hide Details" : "View Details"}</span>
                        <span>{isExpanded ? "▲" : "▼"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Expandable Order Details Box */}
                  {isExpanded && (
                    <div className="order-expanded-details">
                      <div className="order-details-grid">
                        {/* Block 1: Recipient Details */}
                        <div className="order-detail-block">
                          <h4>Delivery Destination</h4>
                          <p><b>{order.customerName || "Boutique Partner"}</b></p>
                          <p>{order.businessName || "Retail Boutique Order"}</p>
                          <p style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                            <IconPhone size={12} color="#C8963E" /> {order.customerPhone || "N/A"}
                          </p>
                          <p style={{ color: "#64748B", fontSize: "11px", marginTop: "4px" }}>
                            Direct Surat Textile Mill Dispatch
                          </p>
                        </div>

                        {/* Block 2: Courier & Tracking */}
                        <div className="order-detail-block">
                          <h4>Logistics & Tracking</h4>
                          <p>Courier: <b>{order.courier || "Surat Transport / Speed Post"}</b></p>
                          <p>Tracking / AWB: <b>{order.trackingId || "Assigned upon dispatch"}</b></p>
                          <p>Payment: <b>{order.payment || "COD / Verified"}</b></p>
                          {order.notes && (
                            <p style={{ color: "#64748B", fontSize: "11.5px", marginTop: "4px" }}>
                              Note: {order.notes}
                            </p>
                          )}
                        </div>

                        {/* Block 3: Itemized Price Calculation */}
                        <div className="order-detail-block">
                          <h4>Payment Summary</h4>
                          <div className="receipt-breakdown">
                            <div className="receipt-row">
                              <span>Total Items:</span>
                              <b>{order.totalItems || order.items?.reduce((s, i) => s + (i.qty || 1), 0) || 1} Dupattas</b>
                            </div>
                            <div className="receipt-row">
                              <span>Subtotal:</span>
                              <span>{inr(order.totalAmount)}</span>
                            </div>
                            <div className="receipt-row">
                              <span>Shipping:</span>
                              <span style={{ color: "#059669", fontWeight: 600 }}>FREE Surat Dispatch</span>
                            </div>
                            <div className="receipt-row total-row">
                              <span>Grand Total:</span>
                              <span>{inr(order.totalAmount)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
