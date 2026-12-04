import { useState, useEffect, useCallback } from "react";
import api, { getAuthToken, setAuthSession, sanitizeUser } from "./api.js";
import {
  IconPackage,
  IconOrders,
  IconUsers,
  IconUser,
  IconSettings,
  IconTruck,
  IconCard,
  IconCheck,
  IconPhone,
  IconBuilding,
  IconTag,
  IconPrinter,
  IconLock,
  IconClock,
  IconCrown,
  IconQuality,
  IconCash,
  IconFabric,
  IconMail,
  IconPin,
  IconFile,
  IconSparkle,
  IconClose,
} from "./Icons.jsx";

const INITIAL_ORDERS = [
  {
    id: "ORD-104921",
    date: "28 Nov 2026, 11:30 AM",
    customerName: "Pooja Sharma",
    customerPhone: "9876543210",
    customerEmail: "pooja@example.com",
    businessName: "Pooja Boutique (Ahmedabad)",
    userId: "user-1",
    items: [
      { id: 1, code: "ADH-01", name: "Najmin Sequence Strips Dupatta", qty: 2, price: 479, fabric: "Najmin", cut: "2.25m", image: "/images/1.jpeg" },
      { id: 6, code: "ADH-22", name: "Najmin Plain Arco Border Dupatta", qty: 1, price: 329, fabric: "Najmin", cut: "2.25m", image: "/images/6.jpeg" },
    ],
    totalItems: 3,
    totalAmount: 1287,
    payment: "Advance Paid / Bank Transfer",
    status: "Shipped", // Placed | Packed | Shipped | Out for delivery | Delivered | Cancelled
    courier: "Bluedart Express",
    trackingId: "BLU-984210",
    expected: "03 Dec 2026",
    notes: "Ship via Bluedart Air Cargo to Ahmedabad",
  },
  {
    id: "ORD-104922",
    date: "26 Nov 2026, 04:15 PM",
    customerName: "Ramesh Patel",
    customerPhone: "9925183420",
    customerEmail: "ramesh@example.com",
    businessName: "Shree Krishna Sarees (Surat)",
    items: [
      { id: 8, code: "ADH-08", name: "Chinon 2-Side Lace Border Dupatta", qty: 6, price: 529, fabric: "Chinon Silk", cut: "2.25m", image: "/images/8.jpeg" },
      { id: 7, code: "ADH-07", name: "Cotton 2-Side Lace Border Dupatta", qty: 4, price: 349, fabric: "Pure Cotton", cut: "2.25m", image: "/images/7.jpeg" },
    ],
    totalItems: 10,
    totalAmount: 4570,
    payment: "COD / ₹500 Advance Verified",
    status: "Out for delivery",
    courier: "DTDC Courier",
    trackingId: "DTC-771890",
    expected: "30 Nov 2026",
    notes: "LR No: DTC-SUR-98421",
  },
  {
    id: "ORD-104923",
    date: "24 Nov 2026, 02:45 PM",
    customerName: "Sunita Rao",
    customerPhone: "9820349811",
    customerEmail: "sunita@example.com",
    businessName: "Meera Ethnic Studio (Mumbai)",
    items: [
      { id: 2, code: "ADH-02", name: "Najmin Sequence Arco Border Dupatta", qty: 3, price: 489, fabric: "Najmin", cut: "2.25m", image: "/images/2.jpeg" },
    ],
    totalItems: 3,
    totalAmount: 1467,
    payment: "COD / Full Payment on Delivery",
    status: "Delivered",
    courier: "Tirupati Courier",
    trackingId: "TRP-450912",
    expected: "28 Nov 2026",
    notes: "Inquired via WhatsApp for wedding season order - delivered successfully",
  },
];

const PRESET_IMAGES = [
  "/images/1.jpeg",
  "/images/2.jpeg",
  "/images/3.jpeg",
  "/images/4.jpeg",
  "/images/5.jpeg",
  "/images/6.jpeg",
  "/images/7.jpeg",
  "/images/8.jpeg",
  "/images/9.jpeg",
  "/images/10.jpeg",
];

function generateNextSku(products = []) {
  const nums = (products || [])
    .map((p) => {
      const m = String(p.code || "").match(/(\d+)$/);
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));
  const nextNum = nums.length ? Math.max(...nums) + 1 : 1;
  return `ADH-${String(nextNum).padStart(2, "0")}`;
}

export default function AdminDashboard({
  products,
  setProducts,
  productsLoading = false,
  productsError = "",
  onRefreshProducts,
  shopInfo,
  setShopInfo,
  onClose,
  initialProducts,
  initialTab = "overview",
  onTabChange,
  navigate: routerNavigate,
}) {
  const [activeTab, setActiveTabState] = useState(initialTab || "overview");

  // Navigation URL synchronization helper
  const navigateUrl = (url, replace = false) => {
    if (routerNavigate) {
      routerNavigate(url, replace);
    } else {
      try {
        if (replace) {
          window.history.replaceState({ path: url }, "", url);
        } else {
          window.history.pushState({ path: url }, "", url);
        }
      } catch (e) { }
    }
  };

  useEffect(() => {
    if (initialTab && initialTab !== activeTab) {
      setActiveTabState(initialTab);
    }
  }, [initialTab]);

  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    if (onTabChange) {
      onTabChange(tab);
    }
  };
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("All"); // 'All' | 'inStock' | 'outOfStock'

  // Orders State (loaded from GET /api/orders)
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [savingProduct, setSavingProduct] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [selectedInvoice, setSelectedInvoice] = useState(null); // order for invoice modal

  const fetchAdminOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const list = await api.getAllOrders();
      setOrders(list);
    } catch (err) {
      setOrdersError(err.message || "Failed to load orders from server.");
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminOrders();
  }, [fetchAdminOrders]);

  // Users / Customers State (loaded from GET /api/users)
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState("");
  const [savingCustomer, setSavingCustomer] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const [newCustomerModal, setNewCustomerModal] = useState(false);
  const [newCustomerData, setNewCustomerData] = useState({
    name: "",
    phone: "",
    email: "",
    businessName: "",
    role: "buyer",
    password: "",
  });

  const fetchAdminUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersError("");
    try {
      const list = await api.getUsers();
      setUsers(list);
    } catch (err) {
      setUsersError(err.message || "Failed to load customers from server.");
    } finally {
      setUsersLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminUsers();
  }, [fetchAdminUsers]);

  // Parse initial route on load / refresh (e.g. /admin/products/new, /admin/products/add, /admin/products/edit/:id)
  const getInitialProductModalState = () => {
    try {
      const p = (window.location.pathname || "").replace(/\/$/, "");
      if (
        p === "/admin/products/new" ||
        p === "/admin/products/add" ||
        p === "/admin/add-product"
      ) {
        const defaultSku = generateNextSku(products);
        return {
          isOpen: true,
          isNew: true,
          formData: {
            id: null,
            code: defaultSku,
            name: "",
            cat: "Najmin",
            fabric: "Najmin (Chiffon)",
            cut: "2.25m",
            price: 499,
            mrp: 799,
            costPerItem: 320,
            status: "Active",
            productType: "Dupatta",
            tags: "Festive, Surat Mill, Sequence",
            barcode: "",
            trackQuantity: true,
            image: "/images/1.jpeg",
            description: "",
            inStock: true,
            variants: [
              {
                id: `${defaultSku}-v1`,
                color: "Rani Pink",
                price: 499,
                stock: 25,
                image: "/images/1.jpeg",
              },
            ],
          },
        };
      }
      if (p.startsWith("/admin/products/edit/")) {
        const editTarget = p.replace(/^\/admin\/products\/edit\/?/, "");
        const prod =
          products &&
          products.find(
            (item) =>
              String(item.id) === editTarget ||
              String(item.code).toLowerCase() === editTarget.toLowerCase()
          );
        if (prod) {
          const existingVariants =
            Array.isArray(prod.variants) && prod.variants.length > 0
              ? prod.variants
              : [
                {
                  id: `${prod.code || prod.id}-v1`,
                  color: prod.color || "Standard",
                  price: Number(prod.price) || 0,
                  stock:
                    prod.stock !== undefined
                      ? Number(prod.stock)
                      : prod.inStock !== false
                        ? 25
                        : 0,
                  image: prod.image || "/images/1.jpeg",
                },
              ];
          const firstPrice = existingVariants[0]?.price || prod.price || 499;
          return {
            isOpen: true,
            isNew: false,
            formData: {
              ...prod,
              cut: prod.cut || "2.25m",
              price: firstPrice,
              mrp: prod.mrp || Number(firstPrice) + 300,
              costPerItem:
                prod.costPerItem !== undefined
                  ? prod.costPerItem
                  : Math.round(Number(firstPrice) * 0.65),
              status: prod.status || (prod.inStock !== false ? "Active" : "Draft"),
              productType: prod.productType || "Dupatta",
              tags: prod.tags || "Festive, Surat Mill",
              barcode: prod.barcode || "",
              trackQuantity: prod.trackQuantity !== undefined ? prod.trackQuantity : true,
              image: existingVariants[0]?.image || prod.image || "/images/1.jpeg",
              inStock: prod.inStock !== false,
              variants: existingVariants.map((v, i) => ({
                id: v.id || `${prod.code || prod.id}-v${i + 1}`,
                color: v.color || "",
                price: v.price !== undefined ? v.price : prod.price || 499,
                stock: v.stock !== undefined ? v.stock : 25,
                image: v.image || prod.image || "/images/1.jpeg",
              })),
            },
          };
        }
      }
    } catch (e) { }
    return {
      isOpen: false,
      isNew: false,
      formData: null,
    };
  };

  const initialModalInfo = getInitialProductModalState();
  const [editingProduct, setEditingProduct] = useState(initialModalInfo.isOpen);
  const [isNew, setIsNew] = useState(initialModalInfo.isNew);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [formData, setFormData] = useState(
    initialModalInfo.formData || {
      code: "",
      name: "",
      cat: "Najmin",
      fabric: "Najmin",
      cut: "2.25m",
      price: 499,
      mrp: 799,
      costPerItem: 320,
      status: "Active",
      productType: "Dupatta",
      tags: "Festive, Surat Mill, Sequence",
      barcode: "",
      trackQuantity: true,
      image: "/images/1.jpeg",
      description: "",
      inStock: true,
      variants: [
        {
          id: "ADH-v1",
          color: "Rani Pink",
          price: 499,
          stock: 25,
          image: "/images/1.jpeg",
        },
      ],
    }
  );

  // Settings Form State
  const [settingsData, setSettingsData] = useState({ ...shopInfo });
  useEffect(() => {
    setSettingsData({ ...shopInfo });
  }, [shopInfo]);

  const [adminSecurityData, setAdminSecurityData] = useState({
    email: "admin@amardeep.in",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  // Sync admin email into security form on load
  useEffect(() => {
    const adminUser = users.find((u) => u.role === "admin");
    if (adminUser) {
      setAdminSecurityData((prev) => ({ ...prev, email: adminUser.email }));
    }
  }, [users]);

  const categories = ["All", ...new Set(products.map((p) => p.cat))];

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    const matchesCat = catFilter === "All" || p.cat === catFilter;
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.code.toLowerCase().includes(search.toLowerCase()) ||
      p.fabric.toLowerCase().includes(search.toLowerCase());
    const matchesStock =
      stockFilter === "All"
        ? true
        : stockFilter === "inStock"
          ? p.inStock !== false
          : p.inStock === false;
    return matchesCat && matchesSearch && matchesStock;
  });

  // Toggle inStock via PUT /api/products/:id
  const handleToggleStock = async (product) => {
    const updatedStockStatus = product.inStock === false ? true : false;
    const nextStock = updatedStockStatus ? Math.max(Number(product.stock) || 0, 25) : 0;
    try {
      const saved = await api.updateProduct(product._id || product.id, {
        stock: nextStock,
        inStock: updatedStockStatus,
        status: updatedStockStatus ? "Active" : "Draft",
      });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? saved : p)));
      showToast(
        `${product.code} marked ${updatedStockStatus ? "In Stock" : "Out of Stock"}`
      );
    } catch (err) {
      showToast(err.message || "Failed to update stock status");
    }
  };

  // Close Product Modal & sync URL
  const handleCloseProductModal = () => {
    setEditingProduct(null);
    navigateUrl("/admin/products");
  };

  // Open Modal for Add Product
  const handleAddNew = (updateUrl = true) => {
    setIsNew(true);
    const defaultSku = generateNextSku(products);
    setFormData({
      id: null,
      code: defaultSku,
      name: "",
      cat: "Najmin",
      fabric: "Najmin (Chiffon)",
      cut: "2.25m",
      price: 499,
      mrp: 799,
      costPerItem: 320,
      status: "Active",
      productType: "Dupatta",
      tags: "Festive, Surat Mill, Sequence",
      barcode: "",
      trackQuantity: true,
      image: "/images/1.jpeg",
      description: "",
      inStock: true,
      variants: [
        {
          id: `${defaultSku}-v1`,
          color: "Rani Pink",
          price: 499,
          stock: 25,
          image: "/images/1.jpeg",
        },
      ],
    });
    setEditingProduct(true);
    if (updateUrl) {
      navigateUrl("/admin/products/new");
    }
  };

  // Open Modal for Edit Product
  const handleEdit = (p, updateUrl = true) => {
    setIsNew(false);
    const existingVariants = Array.isArray(p.variants) && p.variants.length > 0
      ? p.variants
      : [
        {
          id: `${p.code || p.id}-v1`,
          color: p.color || "Standard",
          price: Number(p.price) || 0,
          stock: p.stock !== undefined ? Number(p.stock) : (p.inStock !== false ? 25 : 0),
          image: p.image || "/images/1.jpeg",
        },
      ];

    const firstPrice = existingVariants[0]?.price || p.price || 499;

    setFormData({
      ...p,
      cut: p.cut || "2.25m",
      price: firstPrice,
      mrp: p.mrp || (Number(firstPrice) + 300),
      costPerItem: p.costPerItem !== undefined ? p.costPerItem : Math.round(Number(firstPrice) * 0.65),
      status: p.status || (p.inStock !== false ? "Active" : "Draft"),
      productType: p.productType || "Dupatta",
      tags: p.tags || "Festive, Surat Mill",
      barcode: p.barcode || "",
      trackQuantity: p.trackQuantity !== undefined ? p.trackQuantity : true,
      image: existingVariants[0]?.image || p.image || "/images/1.jpeg",
      inStock: p.inStock !== false,
      variants: existingVariants.map((v, i) => ({
        id: v.id || `${p.code || p.id}-v${i + 1}`,
        color: v.color || "",
        price: v.price !== undefined ? v.price : (p.price || 499),
        stock: v.stock !== undefined ? v.stock : 25,
        image: v.image || p.image || "/images/1.jpeg",
      })),
    });
    setEditingProduct(true);
    if (updateUrl) {
      navigateUrl(`/admin/products/edit/${p.id}`);
    }
  };

  // URL history & browser popstate sync for product modals
  useEffect(() => {
    const handlePop = () => {
      const p = (window.location.pathname || "").replace(/\/$/, "");
      if (
        p === "/admin/products/new" ||
        p === "/admin/products/add" ||
        p === "/admin/add-product"
      ) {
        handleAddNew(false);
      } else if (p.startsWith("/admin/products/edit/")) {
        const editTarget = p.replace(/^\/admin\/products\/edit\/?/, "");
        const prod = products.find(
          (item) =>
            String(item.id) === editTarget ||
            String(item.code).toLowerCase() === editTarget.toLowerCase()
        );
        if (prod) {
          handleEdit(prod, false);
        }
      } else if (p.startsWith("/admin/products") || p === "/admin") {
        setEditingProduct(null);
      }
    };
    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, [products]);

  // Media Drag-and-Drop and File helper
  const handleMediaFileUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      setFormData((prev) => {
        const updatedVariants = prev.variants && prev.variants.length > 0 ? [...prev.variants] : [];
        if (updatedVariants.length > 0) {
          updatedVariants[0] = { ...updatedVariants[0], image: dataUrl };
        }
        return {
          ...prev,
          image: dataUrl,
          variants: updatedVariants,
        };
      });
    };
    reader.readAsDataURL(file);
  };

  // Variant management handlers
  const handleAddVariant = () => {
    const nextIdx = (formData.variants?.length || 0) + 1;
    const newVariant = {
      id: `${formData.code || "ADH"}-v${Date.now()}`,
      color: "",
      price: formData.variants?.[0]?.price || formData.price || 499,
      stock: 25,
      image: formData.variants?.[0]?.image || formData.image || "/images/1.jpeg",
    };
    setFormData((prev) => ({
      ...prev,
      variants: [...(prev.variants || []), newVariant],
    }));
  };

  const handleRemoveVariant = (indexToRemove) => {
    if ((formData.variants?.length || 0) <= 1) {
      alert("At least one variant is required. You cannot delete the only variant.");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleVariantChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...(prev.variants || [])];
      updated[index] = { ...updated[index], [field]: value };
      const nextState = { ...prev, variants: updated };
      if (index === 0) {
        if (field === "price") nextState.price = value;
        if (field === "image") nextState.image = value;
        if (field === "color") nextState.color = value;
      }
      return nextState;
    });
  };

  const handleVariantImageUpload = (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      handleVariantChange(index, "image", event.target.result);
    };
    reader.readAsDataURL(file);
  };

  // Save Add/Edit Product via POST / PUT /api/products
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim()) {
      alert("Please enter product name and item code.");
      return;
    }

    if (!formData.variants || formData.variants.length === 0) {
      alert("Please add at least one product variant.");
      return;
    }

    for (let i = 0; i < formData.variants.length; i++) {
      const v = formData.variants[i];
      if (!v.color || !v.color.trim()) {
        alert(`Please specify a color name for Variant #${i + 1}.`);
        return;
      }
      if (v.price === "" || isNaN(v.price) || Number(v.price) < 0) {
        alert(`Variant #${i + 1} (${v.color}) must have a valid wholesale price.`);
        return;
      }
    }

    const primaryVariant = formData.variants[0];
    const totalStock = formData.variants.reduce((acc, v) => acc + (Number(v.stock) || 0), 0);
    const isActive = (formData.status || "Active") === "Active";

    const apiPayload = {
      code: formData.code.trim().toUpperCase(),
      name: formData.name.trim(),
      category: (formData.cat || formData.category || "Najmin").trim(),
      fabric: (formData.fabric || "").trim(),
      cut: (formData.cut || "2.25m").trim(),
      description: (formData.description || "").trim(),
      status: formData.status || "Active",
      productType: formData.productType || "Dupatta",
      tags: formData.tags || "",
      barcode: formData.barcode || "",
      costPerItem: Number(formData.costPerItem) || 0,
      trackQuantity: formData.trackQuantity !== false,
      variants: formData.variants.map((v, i) => ({
        id: v.id || `${formData.code.trim()}-v${i + 1}`,
        color: v.color.trim(),
        price: Number(v.price) || 0,
        stock: Number(v.stock) || 0,
        image: v.image || formData.image || "/images/1.jpeg",
      })),
      price: Number(primaryVariant.price) || 0,
      color: primaryVariant.color.trim(),
      stock: totalStock,
      inStock: isActive && totalStock > 0,
      image: primaryVariant.image || formData.image || "/images/1.jpeg",
      mrp: Number(formData.mrp) || Number(primaryVariant.price) || 0,
    };

    setSavingProduct(true);
    try {
      if (isNew) {
        const created = await api.createProduct(apiPayload);
        setProducts((prev) => [created, ...prev]);
        showToast(`Added ${created.code} with ${created.variants.length} variant(s) to catalog`);
      } else {
        const targetId = formData._id || formData.id;
        const updatedProduct = await api.updateProduct(targetId, apiPayload);
        setProducts((prev) => prev.map((p) => (p.id === targetId ? updatedProduct : p)));
        showToast(`Updated ${updatedProduct.code} (${updatedProduct.variants.length} variant(s))`);
      }
      handleCloseProductModal();
    } catch (err) {
      alert(err.message || "Failed to save product.");
    } finally {
      setSavingProduct(false);
    }
  };

  // Delete Product via DELETE /api/products/:id
  const handleDeleteProduct = async (id, code) => {
    if (!window.confirm(`Are you sure you want to delete ${code}?`)) return;
    try {
      await api.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast(`Deleted ${code}`);
    } catch (err) {
      showToast(err.message || `Failed to delete ${code}`);
    }
  };

  // Refresh catalog from backend
  const handleResetCatalog = () => {
    if (onRefreshProducts) {
      onRefreshProducts();
      showToast("Catalog refreshed from server.");
    }
  };

  // Update Order Status via PATCH /api/orders/:id/status
  const handleOrderStatusChange = async (order, newStatus) => {
    const targetId = order._id || order.id;
    setUpdatingOrderId(targetId);
    try {
      const updatedOrder = await api.updateOrderStatus(targetId, {
        status: newStatus,
        courier: order.courier || "",
        trackingId: order.trackingId || "",
        expected: order.expected || "",
      });
      setOrders((prev) => prev.map((o) => ((o._id || o.id) === targetId ? updatedOrder : o)));
      showToast(`Order ${updatedOrder.id} status set to "${newStatus}"`);
    } catch (err) {
      showToast(err.message || "Failed to update order status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Update Order tracking field locally before saving to API
  const handleOrderFieldChange = (orderId, field, value) => {
    setOrders((prev) =>
      prev.map((o) => ((o._id || o.id) === orderId ? { ...o, [field]: value } : o))
    );
  };

  const handleSaveOrderTracking = async (order) => {
    const targetId = order._id || order.id;
    setUpdatingOrderId(targetId);
    try {
      const updatedOrder = await api.updateOrderStatus(targetId, {
        status: order.status || "Placed",
        courier: order.courier || "",
        trackingId: order.trackingId || "",
        expected: order.expected || "",
        note: `Tracking updated${order.courier ? ` (${order.courier})` : ""}`,
      });
      setOrders((prev) => prev.map((o) => ((o._id || o.id) === targetId ? updatedOrder : o)));
      showToast(`Tracking details saved for Order ${updatedOrder.id}`);
    } catch (err) {
      showToast(err.message || "Failed to save tracking details");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Delete Order via DELETE /api/orders/:id
  const handleDeleteOrder = async (order) => {
    const targetId = order._id || order.id;
    const displayId = order.id || order.orderNumber || targetId;
    if (!window.confirm(`Delete order ${displayId}? This cannot be undone.`)) return;
    setUpdatingOrderId(targetId);
    try {
      await api.deleteOrder(targetId);
      setOrders((prev) => prev.filter((o) => (o._id || o.id) !== targetId));
      showToast(`Deleted order ${displayId}`);
    } catch (err) {
      showToast(err.message || `Failed to delete order ${displayId}`);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Save Store Settings via PUT /api/settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const saved = await api.updateSettings(settingsData);
      if (saved) {
        setShopInfo((prev) => ({ ...prev, ...saved }));
        setSettingsData((prev) => ({ ...prev, ...saved }));
        try {
          localStorage.setItem("adh_shop_info", JSON.stringify(saved));
        } catch { }
      }
      showToast("Store configuration saved to database");
    } catch (err) {
      showToast(err.message || "Failed to save store settings");
    } finally {
      setSavingSettings(false);
    }
  };

  // Update Admin Password & Email via PATCH /api/auth/password (never stored in localStorage)
  const handleSaveAdminSecurity = async (e) => {
    e.preventDefault();
    if (!adminSecurityData.currentPassword) {
      showToast("Please enter your current password.");
      return;
    }
    if (!adminSecurityData.newPassword || adminSecurityData.newPassword.length < 6) {
      showToast("New password must be at least 6 characters.");
      return;
    }
    if (adminSecurityData.newPassword !== adminSecurityData.confirmPassword) {
      showToast("New passwords do not match. Please re-enter.");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await api.changePassword({
        currentPassword: adminSecurityData.currentPassword,
        newPassword: adminSecurityData.newPassword,
        email: adminSecurityData.email.trim() || undefined,
      });
      if (res?.user) {
        const token = getAuthToken();
        if (token) setAuthSession(token, sanitizeUser(res.user));
        setUsers((prev) =>
          prev.map((u) => (u.id === res.user.id ? sanitizeUser(res.user) : u))
        );
      }
      setAdminSecurityData((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
      showToast("Admin password updated securely");
    } catch (err) {
      showToast(err.message || "Failed to update password");
    } finally {
      setSavingPassword(false);
    }
  };

  // Add Customer via POST /api/users
  const handleAddCustomer = async (e) => {
    e.preventDefault();
    if (!newCustomerData.name.trim() || (!newCustomerData.phone.trim() && !newCustomerData.email.trim())) {
      alert("Name and phone or email are required.");
      return;
    }
    if (!newCustomerData.password || newCustomerData.password.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    setSavingCustomer(true);
    try {
      const created = await api.createUser({
        name: newCustomerData.name.trim(),
        phone: newCustomerData.phone.trim() || undefined,
        email: newCustomerData.email.trim() || undefined,
        businessName: newCustomerData.businessName.trim() || "Retail Boutique",
        role: newCustomerData.role || "buyer",
        password: newCustomerData.password,
      });
      setUsers((prev) => [created, ...prev]);
      setNewCustomerModal(false);
      setNewCustomerData({
        name: "",
        phone: "",
        email: "",
        businessName: "",
        role: "buyer",
        password: "",
      });
      showToast(`Registered buyer "${created.name}"`);
    } catch (err) {
      alert(err.message || "Failed to register customer.");
    } finally {
      setSavingCustomer(false);
    }
  };

  // Delete Customer via DELETE /api/users/:id
  const handleDeleteCustomer = async (userId, userName) => {
    if (!window.confirm(`Remove customer ${userName}?`)) return;
    try {
      await api.deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      showToast(`Removed customer ${userName}`);
    } catch (err) {
      showToast(err.message || `Failed to remove ${userName}`);
    }
  };

  // Summary Metrics
  const totalItems = products.length;
  const inStockCount = products.filter((p) => p.inStock !== false).length;
  const outOfStockCount = totalItems - inStockCount;
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "New" || o.status === "Payment Received").length;
  const totalOrderValue = orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const totalCustomers = users.filter((u) => u.role !== "admin").length;

  // Margin & Profit calculation for Shopify product modal
  const priceNum = Number(formData.price) || 0;
  const mrpNum = Number(formData.mrp) || 0;
  const costNum = Number(formData.costPerItem) || 0;
  const profitNum = priceNum > costNum ? priceNum - costNum : 0;
  const marginPct = priceNum > 0 ? Math.round((profitNum / priceNum) * 100) : 0;
  const savingAmount = mrpNum > priceNum ? mrpNum - priceNum : 0;
  const discountPct = mrpNum > 0 ? Math.round((savingAmount / mrpNum) * 100) : 0;

  return (
    <div className="admin-container">
      <style>{adminCss}</style>

      {/* Admin Header */}
      <header className="admin-header">
        <div className="admin-brand" onClick={onClose} style={{ cursor: "pointer" }} title="Back to Storefront">
          <img src="/logo.jpg" alt="Logo" className="admin-logo" />
          <div>
            <h2>Amardeep Admin Dashboard</h2>
            <p>Wholesale Portal & Operations Management</p>
          </div>
        </div>
        <div className="admin-header-actions">
          <button className="btn-exit" onClick={onClose}>
            ← Back to Storefront
          </button>
        </div>
      </header>

      {/* Toast Alert */}
      {toast && <div className="admin-toast">{toast}</div>}

      <div className="admin-layout">
        {/* Navigation Sidebar */}
        <aside className="admin-sidebar">
          <button
            className={`admin-nav-item ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <IconQuality size={16} color="#C8963E" /> Dashboard Overview
            </span>
          </button>
          <button
            className={`admin-nav-item ${activeTab === "products" ? "active" : ""}`}
            onClick={() => setActiveTab("products")}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <IconPackage size={16} color="#C8963E" /> Products & Stock ({totalItems})
            </span>
          </button>
          <button
            className={`admin-nav-item ${activeTab === "orders" ? "active" : ""}`}
            onClick={() => setActiveTab("orders")}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <IconOrders size={16} color="#C8963E" /> Orders & Inquiries ({orders.length})
            </span>
            {pendingOrders > 0 && <span className="nav-badge">{pendingOrders}</span>}
          </button>
          <button
            className={`admin-nav-item ${activeTab === "customers" ? "active" : ""}`}
            onClick={() => setActiveTab("customers")}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <IconUsers size={16} color="#C8963E" /> Customers Directory ({users.length})
            </span>
          </button>
          <button
            className={`admin-nav-item ${activeTab === "settings" ? "active" : ""}`}
            onClick={() => setActiveTab("settings")}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <IconSettings size={16} color="#C8963E" /> Settings & Security
            </span>
          </button>

          <div className="sidebar-footer">
            <button className="btn-reset" onClick={handleResetCatalog}>
              ↺ Reset Products Catalog
            </button>
            <div className="admin-badge">Admin Mode Active</div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="admin-main">
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="admin-panel overview-panel-upgraded">
              {/* Merchant Store Header */}
              <div className="overview-hero-card">
                <div className="ohc-left">
                  <div className="ohc-avatar-ring">
                    <img src="/logo.jpg" alt="Logo" style={{ width: "34px", height: "34px", borderRadius: "6px", objectFit: "cover" }} />
                  </div>
                  <div className="ohc-text">
                    <h2>Amardeep Dupatta House · Merchant Portal</h2>
                    <p>Kashi Market, Ring Road, Surat · Catalog, Inquiries & Stock Management</p>
                  </div>
                </div>

                <div className="ohc-actions">
                  <button className="btn-hero-primary" onClick={handleAddNew}>
                    <IconSparkle size={14} color="#ffffff" />
                    <span>Add New Dupatta</span>
                  </button>
                  <button className="btn-hero-glass" onClick={() => setActiveTab("orders")}>
                    <IconOrders size={14} color="#0D1A44" />
                    <span>Inquiries ({orders.length})</span>
                  </button>
                  <button className="btn-hero-ghost" onClick={onClose} title="Open customer storefront">
                    <span>View Storefront</span>
                    <span className="btn-arrow">↗</span>
                  </button>
                </div>
              </div>

              {/* KPI Cards Grid */}
              <div className="stats-grid-upgraded">
                <div className="stat-card-luxury" onClick={() => setActiveTab("products")}>
                  <div className="scl-top">
                    <span className="stat-label-luxury">Catalog Designs</span>
                    <div className="stat-icon-luxury">
                      <IconPackage size={18} color="#0D1A44" />
                    </div>
                  </div>
                  <strong className="stat-val-luxury">{totalItems} Dupattas</strong>
                  <small className="scl-sub-metric">
                    {inStockCount} in stock · {outOfStockCount > 0 ? `${outOfStockCount} out of stock` : "All active in store"}
                  </small>
                </div>

                <div className="stat-card-luxury" onClick={() => setActiveTab("orders")}>
                  <div className="scl-top">
                    <span className="stat-label-luxury">Inquiries & Orders</span>
                    <div className="stat-icon-luxury">
                      <IconOrders size={18} color="#0D1A44" />
                    </div>
                  </div>
                  <strong className="stat-val-luxury">{totalOrders} Orders</strong>
                  <small className="scl-sub-metric">
                    {pendingOrders > 0 ? `${pendingOrders} need confirmation · ` : ""}{totalOrders - pendingOrders} fulfilled
                  </small>
                </div>

                <div className="stat-card-luxury" onClick={() => setActiveTab("orders")}>
                  <div className="scl-top">
                    <span className="stat-label-luxury">Total Inquiry Volume</span>
                    <div className="stat-icon-luxury">
                      <IconCash size={18} color="#0D1A44" />
                    </div>
                  </div>
                  <strong className="stat-val-luxury">₹{totalOrderValue.toLocaleString("en-IN")}</strong>
                  <small className="scl-sub-metric">
                    Avg ₹{Math.round(totalOrderValue / (totalOrders || 1))} per wholesale order
                  </small>
                </div>

                <div className="stat-card-luxury" onClick={() => setActiveTab("customers")}>
                  <div className="scl-top">
                    <span className="stat-label-luxury">Wholesale Buyers</span>
                    <div className="stat-icon-luxury">
                      <IconUsers size={18} color="#0D1A44" />
                    </div>
                  </div>
                  <strong className="stat-val-luxury">{totalCustomers} Boutiques</strong>
                  <small className="scl-sub-metric">
                    Registered retail boutique & trade accounts
                  </small>
                </div>
              </div>

              {/* Order Status Pipeline */}
              <div className="pipeline-funnel-card">
                <div className="pfc-head">
                  <span className="pfc-title">Order Status Pipeline</span>
                  <span className="pfc-note">Current status of customer inquiries from Surat showroom</span>
                </div>
                <div className="pfc-steps-row">
                  <div className={`pfc-step ${orders.filter(o => o.status === "New").length > 0 ? "active" : ""}`}>
                    <div className="step-circle step-new">
                      <span style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", background: "#F59E0B" }}></span>
                    </div>
                    <div className="step-meta">
                      <b>New Inquiry</b>
                      <span>{orders.filter(o => o.status === "New").length} orders</span>
                    </div>
                  </div>
                  <span className="step-arrow">→</span>
                  <div className={`pfc-step ${orders.filter(o => o.status === "Payment Received").length > 0 ? "active" : ""}`}>
                    <div className="step-circle step-paid">
                      <IconCard size={15} color="#3B82F6" />
                    </div>
                    <div className="step-meta">
                      <b>Payment Confirmed</b>
                      <span>{orders.filter(o => o.status === "Payment Received").length} orders</span>
                    </div>
                  </div>
                  <span className="step-arrow">→</span>
                  <div className={`pfc-step ${orders.filter(o => o.status === "Dispatched").length > 0 ? "active" : ""}`}>
                    <div className="step-circle step-dispatch">
                      <IconTruck size={15} color="#8B5CF6" />
                    </div>
                    <div className="step-meta">
                      <b>Dispatched (Transport)</b>
                      <span>{orders.filter(o => o.status === "Dispatched").length} orders</span>
                    </div>
                  </div>
                  <span className="step-arrow">→</span>
                  <div className={`pfc-step ${orders.filter(o => o.status === "Completed").length > 0 ? "active" : ""}`}>
                    <div className="step-circle step-complete">
                      <IconCheck size={15} color="#10B981" />
                    </div>
                    <div className="step-meta">
                      <b>Delivered / Completed</b>
                      <span>{orders.filter(o => o.status === "Completed").length} orders</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Split Row: Recent Inquiries Table (Left) + Quick Controls Widgets (Right) */}
              <div className="overview-split-upgraded">
                {/* Left: Recent Inquiries Table */}
                <div className="overview-card-panel inquiries-panel">
                  <div className="ocp-header">
                    <div>
                      <h4>Recent WhatsApp Inquiries & Orders</h4>
                      <p>Latest customer inquiries captured from website</p>
                    </div>
                    <button className="ocp-link-action" onClick={() => setActiveTab("orders")}>
                      View All Orders ({orders.length}) →
                    </button>
                  </div>

                  <div className="table-responsive">
                    <table className="luxury-mini-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer Details</th>
                          <th>Items</th>
                          <th>Bill Value</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ordersLoading ? (
                          <tr>
                            <td colSpan="6" className="empty-table">
                              Loading orders...
                            </td>
                          </tr>
                        ) : ordersError ? (
                          <tr>
                            <td colSpan="6" className="empty-table" style={{ color: "#991B1B" }}>
                              <div>{ordersError}</div>
                              <button
                                type="button"
                                className="btn-primary"
                                style={{ marginTop: "8px" }}
                                onClick={fetchAdminOrders}
                              >
                                Retry
                              </button>
                            </td>
                          </tr>
                        ) : orders.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="empty-table">
                              No orders placed yet.
                            </td>
                          </tr>
                        ) : (
                          orders.slice(0, 5).map((o) => {
                          const initials = (o.customerName || "GB")
                            .split(" ")
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase();
                          return (
                            <tr key={o.id}>
                              <td>
                                <span className="mini-order-badge">{o.id}</span>
                                <small className="mini-date-sub">{o.date}</small>
                              </td>
                              <td>
                                <div className="mini-customer-cell">
                                  <div className="cust-avatar-badge">{initials}</div>
                                  <div className="cust-names-stack">
                                    <b className="c-name">{o.customerName}</b>
                                    <span className="c-phone" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                      <IconPhone size={12} color="#C8963E" /> {o.customerPhone}
                                    </span>
                                    {o.businessName && (
                                      <small className="c-biz" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                        <IconBuilding size={11} color="#888" /> {o.businessName}
                                      </small>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td>
                                <div className="mini-items-cell">
                                  <span className="items-qty-pill">{o.totalItems} pcs</span>
                                  <div className="mini-item-codes">
                                    {o.items?.slice(0, 2).map((it, idx) => (
                                      <span key={idx} className="item-mini-tag">[{it.code}]</span>
                                    ))}
                                    {(o.items?.length || 0) > 2 && (
                                      <span className="item-more-tag">+{o.items.length - 2}</span>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td>
                                <b className="mini-amount-tag">₹{Number(o.totalAmount).toLocaleString("en-IN")}</b>
                              </td>
                              <td>
                                <span className={`status-pill ${o.status.toLowerCase().replace(/\s+/g, "-")}`}>
                                  ● {o.status}
                                </span>
                              </td>
                              <td>
                                <div className="mini-actions-row">
                                  <a
                                    href={`https://wa.me/${o.customerPhone}?text=Hello%20${encodeURIComponent(o.customerName)},%20regarding%20your%20order%20${o.id}%20at%20Amardeep%20Dupatta%20House...`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn-mini-whatsapp"
                                    title="Open WhatsApp chat with buyer"
                                  >
                                    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.711 1.457h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                    </svg>
                                    <span>Chat</span>
                                  </a>
                                  <button
                                    type="button"
                                    className="btn-mini-invoice"
                                    onClick={() => setSelectedInvoice(o)}
                                    title="View & Print Packing Slip"
                                  >
                                    <IconFile size={14} color="#C8963E" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Right: Store Quick Controls & CRM Widgets */}
                <div className="overview-card-panel controls-panel">
                  <div className="ocp-header">
                    <div>
                      <h4>Store Quick Controls</h4>
                      <p>Operational shortcuts & logistics</p>
                    </div>
                  </div>

                  <div className="luxury-quick-controls">
                    {/* Stock Health Widget */}
                    <div className="lqc-card" onClick={() => setActiveTab("products")}>
                      <div className="lqc-icon bg-amber-soft">
                        <IconTag size={18} color="#D97706" />
                      </div>
                      <div className="lqc-body">
                        <div className="lqc-title-row">
                          <b>Catalog & Stock Health</b>
                          <span className="lqc-badge-pill green">{inStockCount}/{totalItems} Active</span>
                        </div>
                        <p>{outOfStockCount > 0 ? `${outOfStockCount} items currently marked Out of Stock` : "All 15 dupatta designs ready for dispatch"}</p>
                        <span className="lqc-link">Manage inventory stock →</span>
                      </div>
                    </div>

                    {/* Admin Security Widget */}
                    <div className="lqc-card" onClick={() => setActiveTab("settings")}>
                      <div className="lqc-icon bg-navy-soft">
                        <IconLock size={18} color="#2563EB" />
                      </div>
                      <div className="lqc-body">
                        <div className="lqc-title-row">
                          <b>Admin Access Security</b>
                          <span className="lqc-badge-pill blue">Protected</span>
                        </div>
                        <p>Login ID: <b>{adminSecurityData.email}</b></p>
                        <span className="lqc-link">Update admin password →</span>
                      </div>
                    </div>

                    {/* Wholesale CRM Widget */}
                    <div className="lqc-card" onClick={() => setActiveTab("customers")}>
                      <div className="lqc-icon bg-purple-soft">
                        <IconUsers size={18} color="#8B5CF6" />
                      </div>
                      <div className="lqc-body">
                        <div className="lqc-title-row">
                          <b>B2B Customer Directory</b>
                          <span className="lqc-badge-pill purple">{totalCustomers} Boutiques</span>
                        </div>
                        <p>View verified retail buyers, shops & WhatsApp contacts</p>
                        <span className="lqc-link">Open customer directory →</span>
                      </div>
                    </div>

                    {/* Logistics Widget */}
                    <div className="lqc-card logistics-widget">
                      <div className="lqc-icon bg-green-soft">
                        <IconTruck size={18} color="#059669" />
                      </div>
                      <div className="lqc-body">
                        <div className="lqc-title-row">
                          <b>Surat Logistics Hub</b>
                          <span className="lqc-badge-pill green">Active</span>
                        </div>
                        <p>Showroom: Kashi Vishwanath Textile Market, Surat</p>
                        <small className="logistics-note">VRL Transport · Patel Roadways · Speed Post</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS & STOCK */}
          {activeTab === "products" && (
            <div className="admin-panel">
              <div className="panel-topbar">
                <div className="search-filter-box">
                  <input
                    type="text"
                    placeholder="Search by code (e.g. ADH-01), name or fabric..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="admin-input search-input"
                  />
                  <select
                    value={catFilter}
                    onChange={(e) => setCatFilter(e.target.value)}
                    className="admin-select"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c === "All" ? "All Categories" : c}
                      </option>
                    ))}
                  </select>
                  <select
                    value={stockFilter}
                    onChange={(e) => setStockFilter(e.target.value)}
                    className="admin-select"
                  >
                    <option value="All">All Stock Status</option>
                    <option value="inStock">In Stock Only</option>
                    <option value="outOfStock">Out of Stock Only</option>
                  </select>
                </div>
                <button className="btn-primary" onClick={handleAddNew}>
                  + Add New Dupatta
                </button>
              </div>

              {/* Products Table */}
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Code</th>
                      <th>Dupatta Name</th>
                      <th>Fabric</th>
                      <th>Price</th>
                      <th>MRP</th>
                      <th>Stock Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productsLoading ? (
                      <tr>
                        <td colSpan="8" className="empty-table">
                          Loading products from server...
                        </td>
                      </tr>
                    ) : productsError ? (
                      <tr>
                        <td colSpan="8" className="empty-table" style={{ color: "#991B1B" }}>
                          <div>{productsError}</div>
                          {onRefreshProducts && (
                            <button
                              type="button"
                              className="btn-primary"
                              style={{ marginTop: "10px" }}
                              onClick={onRefreshProducts}
                            >
                              Retry
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="empty-table">
                          No dupattas match your filter.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((p) => {
                        const inStock = p.inStock !== false;
                        return (
                          <tr key={p.id}>
                            <td>
                              <img src={p.image} alt={p.name} className="table-img" />
                            </td>
                            <td>
                              <span className="code-pill">{p.code}</span>
                            </td>
                            <td>
                              <div className="product-title-cell">
                                <strong>{p.name}</strong>
                                <small>{p.cut} · {p.description}</small>
                              </div>
                            </td>
                            <td>
                              <span className="fabric-pill">{p.fabric}</span>
                            </td>
                            <td>
                              <b className="price-tag">₹{p.price}</b>
                            </td>
                            <td>
                              <s className="mrp-tag">₹{p.mrp}</s>
                            </td>
                            <td>
                              <button
                                type="button"
                                className={`stock-toggle-btn ${inStock ? "in-stock" : "out-stock"}`}
                                onClick={() => handleToggleStock(p)}
                                title="Click to toggle Stock Status"
                              >
                                {inStock ? "In Stock" : "Out of Stock"}
                              </button>
                            </td>
                            <td>
                              <div className="action-buttons">
                                <button
                                  className="btn-edit"
                                  onClick={() => handleEdit(p)}
                                  title="Edit Product"
                                >
                                  Edit
                                </button>
                                <button
                                  className="btn-delete"
                                  onClick={() => handleDeleteProduct(p.id, p.code)}
                                  title="Delete Product"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ORDERS & INQUIRIES */}
          {activeTab === "orders" && (
            <div className="admin-panel">
              <div className="panel-topbar">
                <div className="order-filters">
                  <span className="filter-label">Filter:</span>
                  {[
                    { key: "All", label: "All", count: orders.length },
                    { key: "Placed", label: "Placed", count: orders.filter((o) => o.status === "Placed" || o.status === "New").length },
                    { key: "Packed", label: "Packed", count: orders.filter((o) => o.status === "Packed" || o.status === "Payment Received").length },
                    { key: "Shipped", label: "Shipped", count: orders.filter((o) => o.status === "Shipped" || o.status === "Dispatched").length },
                    { key: "Out for delivery", label: "Out for Delivery", count: orders.filter((o) => o.status === "Out for delivery").length },
                    { key: "Delivered", label: "Delivered", count: orders.filter((o) => o.status === "Delivered" || o.status === "Completed").length },
                    { key: "Cancelled", label: "Cancelled", count: orders.filter((o) => o.status === "Cancelled").length },
                  ].map((st) => (
                    <button
                      key={st.key}
                      className={`filter-btn ${orderStatusFilter === st.key ? "active" : ""}`}
                      onClick={() => setOrderStatusFilter(st.key)}
                    >
                      <span>{st.label}</span>
                      <span className="filter-count-chip">{st.count}</span>
                    </button>
                  ))}
                </div>
                <div className="order-top-summary">
                  <b>{orders.length} Inquiries</b> ·
                  <span style={{ color: "#C8963E", marginLeft: 6, fontWeight: 700 }}>
                    ₹{orders.reduce((s, o) => s + Number(o.totalAmount || 0), 0).toLocaleString("en-IN")} Total
                  </span>
                </div>
              </div>

              <div className="table-responsive">
                <table className="admin-table orders-admin-table">
                  <thead>
                    <tr>
                      <th style={{ width: "125px", minWidth: "125px" }}>Order ID</th>
                      <th style={{ width: "135px", minWidth: "135px" }}>Date & Time</th>
                      <th style={{ width: "230px", minWidth: "230px" }}>Customer / Boutique</th>
                      <th style={{ minWidth: "220px" }}>Ordered Items</th>
                      <th style={{ width: "120px", minWidth: "120px" }}>Total Value</th>
                      <th style={{ width: "280px", minWidth: "280px" }}>Fulfillment & Tracking</th>
                      <th style={{ width: "210px", minWidth: "210px" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordersLoading ? (
                      <tr>
                        <td colSpan="7" className="empty-table">
                          Loading orders from server...
                        </td>
                      </tr>
                    ) : ordersError ? (
                      <tr>
                        <td colSpan="7" className="empty-table" style={{ color: "#991B1B" }}>
                          <div>{ordersError}</div>
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ marginTop: "10px" }}
                            onClick={fetchAdminOrders}
                          >
                            Retry
                          </button>
                        </td>
                      </tr>
                    ) : orders.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="empty-table">
                          No orders placed yet.
                        </td>
                      </tr>
                    ) : (
                      orders
                      .filter((o) => {
                        if (orderStatusFilter === "All") return true;
                        if (orderStatusFilter === "Placed") return o.status === "Placed" || o.status === "New";
                        if (orderStatusFilter === "Packed") return o.status === "Packed" || o.status === "Payment Received";
                        if (orderStatusFilter === "Shipped") return o.status === "Shipped" || o.status === "Dispatched";
                        if (orderStatusFilter === "Delivered") return o.status === "Delivered" || o.status === "Completed";
                        return o.status === orderStatusFilter;
                      })
                      .map((o) => {
                        const orderKey = o._id || o.id;
                        const initials = (o.customerName || "GB")
                          .split(" ")
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase();

                        const dateParts = (o.date || "").split(",");
                        const datePrimary = dateParts[0] || o.date;
                        const timeSecondary = dateParts[1] ? dateParts[1].trim() : "";

                        return (
                          <tr key={orderKey}>
                            <td>
                              <span className="order-id-pill">{o.id}</span>
                            </td>
                            <td>
                              <div className="order-date-stack">
                                <span className="od-date">{datePrimary}</span>
                                {timeSecondary && (
                                  <small className="od-time" style={{ display: "inline-flex", alignItems: "center", gap: "3px" }}>
                                    <IconClock size={11} color="#888" /> {timeSecondary}
                                  </small>
                                )}
                              </div>
                            </td>
                            <td>
                              <div className="order-customer-stack">
                                <div className="cust-avatar-badge">{initials}</div>
                                <div className="cust-meta">
                                  <strong className="c-name">{o.customerName}</strong>
                                  <a href={`tel:${o.customerPhone}`} className="c-phone" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                    <IconPhone size={12} color="#C8963E" /> {o.customerPhone}
                                  </a>
                                  {o.businessName && (
                                    <span className="c-biz" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                      <IconBuilding size={11} color="#888" /> {o.businessName}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td>
                              <div className="order-items-clean">
                                <span className="items-count-badge" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                  <IconTag size={12} color="#C8963E" /> {o.totalItems} Dupattas
                                </span>
                                <div className="items-list-pills">
                                  {o.items?.map((it, idx) => (
                                    <div key={idx} className="item-row-pill">
                                      <span className="item-qty-tag">{it.qty}x</span>
                                      <span className="item-code-chip">[{it.code}]</span>
                                      <span className="item-title-text">{it.name}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </td>
                            <td>
                              <div className="order-val-col">
                                <strong className="order-val-main">
                                  ₹{Number(o.totalAmount || 0).toLocaleString("en-IN")}
                                </strong>
                                <small className="order-val-sub">Gross Billed</small>
                              </div>
                            </td>
                            <td>
                              <div className="order-fulfillment-box">
                                {/* Status Selector (5 valid backend statuses) */}
                                <div className="fulfillment-status-row">
                                  <label className="fulfillment-label">STATUS</label>
                                  <select
                                    value={o.status}
                                    disabled={updatingOrderId === (o._id || o.id)}
                                    onChange={(e) => handleOrderStatusChange(o, e.target.value)}
                                    className={`status-select ${o.status.toLowerCase().replace(/\s+/g, "-")}`}
                                  >
                                    <option value="Placed">Placed</option>
                                    <option value="Packed">Packed</option>
                                    <option value="Shipped">Shipped</option>
                                    <option value="Out for delivery">Out for delivery</option>
                                    <option value="Delivered">Delivered</option>
                                  </select>
                                </div>

                                {/* Tracking & Logistics inputs */}
                                <div className="fulfillment-tracking-card">
                                  <div className="tracking-input-row">
                                    <span className="tracking-input-icon">🚚</span>
                                    <input
                                      type="text"
                                      placeholder="Courier (e.g. Bluedart)"
                                      value={o.courier || ""}
                                      onChange={(e) => handleOrderFieldChange(o._id || o.id, "courier", e.target.value)}
                                      className="fulfillment-input"
                                      title="Courier Partner"
                                    />
                                  </div>
                                  <div className="tracking-input-row">
                                    <span className="tracking-input-icon">🔖</span>
                                    <input
                                      type="text"
                                      placeholder="Tracking / AWB Number"
                                      value={o.trackingId || ""}
                                      onChange={(e) => handleOrderFieldChange(o._id || o.id, "trackingId", e.target.value)}
                                      className="fulfillment-input"
                                      title="Tracking / AWB Number"
                                    />
                                  </div>
                                  <div className="tracking-input-row">
                                    <span className="tracking-input-icon">📅</span>
                                    <input
                                      type="text"
                                      placeholder="Expected (e.g. 04 Dec)"
                                      value={o.expected || ""}
                                      onChange={(e) => handleOrderFieldChange(o._id || o.id, "expected", e.target.value)}
                                      className="fulfillment-input"
                                      title="Expected Delivery Date"
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleSaveOrderTracking(o)}
                                    disabled={updatingOrderId === (o._id || o.id)}
                                    style={{
                                      marginTop: "2px",
                                      padding: "5px 8px",
                                      fontSize: "11px",
                                      fontWeight: 600,
                                      borderRadius: "5px",
                                      border: "1px solid #CBD5E1",
                                      background: "#1C1917",
                                      color: "#FFFFFF",
                                      cursor: "pointer",
                                    }}
                                  >
                                    {updatingOrderId === (o._id || o.id) ? "Saving..." : "Save Tracking"}
                                  </button>
                                </div>
                              </div>
                            </td>
                            <td>
                              <div className="action-buttons-pro">
                                <a
                                  href={`https://wa.me/${o.customerPhone}?text=Hello%20${encodeURIComponent(o.customerName)},%20regarding%20your%20order%20${o.id}%20at%20Amardeep%20Dupatta%20House...`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="action-btn-whatsapp-pro"
                                  title="Chat with buyer on WhatsApp"
                                >
                                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.711 1.457h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                  </svg>
                                  <span>WhatsApp</span>
                                </a>
                                <button
                                  type="button"
                                  className="btn-invoice-pro"
                                  onClick={() => setSelectedInvoice(o)}
                                  title="View & Print Packing Slip / Invoice"
                                >
                                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                    <polyline points="10 9 9 9 8 9"></polyline>
                                  </svg>
                                  <span>Invoice</span>
                                </button>
                                <button
                                  type="button"
                                  className="btn-delete-pro"
                                  disabled={updatingOrderId === (o._id || o.id)}
                                  onClick={() => handleDeleteOrder(o)}
                                  title="Delete Order"
                                >
                                  ✕
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: CUSTOMERS DIRECTORY */}
          {activeTab === "customers" && (
            <div className="admin-panel">
              <div className="panel-topbar">
                <div className="search-filter-box">
                  <input
                    type="text"
                    placeholder="Search buyers by name, phone or boutique..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    className="admin-input search-input"
                  />
                </div>
                <button className="btn-primary" type="button" onClick={() => setNewCustomerModal(true)}>
                  + Register New Buyer
                </button>
              </div>

              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Customer Name</th>
                      <th>Boutique / Business</th>
                      <th>Mobile / WhatsApp</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersLoading ? (
                      <tr>
                        <td colSpan="6" className="empty-table">
                          Loading customers from server...
                        </td>
                      </tr>
                    ) : usersError ? (
                      <tr>
                        <td colSpan="6" className="empty-table" style={{ color: "#991B1B" }}>
                          <div>{usersError}</div>
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ marginTop: "10px" }}
                            onClick={fetchAdminUsers}
                          >
                            Retry
                          </button>
                        </td>
                      </tr>
                    ) : users.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="empty-table">
                          No registered customers yet.
                        </td>
                      </tr>
                    ) : (
                      users
                        .filter((u) => {
                          const q = customerSearch.toLowerCase();
                          return (
                            (u.name || "").toLowerCase().includes(q) ||
                            (u.phone && u.phone.includes(q)) ||
                            (u.email && u.email.toLowerCase().includes(q)) ||
                            (u.businessName && u.businessName.toLowerCase().includes(q))
                          );
                        })
                        .map((u) => (
                          <tr key={u.id}>
                            <td>
                              <b>{u.name}</b>
                            </td>
                            <td>
                              <span>{u.businessName || "Retail Boutique"}</span>
                            </td>
                            <td>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                                <IconPhone size={13} color="#C8963E" />
                                <b>{u.phone || "N/A"}</b>
                              </span>
                            </td>
                            <td>
                              <small>{u.email || "—"}</small>
                            </td>
                            <td>
                              <span className={`role-pill ${u.role}`}>
                                {u.role === "admin" ? "Admin" : "Wholesale Buyer"}
                              </span>
                            </td>
                            <td>
                              <div className="action-buttons-pro">
                                {u.phone && (
                                  <a
                                    href={`https://wa.me/${u.phone}?text=Hello%20${encodeURIComponent(u.name)},%20greetings%20from%20Amardeep%20Dupatta%20House,%20Surat!`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="action-btn-whatsapp-pro"
                                    title="Chat on WhatsApp"
                                  >
                                    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.711 1.457h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                    </svg>
                                    <span>Chat</span>
                                  </a>
                                )}
                                {u.role !== "admin" && (
                                  <button
                                    type="button"
                                    className="btn-delete"
                                    onClick={() => handleDeleteCustomer(u.id, u.name)}
                                    title="Delete Customer"
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: STORE SETTINGS & SECURITY */}
          {activeTab === "settings" && (
            <div className="admin-panel">
              {/* Part 1: Shop Configuration */}
              <h3 className="section-title">Store Configuration</h3>
              <form onSubmit={handleSaveSettings} className="admin-form">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Shop Name</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={settingsData.name || ""}
                      onChange={(e) =>
                        setSettingsData({ ...settingsData, name: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Official Slogan / Tagline</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={settingsData.slogan || ""}
                      onChange={(e) =>
                        setSettingsData({ ...settingsData, slogan: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>WhatsApp Order Number (e.g. 919998350609)</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={settingsData.whatsapp || ""}
                      onChange={(e) =>
                        setSettingsData({ ...settingsData, whatsapp: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Display Phone Number</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={settingsData.phoneDisplay || ""}
                      onChange={(e) =>
                        setSettingsData({ ...settingsData, phoneDisplay: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>GSTIN Number</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={settingsData.gstin || ""}
                      onChange={(e) =>
                        setSettingsData({ ...settingsData, gstin: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Official Email</label>
                    <input
                      type="email"
                      className="admin-input"
                      value={settingsData.email || ""}
                      onChange={(e) =>
                        setSettingsData({ ...settingsData, email: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Shop Showroom Address</label>
                    <textarea
                      className="admin-textarea"
                      rows="3"
                      value={settingsData.address || ""}
                      onChange={(e) =>
                        setSettingsData({ ...settingsData, address: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn-primary" disabled={savingSettings}>
                    {savingSettings ? "Saving..." : "Save Store Information"}
                  </button>
                </div>
              </form>

              {/* Part 2: Admin Security & Password */}
              <div className="security-section">
                <h3 className="section-title" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <IconLock size={18} color="#C8963E" /> Admin Account Security
                </h3>
                <p className="section-subtitle">
                  Update your admin sign-in email and password securely in MongoDB.
                </p>
                <form onSubmit={handleSaveAdminSecurity} className="admin-form">
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Admin Login Email</label>
                      <input
                        type="email"
                        className="admin-input"
                        value={adminSecurityData.email}
                        onChange={(e) =>
                          setAdminSecurityData({ ...adminSecurityData, email: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Current Password *</label>
                      <input
                        type="password"
                        placeholder="Enter current password"
                        className="admin-input"
                        value={adminSecurityData.currentPassword}
                        onChange={(e) =>
                          setAdminSecurityData({ ...adminSecurityData, currentPassword: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>New Password *</label>
                      <input
                        type="password"
                        placeholder="At least 6 characters"
                        className="admin-input"
                        value={adminSecurityData.newPassword}
                        onChange={(e) =>
                          setAdminSecurityData({ ...adminSecurityData, newPassword: e.target.value })
                        }
                        minLength={6}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Confirm New Password *</label>
                      <input
                        type="password"
                        placeholder="Confirm new password"
                        className="admin-input"
                        value={adminSecurityData.confirmPassword}
                        onChange={(e) =>
                          setAdminSecurityData({ ...adminSecurityData, confirmPassword: e.target.value })
                        }
                        minLength={6}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="btn-primary" disabled={savingPassword}>
                      {savingPassword ? "Updating..." : "Update Admin Password"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* =========================================================================
          SHOPIFY-STYLE ADD / EDIT PRODUCT MODAL
          ========================================================================= */}
      {editingProduct && (
        <div className="luxury-modal-backdrop" onClick={handleCloseProductModal}>
          <div
            className="luxury-modal-card product-modal-card shopify-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <form onSubmit={handleSaveProduct} className="shopify-product-form">
              {/* Top Action Bar (Shopify style) */}
              <div className="shopify-top-bar">
                <div className="shopify-top-left">
                  <button
                    type="button"
                    className="shopify-header-back-btn"
                    onClick={handleCloseProductModal}
                    title="Back to products"
                  >
                    ←
                  </button>
                  <div className="shopify-title-meta">
                    <div className="shopify-breadcrumb">
                      <span>Products</span>
                      <span className="shopify-bread-sep">/</span>
                      <span className="shopify-bread-curr">
                        {isNew ? "Add product" : (formData.name || formData.code)}
                      </span>
                    </div>
                    <div className="shopify-heading-row">
                      <h2 className="shopify-main-title">
                        {isNew ? "Add product" : `Edit product · ${formData.name || formData.code}`}
                      </h2>
                      <span
                        className={`shopify-status-pill ${formData.status === "Active" ? "pill-active" : "pill-draft"
                          }`}
                      >
                        ● {formData.status || "Active"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shopify-top-actions">
                  <button
                    type="button"
                    className="shopify-btn-discard"
                    onClick={handleCloseProductModal}
                  >
                    Discard
                  </button>
                  <button type="submit" className="shopify-btn-save" disabled={savingProduct}>
                    {savingProduct ? "Saving..." : "Save"}
                  </button>
                  <button
                    type="button"
                    className="shopify-modal-close"
                    onClick={handleCloseProductModal}
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Scrollable Shopify Content Body */}
              <div className="shopify-modal-body">
                <div className="shopify-grid-layout">
                  {/* ================= LEFT COLUMN (LARGE) ================= */}
                  <div className="shopify-main-col">
                    {/* 1. Title & Description Card */}
                    <div className="shopify-card">
                      <div className="shopify-form-group">
                        <label className="shopify-label">Title *</label>
                        <input
                          type="text"
                          className="shopify-input shopify-input-title"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="e.g. Najmin Royal Sequence Strips Dupatta"
                          required
                        />
                      </div>

                      <div className="shopify-form-group" style={{ marginBottom: 0 }}>
                        <label className="shopify-label">Description</label>
                        <textarea
                          className="shopify-textarea"
                          rows="4"
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          placeholder="Describe the dupatta weave, zari embellishment, borders, fabric feel, and wholesale packaging notes..."
                        />
                      </div>
                    </div>

                    {/* 2. Media Card (Upload, Drag-and-Drop, Preview) */}
                    <div className="shopify-card">
                      <div className="shopify-card-header">
                        <h4 className="shopify-card-title">Media</h4>
                        <span className="shopify-card-subtitle">
                          Add photos for wholesale catalog display and buyer zoom preview
                        </span>
                      </div>

                      {/* Drag-and-Drop Zone */}
                      <div
                        className={`shopify-dropzone ${isDraggingOver ? "dropzone-active" : ""}`}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingOver(true);
                        }}
                        onDragLeave={(e) => {
                          e.preventDefault();
                          setIsDraggingOver(false);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDraggingOver(false);
                          const file = e.dataTransfer.files?.[0];
                          if (file) handleMediaFileUpload(file);
                        }}
                      >
                        <div className="dropzone-inner">
                          <div className="dropzone-icon-wrap">
                            <IconSparkle size={22} color="#7A1C2E" />
                          </div>
                          <div className="dropzone-text">
                            <strong>Drag and drop image here</strong>
                            <span>Supports PNG, JPG, WEBP from your computer</span>
                          </div>
                          <div className="dropzone-actions">
                            <label className="shopify-btn-upload">
                              <span>Add file</span>
                              <input
                                type="file"
                                accept="image/*"
                                style={{ display: "none" }}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleMediaFileUpload(file);
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Preset Catalog Library Quick Selector */}
                      <div className="shopify-media-presets">
                        <span className="preset-label">Quick select from catalog store images:</span>
                        <div className="preset-thumbnails-row">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((num) => {
                            const imgPath = `/images/${num}.jpeg`;
                            const isSelected = formData.image === imgPath;
                            return (
                              <button
                                type="button"
                                key={num}
                                className={`preset-thumb-btn ${isSelected ? "selected" : ""}`}
                                onClick={() => {
                                  setFormData((prev) => {
                                    const updatedVariants = prev.variants && prev.variants.length > 0 ? [...prev.variants] : [];
                                    if (updatedVariants.length > 0) {
                                      updatedVariants[0] = { ...updatedVariants[0], image: imgPath };
                                    }
                                    return { ...prev, image: imgPath, variants: updatedVariants };
                                  });
                                }}
                                title={`Select /images/${num}.jpeg`}
                              >
                                <img src={imgPath} alt={`Preset ${num}`} onError={(e) => { e.target.src = "/logo.jpg"; }} />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Remote URL fallback input */}
                      <div className="shopify-form-group" style={{ marginTop: "14px", marginBottom: "16px" }}>
                        <label className="shopify-label" style={{ fontSize: "12px", color: "#6d7175" }}>
                          Or enter image URL path:
                        </label>
                        <input
                          type="text"
                          className="shopify-input"
                          value={formData.image}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData((prev) => {
                              const updatedVariants = prev.variants && prev.variants.length > 0 ? [...prev.variants] : [];
                              if (updatedVariants.length > 0) {
                                updatedVariants[0] = { ...updatedVariants[0], image: val };
                              }
                              return { ...prev, image: val, variants: updatedVariants };
                            });
                          }}
                          placeholder="/images/1.jpeg or https://..."
                        />
                      </div>

                      {/* Media Preview Gallery */}
                      <div className="shopify-media-gallery">
                        <div className="media-preview-card primary-preview">
                          <img
                            src={formData.image || "/images/1.jpeg"}
                            alt="Primary preview"
                            onError={(e) => { e.target.src = "/logo.jpg"; }}
                          />
                          <span className="media-badge">Primary Media</span>
                        </div>
                        {(formData.variants || []).map((v, i) => (
                          <div key={v.id || i} className="media-preview-card">
                            <img
                              src={v.image || "/images/1.jpeg"}
                              alt={v.color || `Variant ${i + 1}`}
                              onError={(e) => { e.target.src = "/logo.jpg"; }}
                            />
                            <span className="media-badge variant-badge">
                              {v.color || `Var #${i + 1}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 3. Pricing Card (Price, Compare-at, Cost per item) */}
                    <div className="shopify-card">
                      <div className="shopify-card-header">
                        <h4 className="shopify-card-title">Pricing</h4>
                      </div>

                      <div className="shopify-pricing-grid">
                        <div className="shopify-form-group">
                          <label className="shopify-label">Wholesale Price (₹) *</label>
                          <div className="shopify-currency-wrap">
                            <span className="shopify-curr">₹</span>
                            <input
                              type="number"
                              className="shopify-input shopify-price-input"
                              value={formData.price}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setFormData((prev) => {
                                  const updatedVariants = prev.variants && prev.variants.length > 0 ? [...prev.variants] : [];
                                  if (updatedVariants.length > 0) {
                                    updatedVariants[0] = { ...updatedVariants[0], price: val };
                                  }
                                  return { ...prev, price: val, variants: updatedVariants };
                                });
                              }}
                              placeholder="499"
                              required
                            />
                          </div>
                        </div>

                        <div className="shopify-form-group">
                          <label className="shopify-label">Compare-at price (MRP ₹)</label>
                          <div className="shopify-currency-wrap">
                            <span className="shopify-curr">₹</span>
                            <input
                              type="number"
                              className="shopify-input"
                              value={formData.mrp}
                              onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                              placeholder="799"
                            />
                          </div>
                        </div>

                        <div className="shopify-form-group">
                          <label className="shopify-label">Cost per item (₹)</label>
                          <div className="shopify-currency-wrap">
                            <span className="shopify-curr">₹</span>
                            <input
                              type="number"
                              className="shopify-input"
                              value={formData.costPerItem}
                              onChange={(e) => setFormData({ ...formData, costPerItem: e.target.value })}
                              placeholder="320"
                            />
                          </div>
                          <span className="shopify-input-hint">Customers won't see this</span>
                        </div>
                      </div>

                      {/* Profit and Margin Analysis Strip */}
                      <div className="shopify-margin-bar">
                        <div className="margin-col">
                          <span className="margin-metric-lbl">Profit</span>
                          <strong className="margin-metric-val">₹{profitNum}</strong>
                        </div>
                        <div className="margin-sep"></div>
                        <div className="margin-col">
                          <span className="margin-metric-lbl">Margin</span>
                          <strong className="margin-metric-val margin-green">{marginPct}%</strong>
                        </div>
                        <div className="margin-sep"></div>
                        <div className="margin-col">
                          <span className="margin-metric-lbl">Buyer Discount</span>
                          <strong className="margin-metric-val">{discountPct}% OFF</strong>
                          <span className="margin-metric-sub">Saves ₹{savingAmount} vs MRP</span>
                        </div>
                      </div>
                    </div>

                    {/* 4. Inventory Card (SKU, Quantity, Barcode, Track Qty) */}
                    <div className="shopify-card">
                      <div className="shopify-card-header">
                        <h4 className="shopify-card-title">Inventory</h4>
                      </div>

                      <div className="shopify-grid-2">
                        <div className="shopify-form-group">
                          <label className="shopify-label">SKU (Stock Keeping Unit) *</label>
                          <input
                            type="text"
                            className="shopify-input uppercase"
                            value={formData.code}
                            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                            placeholder="e.g. ADH-18"
                            required
                          />
                        </div>

                        <div className="shopify-form-group">
                          <label className="shopify-label">Barcode (ISBN, UPC, GTIN, etc.)</label>
                          <input
                            type="text"
                            className="shopify-input"
                            value={formData.barcode}
                            onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                            placeholder="e.g. 8901234567890"
                          />
                        </div>
                      </div>

                      <div className="shopify-checkbox-row">
                        <label className="shopify-custom-checkbox">
                          <input
                            type="checkbox"
                            checked={formData.trackQuantity !== false}
                            onChange={(e) => setFormData({ ...formData, trackQuantity: e.target.checked })}
                          />
                          <span className="checkbox-indicator"></span>
                          <span className="checkbox-text">Track quantity</span>
                        </label>
                      </div>

                      <div className="shopify-stock-summary">
                        <div className="stock-summary-left">
                          <span className="stock-label">Total Warehouse Inventory:</span>
                          <strong className="stock-count">
                            {(formData.variants || []).reduce((acc, v) => acc + (Number(v.stock) || 0), 0)} pcs available
                          </strong>
                        </div>
                        <span className={`stock-status-pill ${(formData.variants || []).reduce((acc, v) => acc + (Number(v.stock) || 0), 0) > 0 ? "in-stock" : "out-of-stock"}`}>
                          {(formData.variants || []).reduce((acc, v) => acc + (Number(v.stock) || 0), 0) > 0 ? "In Stock" : "Out of Stock"}
                        </span>
                      </div>
                    </div>

                    {/* 5. Variants Card (Size/Cut, Color, Price, Stock, Image) */}
                    <div className="shopify-card">
                      <div className="shopify-card-header shopify-flex-between">
                        <div>
                          <h4 className="shopify-card-title">Variants</h4>
                          <span className="shopify-card-subtitle">
                            Manage sizes, colors, individual variant prices, and warehouse counts
                          </span>
                        </div>
                        <button
                          type="button"
                          className="shopify-btn-add-variant"
                          onClick={handleAddVariant}
                        >
                          + Add variant
                        </button>
                      </div>

                      {/* Shared Option: Size / Cut Length */}
                      <div className="shopify-form-group" style={{ maxWidth: "280px", marginBottom: "20px" }}>
                        <label className="shopify-label">Size / Cut Length Standard</label>
                        <input
                          type="text"
                          className="shopify-input"
                          value={formData.cut}
                          onChange={(e) => setFormData({ ...formData, cut: e.target.value })}
                          placeholder="e.g. 2.25m Full Standard"
                        />
                      </div>

                      {/* Dynamic Variant Rows */}
                      <div className="shopify-variants-list">
                        {(formData.variants || []).map((v, index) => (
                          <div key={v.id || index} className="shopify-variant-item">
                            <div className="variant-item-top">
                              <div className="variant-item-title">
                                <span className="variant-number">#{index + 1}</span>
                                <strong className="variant-name">{v.color ? v.color : "Untitled Color"}</strong>
                              </div>
                              {formData.variants.length > 1 ? (
                                <button
                                  type="button"
                                  className="shopify-variant-remove"
                                  onClick={() => handleRemoveVariant(index)}
                                  title="Delete variant"
                                >
                                  Remove
                                </button>
                              ) : (
                                <span className="variant-required-pill">Required (Min 1)</span>
                              )}
                            </div>

                            <div className="shopify-variant-fields">
                              {/* Color */}
                              <div className="shopify-form-group">
                                <label className="shopify-label">Color Shade *</label>
                                <input
                                  type="text"
                                  className="shopify-input"
                                  value={v.color}
                                  onChange={(e) => handleVariantChange(index, "color", e.target.value)}
                                  placeholder="e.g. Rani Pink, Royal Navy"
                                  required
                                />
                              </div>

                              {/* Price */}
                              <div className="shopify-form-group">
                                <label className="shopify-label">Price (₹) *</label>
                                <div className="shopify-currency-wrap">
                                  <span className="shopify-curr">₹</span>
                                  <input
                                    type="number"
                                    className="shopify-input"
                                    value={v.price}
                                    onChange={(e) => handleVariantChange(index, "price", e.target.value)}
                                    placeholder="499"
                                    required
                                  />
                                </div>
                              </div>

                              {/* Stock */}
                              <div className="shopify-form-group">
                                <label className="shopify-label">Available (pcs) *</label>
                                <input
                                  type="number"
                                  min="0"
                                  className="shopify-input"
                                  value={v.stock}
                                  onChange={(e) => handleVariantChange(index, "stock", e.target.value)}
                                  placeholder="25"
                                  required
                                />
                              </div>

                              {/* Image */}
                              <div className="shopify-form-group variant-image-block">
                                <label className="shopify-label">Variant Photo</label>
                                <div className="variant-img-uploader">
                                  <div className="variant-img-thumb">
                                    <img
                                      src={v.image || "/images/1.jpeg"}
                                      alt={v.color || "Variant"}
                                      onError={(e) => { e.target.src = "/logo.jpg"; }}
                                    />
                                  </div>
                                  <div className="variant-img-controls">
                                    <input
                                      type="text"
                                      className="shopify-input variant-url-input"
                                      value={v.image}
                                      onChange={(e) => handleVariantChange(index, "image", e.target.value)}
                                      placeholder="/images/1.jpeg"
                                    />
                                    <label className="shopify-btn-mini-upload">
                                      <span>Upload</span>
                                      <input
                                        type="file"
                                        accept="image/*"
                                        style={{ display: "none" }}
                                        onChange={(e) => handleVariantImageUpload(index, e)}
                                      />
                                    </label>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* ================= RIGHT COLUMN (NARROW) ================= */}
                  <div className="shopify-side-col">
                    {/* 1. Status Card (Active / Draft) */}
                    <div className="shopify-card">
                      <div className="shopify-card-header">
                        <h4 className="shopify-card-title">Status</h4>
                      </div>

                      <div className="shopify-form-group">
                        <select
                          className="shopify-select"
                          value={formData.status || "Active"}
                          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        >
                          <option value="Active">Active</option>
                          <option value="Draft">Draft</option>
                        </select>
                      </div>

                      <p className="shopify-status-hint">
                        {formData.status === "Active"
                          ? "Active products are visible to wholesale buyers in the store catalog and can be added to cart."
                          : "Draft products are saved but hidden from the wholesale catalog."}
                      </p>

                      <div className="shopify-checkbox-row" style={{ marginTop: "16px", paddingTop: "14px", borderTop: "1px solid #e1e3e5" }}>
                        <label className="shopify-custom-checkbox">
                          <input
                            type="checkbox"
                            checked={formData.inStock}
                            onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                          />
                          <span className="checkbox-indicator"></span>
                          <span className="checkbox-text">In stock availability</span>
                        </label>
                      </div>
                    </div>

                    {/* 2. Product Organization Card */}
                    <div className="shopify-card">
                      <div className="shopify-card-header">
                        <h4 className="shopify-card-title">Product organization</h4>
                      </div>

                      {/* Product Type */}
                      <div className="shopify-form-group">
                        <label className="shopify-label">Product type</label>
                        <input
                          type="text"
                          className="shopify-input"
                          value={formData.productType || "Dupatta"}
                          onChange={(e) => setFormData({ ...formData, productType: e.target.value })}
                          placeholder="e.g. Dupatta, Stole, Scarf"
                        />
                      </div>

                      {/* Collection */}
                      <div className="shopify-form-group">
                        <label className="shopify-label">Collection</label>
                        <select
                          className="shopify-select"
                          value={formData.cat}
                          onChange={(e) => setFormData({ ...formData, cat: e.target.value })}
                        >
                          <option value="Najmin">Najmin Collection</option>
                          <option value="Cotton">Pure Cotton / Mulmul</option>
                          <option value="Chinon">Chinon Silk</option>
                          <option value="Kota Doria">Kota Doria</option>
                          <option value="Banarasi">Banarasi Silk</option>
                          <option value="Phulkari">Phulkari Heritage</option>
                          <option value="Bandhani">Bandhani & Ombre</option>
                        </select>
                      </div>

                      {/* Fabric Specification */}
                      <div className="shopify-form-group">
                        <label className="shopify-label">Fabric Specification</label>
                        <input
                          type="text"
                          className="shopify-input"
                          value={formData.fabric}
                          onChange={(e) => setFormData({ ...formData, fabric: e.target.value })}
                          placeholder="e.g. Najmin (Chiffon Soft Weave)"
                        />
                      </div>

                      {/* Vendor */}
                      <div className="shopify-form-group">
                        <label className="shopify-label">Vendor</label>
                        <input
                          type="text"
                          className="shopify-input shopify-readonly"
                          value="Amardeep Dupatta House (Surat)"
                          readOnly
                        />
                      </div>

                      {/* Tags */}
                      <div className="shopify-form-group" style={{ marginBottom: 0 }}>
                        <label className="shopify-label">Tags</label>
                        <input
                          type="text"
                          className="shopify-input"
                          value={formData.tags || ""}
                          onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                          placeholder="Festive, Surat Mill, Sequence..."
                        />

                        {/* Interactive Tag Chips */}
                        <div className="shopify-tag-chips">
                          {(formData.tags || "")
                            .split(",")
                            .map((t) => t.trim())
                            .filter(Boolean)
                            .map((tag, idx) => (
                              <span key={idx} className="shopify-tag-pill">
                                {tag}
                                <button
                                  type="button"
                                  className="tag-remove-x"
                                  onClick={() => {
                                    const allTags = (formData.tags || "")
                                      .split(",")
                                      .map((t) => t.trim())
                                      .filter(Boolean);
                                    const filtered = allTags.filter((_, i) => i !== idx);
                                    setFormData({ ...formData, tags: filtered.join(", ") });
                                  }}
                                >
                                  ✕
                                </button>
                              </span>
                            ))}
                        </div>

                        {/* Suggested Tags Quick Add */}
                        <div className="shopify-suggested-tags">
                          <span className="suggested-label">Suggested:</span>
                          {["Festive", "Surat Mill", "Sequence", "Bridal", "Pure Silk", "4-Side Lace"].map((st) => (
                            <button
                              type="button"
                              key={st}
                              className="suggested-tag-btn"
                              onClick={() => {
                                const current = (formData.tags || "").split(",").map((t) => t.trim()).filter(Boolean);
                                if (!current.includes(st)) {
                                  const updated = [...current, st].join(", ");
                                  setFormData({ ...formData, tags: updated });
                                }
                              }}
                            >
                              + {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Sticky Action Footer */}
              <div className="shopify-bottom-bar">
                <button
                  type="button"
                  className="shopify-btn-discard"
                  onClick={handleCloseProductModal}
                >
                  Discard
                </button>
                <button type="submit" className="shopify-btn-save">
                  {isNew ? "Save Product" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          UPGRADED MODAL 2: INVOICE / PACKING SLIP DISPATCH MEMO
          ========================================================================= */}
      {selectedInvoice && (
        <div className="luxury-modal-backdrop" onClick={() => setSelectedInvoice(null)}>
          <div className="luxury-modal-card invoice-modal-container" onClick={(e) => e.stopPropagation()}>
            {/* Top Toolbar */}
            <div className="invoice-toolbar-bar">
              <div className="it-left">
                <span className="it-badge">DOCUMENT PREVIEW</span>
                <span className="it-title">Surat Wholesale Dispatch Memo · {selectedInvoice.id}</span>
              </div>
              <div className="it-actions">
                <button
                  type="button"
                  className="btn-print-luxury"
                  onClick={() => window.print()}
                  title="Print this invoice or save as PDF"
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    <IconPrinter size={15} color="currentColor" /> Print Dispatch Memo
                  </span>
                </button>
                <button
                  type="button"
                  className="luxury-modal-close"
                  onClick={() => setSelectedInvoice(null)}
                  aria-label="Close invoice"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Printable Paper Document */}
            <div className="luxury-invoice-paper" id="printable-invoice">
              {/* Paper Watermark and Brand Top */}
              <div className="inv-paper-header">
                <div className="inv-company-block">
                  <img src="/logo.jpg" alt="Logo" className="inv-company-logo" />
                  <div>
                    <h1 className="inv-firm-name">AMARDEEP DUPATTA HOUSE</h1>
                    <p className="inv-firm-sub">MANUFACTURER & EXPORTER OF EXCLUSIVE DESIGNER DUPATTAS</p>
                    <div className="inv-firm-details">
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                        <IconPin size={13} color="#C8963E" /> {shopInfo.address || "Kashi Vishwanath Textile Market, Surat"}
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                        <IconPhone size={13} color="#C8963E" /> {shopInfo.phoneDisplay} · WhatsApp: +{shopInfo.whatsapp}
                      </span>
                      <span>GSTIN: <b>{shopInfo.gstin || "24AABCA1234F1Z5"}</b> · Surat Trade Hub</span>
                    </div>
                  </div>
                </div>

                <div className="inv-doc-meta-card">
                  <div className="meta-badge-top">TAX INVOICE / MEMO</div>
                  <table className="inv-meta-subtable">
                    <tbody>
                      <tr>
                        <td>Memo No:</td>
                        <td><b>{selectedInvoice.id}</b></td>
                      </tr>
                      <tr>
                        <td>Date:</td>
                        <td>{selectedInvoice.date}</td>
                      </tr>
                      <tr>
                        <td>Status:</td>
                        <td>
                          <span className={`status-pill ${selectedInvoice.status.toLowerCase().replace(/\s+/g, "-")}`}>
                            {selectedInvoice.status}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>Transporter:</td>
                        <td><b>VRL / Speed Post</b></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Buyer & Consignee 2-Box Strip */}
              <div className="inv-parties-row">
                <div className="inv-party-card">
                  <span className="party-card-title">CONSIGNEE / BILLED TO:</span>
                  <h3 className="party-name">{selectedInvoice.customerName}</h3>
                  {selectedInvoice.businessName && (
                    <div className="party-biz" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                      <IconBuilding size={13} color="#666" /> {selectedInvoice.businessName}
                    </div>
                  )}
                  <div className="party-phone" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    <IconPhone size={13} color="#666" /> Mobile: {selectedInvoice.customerPhone}
                  </div>
                  <div className="party-place" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    <IconPin size={13} color="#666" /> Delivery: Customer Handover / Transport Hub
                  </div>
                </div>

                <div className="inv-party-card delivery-details-card">
                  <span className="party-card-title">DISPATCH & ORDER NOTES:</span>
                  <p className="party-notes-content">
                    {selectedInvoice.notes || "Standard wholesale packing in waterproof parcel lots."}
                  </p>
                  <div className="party-policy-note">
                    ✓ All pieces quality inspected at Surat warehouse prior to parcel sealing.
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <table className="inv-luxury-table">
                <thead>
                  <tr>
                    <th style={{ width: "5%" }}>#</th>
                    <th style={{ width: "15%" }}>Item Code</th>
                    <th style={{ width: "40%" }}>Description of Goods</th>
                    <th style={{ width: "15%" }}>Fabric / Cut</th>
                    <th style={{ width: "10%" }} className="text-center">Qty (Pcs)</th>
                    <th style={{ width: "15%" }} className="text-right">Rate (₹)</th>
                    <th style={{ width: "15%" }} className="text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice.items?.map((it, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td>
                        <span className="inv-code-pill">{it.code}</span>
                      </td>
                      <td>
                        <strong>{it.name}</strong>
                      </td>
                      <td>
                        <span>{it.fabric || "Surat Mill"} · {it.cut || "2.25m"}</span>
                      </td>
                      <td className="text-center">
                        <b>{it.qty}</b>
                      </td>
                      <td className="text-right">₹{it.price}</td>
                      <td className="text-right">
                        <b>₹{it.price * it.qty}</b>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="tfoot-totals-row">
                    <td colSpan="4" className="text-left">
                      <b>TOTAL PACKED PIECES: {selectedInvoice.totalItems} PCS</b>
                    </td>
                    <td colSpan="2" className="text-right">
                      <b>GRAND TOTAL VALUE:</b>
                    </td>
                    <td className="text-right inv-grand-total">
                      ₹{Number(selectedInvoice.totalAmount).toLocaleString("en-IN")}
                    </td>
                  </tr>
                </tfoot>
              </table>

              {/* Footer Terms & Signatory */}
              <div className="inv-paper-footer">
                <div className="inv-terms-block">
                  <b>Terms & Conditions of Wholesale Supply:</b>
                  <ol>
                    <li>Goods dispatched directly from manufacturer showroom at Surat.</li>
                    <li>Transport loss or transit damage covered as per carrier insurance policy.</li>
                    <li>Payment terms: Advance UPI / Net Banking or Approved B2B Khata terms.</li>
                  </ol>
                </div>

                <div className="inv-signature-block">
                  <div className="inv-stamp-circle">AMARDEEP DUPATTA HOUSE · SURAT</div>
                  <p className="inv-sign-caption">For Amardeep Dupatta House</p>
                  <div className="inv-sign-line"></div>
                  <b className="inv-sign-auth">Authorized Signatory</b>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          UPGRADED MODAL 3: REGISTER NEW WHOLESALE BUYER
          ========================================================================= */}
      {newCustomerModal && (
        <div className="luxury-modal-backdrop" onClick={() => setNewCustomerModal(false)}>
          <div className="luxury-modal-card customer-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="luxury-modal-header">
              <div className="lm-title-wrap">
                <span className="lm-badge-pill" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                  <IconUsers size={14} color="#C8963E" /> B2B Wholesale CRM
                </span>
                <h3>Register Wholesale Buyer Account</h3>
                <p>Add verified retail boutiques and trade buyers to your verified customer directory.</p>
              </div>
              <button
                type="button"
                className="luxury-modal-close"
                onClick={() => setNewCustomerModal(false)}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCustomer} className="luxury-modal-body">
              <div className="modal-sections-stack">
                <div className="modal-form-section">
                  <div className="form-grid-duo">
                    <div className="form-group full-width">
                      <label>Full Customer Name *</label>
                      <div className="input-with-icon">
                        <span className="input-icon">
                          <IconUser size={15} color="#888" />
                        </span>
                        <input
                          type="text"
                          className="luxury-input"
                          value={newCustomerData.name}
                          onChange={(e) => setNewCustomerData({ ...newCustomerData, name: e.target.value })}
                          placeholder="e.g. Meenakshi Sundaram"
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>WhatsApp / Mobile Number *</label>
                      <div className="input-with-icon">
                        <span className="input-icon">
                          <IconPhone size={15} color="#888" />
                        </span>
                        <input
                          type="tel"
                          className="luxury-input"
                          value={newCustomerData.phone}
                          onChange={(e) => setNewCustomerData({ ...newCustomerData, phone: e.target.value })}
                          placeholder="e.g. 9876543210"
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Email Address</label>
                      <div className="input-with-icon">
                        <span className="input-icon">
                          <IconMail size={15} color="#888" />
                        </span>
                        <input
                          type="email"
                          className="luxury-input"
                          value={newCustomerData.email}
                          onChange={(e) => setNewCustomerData({ ...newCustomerData, email: e.target.value })}
                          placeholder="e.g. meenakshi@boutique.com"
                        />
                      </div>
                    </div>

                    <div className="form-group full-width">
                      <label>Boutique / Store Business Name</label>
                      <div className="input-with-icon">
                        <span className="input-icon">
                          <IconBuilding size={15} color="#888" />
                        </span>
                        <input
                          type="text"
                          className="luxury-input"
                          value={newCustomerData.businessName}
                          onChange={(e) => setNewCustomerData({ ...newCustomerData, businessName: e.target.value })}
                          placeholder="e.g. Meenakshi Designer Sarees & Boutique"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Account Role Classification</label>
                      <select
                        className="luxury-select"
                        value={newCustomerData.role}
                        onChange={(e) => setNewCustomerData({ ...newCustomerData, role: e.target.value })}
                      >
                        <option value="buyer">Wholesale Buyer / Retail Boutique</option>
                        <option value="admin">Store Administrator</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Account Password *</label>
                      <div className="input-with-icon">
                        <span className="input-icon">
                          <IconLock size={15} color="#888" />
                        </span>
                        <input
                          type="password"
                          className="luxury-input"
                          value={newCustomerData.password}
                          onChange={(e) => setNewCustomerData({ ...newCustomerData, password: e.target.value })}
                          placeholder="Min 6 characters"
                          minLength={6}
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="luxury-modal-footer">
                <button
                  type="button"
                  className="btn-luxury-cancel"
                  onClick={() => setNewCustomerModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-luxury-submit" disabled={savingCustomer}>
                  {savingCustomer ? "Registering..." : "+ Register Buyer Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const adminCss = `
.admin-container {
  font-family: 'Montserrat', system-ui, sans-serif;
  background: #f4f6fa;
  min-height: 100vh;
  color: #1a1a2e;
  box-sizing: border-box;
}
.admin-container *, .admin-container *::before, .admin-container *::after {
  box-sizing: border-box;
}

.admin-header {
  background: #1C1917;
  color: #ffffff;
  padding: 10px 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid #C8963E;
  box-shadow: 0 4px 16px rgba(0,0,0,0.12);
  position: sticky;
  top: 0;
  z-index: 100;
}
.admin-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.admin-logo {
  height: 38px;
  background: #fff;
  border-radius: 6px;
  padding: 2px;
}
.admin-brand h2 {
  font-size: 16px;
  margin: 0;
  font-weight: 700;
  letter-spacing: 0.3px;
}
.admin-brand p {
  margin: 0;
  font-size: 10px;
  color: #E8B455;
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.btn-exit {
  background: #C8963E;
  color: #1C1917;
  border: none;
  padding: 7px 16px;
  border-radius: 4px;
  font-weight: 700;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-exit:hover {
  background: #E8B455;
  transform: translateY(-1px);
}

.admin-toast {
  position: fixed;
  top: 70px;
  right: 22px;
  background: #10B981;
  color: #ffffff;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 13px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.2);
  z-index: 9999;
}

.admin-layout {
  display: flex;
  min-height: calc(100vh - 60px);
}

/* Sidebar - Compact & sleek (220px instead of 260px) */
.admin-sidebar {
  width: 220px;
  flex-shrink: 0;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  padding: 16px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.admin-nav-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 9px 12px;
  border-radius: 7px;
  border: none;
  background: transparent;
  color: #4b5563;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s;
}
.admin-nav-item:hover {
  background: #f1f5f9;
  color: #7A1C2E;
}
.admin-nav-item.active {
  background: #7A1C2E;
  color: #ffffff;
  font-weight: 700;
}
.nav-badge {
  background: #E8B455;
  color: #1C1917;
  font-size: 10.5px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;
}

.sidebar-footer {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 16px;
  border-top: 1px solid #e2e8f0;
}
.btn-reset {
  background: #fee2e2;
  color: #b91c1c;
  border: 1px solid #fca5a5;
  padding: 7px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}
.admin-badge {
  text-align: center;
  font-size: 10.5px;
  color: #94a3b8;
  font-weight: 600;
}

/* Main Area - Proportional & balanced for 100% zoom */
.admin-main {
  flex: 1;
  min-width: 0;
  padding: 18px 22px;
  overflow-y: auto;
}
.admin-panel {
  background: #ffffff;
  border-radius: 12px;
  padding: 18px 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.03);
  border: 1px solid #e2e8f0;
}

.section-title {
  margin: 0 0 4px;
  font-size: 18px;
  color: #1C1917;
}
.section-subtitle {
  margin: 0 0 16px;
  font-size: 12px;
  color: #64748b;
}

/* Overview Styles - Proportional Luxury Executive Dashboard */
.overview-panel-upgraded {
  background: #ffffff;
  border-radius: 12px;
  padding: 18px 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.03);
  border: 1px solid #e2e8f0;
}

/* Merchant Header */
.overview-hero-card {
  background: #ffffff;
  border-radius: 8px;
  padding: 16px 20px;
  color: #1C1917;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  border: 1px solid #e2e8f0;
  margin-bottom: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
.ohc-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.ohc-avatar-ring {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  background: #FDF8F0;
  border: 1px solid #E8B455;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}
.ohc-text h2 {
  margin: 0 0 2px;
  font-size: 17px;
  font-weight: 700;
  color: #1C1917;
}
.ohc-text p {
  margin: 0;
  font-size: 12px;
  color: #64748b;
}
.ohc-actions {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}
.btn-hero-primary {
  background: #1C1917;
  color: #ffffff;
  border: none;
  padding: 8px 14px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.15s;
}
.btn-hero-primary:hover {
  background: #7A1C2E;
}
.btn-hero-glass {
  background: #f8fafc;
  color: #1C1917;
  border: 1px solid #cbd5e1;
  padding: 8px 13px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.15s;
}
.btn-hero-glass:hover {
  background: #f1f5f9;
}
.btn-hero-ghost {
  background: transparent;
  color: #64748b;
  border: 1px solid #cbd5e1;
  padding: 8px 12px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: all 0.15s;
}
.btn-hero-ghost:hover {
  color: #1C1917;
  border-color: #94a3b8;
}

/* Merchant 4-Card KPI Grid */
.stats-grid-upgraded {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
@media (max-width: 1080px) {
  .stats-grid-upgraded {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 580px) {
  .stats-grid-upgraded {
    grid-template-columns: 1fr;
  }
}

.stat-card-luxury {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 14px 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.stat-card-luxury:hover {
  border-color: #cbd5e1;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.05);
}

.scl-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.stat-icon-luxury {
  width: 30px;
  height: 30px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
  border: 1px solid #f1f5f9;
  flex-shrink: 0;
}

.stat-label-luxury {
  display: block;
  font-size: 12px;
  color: #64748b;
  font-weight: 600;
}
.stat-val-luxury {
  display: block;
  font-size: 22px;
  font-weight: 700;
  color: #1C1917;
  margin: 0 0 6px;
  letter-spacing: -0.3px;
}
.scl-sub-metric {
  display: block;
  font-size: 11px;
  color: #64748b;
  font-weight: 500;
  line-height: 1.3;
}

/* Wholesale Order Pipeline Funnel Bar */
.pipeline-funnel-card {
  background: #FAF8F5;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 18px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
}
.pfc-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  flex-wrap: wrap;
  gap: 6px;
}
.pfc-title {
  font-size: 12px;
  font-weight: 600;
  color: #0A1332;
  letter-spacing: 0.3px;
}
.pfc-note {
  font-size: 11px;
  color: #64748b;
}
.pfc-steps-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  overflow-x: auto;
  padding: 2px 0;
}
.pfc-step {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  flex: 1;
  min-width: 0;
  transition: all 0.2s;
}
.pfc-step.active {
  border-color: #C8963E;
  background: #fffdf9;
  box-shadow: 0 3px 10px rgba(200, 150, 62, 0.1);
}
.step-circle {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  background: #f1f5f9;
  flex-shrink: 0;
}
.step-meta b {
  display: block;
  font-size: 11px;
  color: #0A1332;
  font-weight: 700;
  white-space: nowrap;
}
.step-meta span {
  font-size: 10px;
  color: #64748b;
  white-space: nowrap;
}
.step-arrow {
  color: #cbd5e1;
  font-weight: 600;
  font-size: 12px;
}

/* Split Columns Layout */
.overview-split-upgraded {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}
@media (max-width: 1080px) {
  .overview-split-upgraded {
    grid-template-columns: 1fr;
  }
}

.overview-card-panel {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px 18px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.02);
  min-width: 0;
}
.ocp-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f1f5f9;
  flex-wrap: wrap;
  gap: 6px;
}
.ocp-header h4 {
  margin: 0;
  font-size: 14.5px;
  font-weight: 600;
  color: #0A1332;
}
.ocp-header p {
  margin: 2px 0 0;
  font-size: 11px;
  color: #64748b;
}
.ocp-link-action {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #7A1C2E;
  font-weight: 700;
  font-size: 11px;
  cursor: pointer;
  padding: 4px 10px;
  border-radius: 6px;
  transition: all 0.2s;
}
.ocp-link-action:hover {
  background: #7A1C2E;
  color: #ffffff;
  border-color: #7A1C2E;
}

/* Luxury Mini Table */
.luxury-mini-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 11.5px;
}
.luxury-mini-table th {
  padding: 8px 10px;
  background: #f8fafc;
  color: #475569;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid #e2e8f0;
}
.luxury-mini-table td {
  padding: 10px 8px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}
.luxury-mini-table tr:hover td {
  background: #fafcff;
}

.mini-order-badge {
  font-family: monospace;
  font-weight: 600;
  font-size: 11px;
  color: #7A1C2E;
  background: #e0e7ff;
  padding: 2px 6px;
  border-radius: 5px;
  display: inline-block;
  letter-spacing: 0.2px;
}
.mini-date-sub {
  display: block;
  font-size: 9.5px;
  color: #94a3b8;
  margin-top: 2px;
}

.mini-customer-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}
.cust-avatar-badge {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #7A1C2E;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 10px;
  flex-shrink: 0;
}
.cust-names-stack .c-name {
  display: block;
  font-size: 11.5px;
  color: #0A1332;
  font-weight: 700;
}
.cust-names-stack .c-phone {
  display: block;
  font-size: 10.5px;
  color: #64748b;
}
.cust-names-stack .c-biz {
  display: block;
  font-size: 9.5px;
  color: #0284c7;
  font-weight: 600;
}

.mini-items-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.items-qty-pill {
  display: inline-block;
  background: #f1f5f9;
  padding: 1px 6px;
  border-radius: 8px;
  font-size: 10px;
  font-weight: 700;
  color: #334155;
  width: fit-content;
}
.mini-item-codes {
  display: flex;
  gap: 2px;
  flex-wrap: wrap;
}
.item-mini-tag {
  font-size: 9.5px;
  color: #64748b;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 3px;
  padding: 1px 3px;
}
.item-more-tag {
  font-size: 9.5px;
  color: #7A1C2E;
  font-weight: 600;
}

.mini-amount-tag {
  font-size: 12.5px;
  font-weight: 600;
  color: #0A1332;
}

.mini-actions-row {
  display: flex;
  gap: 5px;
  align-items: center;
}
.btn-mini-whatsapp {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #25D366;
  color: #ffffff;
  text-decoration: none;
  padding: 4px 8px;
  border-radius: 6px;
  font-weight: 700;
  font-size: 10.5px;
  box-shadow: 0 2px 4px rgba(37, 211, 102, 0.2);
  transition: all 0.2s;
}
.btn-mini-whatsapp:hover {
  background: #1eb855;
  transform: translateY(-1px);
}
.btn-mini-invoice {
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 4px 7px;
  cursor: pointer;
  font-size: 11px;
  transition: all 0.2s;
}
.btn-mini-invoice:hover {
  background: #e2e8f0;
  border-color: #94a3b8;
}

/* Luxury Store Quick Controls */
.luxury-quick-controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.lqc-card {
  display: flex;
  gap: 12px;
  padding: 10px 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.lqc-card:hover {
  border-color: #C8963E;
  background: #ffffff;
  transform: translateX(3px);
  box-shadow: 0 4px 14px rgba(200, 150, 62, 0.1);
}
.lqc-icon {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}
.bg-amber-soft { background: #fef3c7; }
.bg-navy-soft { background: #e0e7ff; }
.bg-purple-soft { background: #f3e8ff; }
.bg-green-soft { background: #d1fae5; }

.lqc-body {
  flex: 1;
  min-width: 0;
}
.lqc-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2px;
}
.lqc-title-row b {
  font-size: 12.5px;
  color: #0A1332;
  font-weight: 700;
}
.lqc-badge-pill {
  font-size: 9.5px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 8px;
  white-space: nowrap;
}
.lqc-badge-pill.green {
  background: #ecfdf5;
  color: #047857;
  border: 1px solid #a7f3d0;
}
.lqc-badge-pill.blue {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}
.lqc-badge-pill.purple {
  background: #faf5ff;
  color: #7e22ce;
  border: 1px solid #e9d5ff;
}
.lqc-body p {
  margin: 2px 0 3px;
  font-size: 11px;
  color: #64748b;
  line-height: 1.35;
}
.lqc-link {
  font-size: 10.5px;
  font-weight: 700;
  color: #7A1C2E;
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
.lqc-card:hover .lqc-link {
  color: #C8963E;
}
.logistics-note {
  font-size: 10px;
  color: #64748b;
  font-weight: 600;
  display: block;
  margin-top: 2px;
}

/* Panel Topbar */
.panel-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}
.search-filter-box {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.admin-input, .admin-select, .admin-textarea {
  padding: 9px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 13px;
  font-family: inherit;
  outline: none;
}
.admin-input:focus, .admin-select:focus, .admin-textarea:focus {
  border-color: #7A1C2E;
  box-shadow: 0 0 0 2px rgba(27, 43, 107, 0.15);
}
.search-input { width: 280px; }

/* Buttons */
.btn-primary {
  background: #7A1C2E;
  color: #ffffff;
  border: none;
  padding: 9px 18px;
  border-radius: 6px;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-primary:hover {
  background: #1C1917;
}
.btn-secondary {
  background: #e2e8f0;
  color: #334155;
  border: none;
  padding: 9px 18px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
}

/* Tables */
.table-responsive {
  overflow-x: auto;
}
.admin-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}
.admin-table th {
  background: #f8fafc;
  padding: 12px 14px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: #475569;
  border-bottom: 2px solid #e2e8f0;
}
.admin-table td {
  padding: 14px;
  border-bottom: 1px solid #f1f5f9;
  font-size: 13px;
  vertical-align: middle;
}
.table-img {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}
.code-pill {
  background: #e0e7ff;
  color: #7A1C2E;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 700;
  font-size: 11px;
}
.fabric-pill {
  background: #f1f5f9;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  color: #334155;
}
.price-tag { color: #1C1917; font-size: 14px; }
.mrp-tag { color: #94a3b8; font-size: 12px; margin-left: 4px; }

/* Stock Toggle Button */
.stock-toggle-btn {
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}
.stock-toggle-btn.in-stock {
  background: #d1fae5;
  color: #065f46;
  border: 1px solid #a7f3d0;
}
.stock-toggle-btn.in-stock:hover {
  background: #fee2e2;
  color: #b91c1c;
}
.stock-toggle-btn.out-stock {
  background: #fee2e2;
  color: #b91c1c;
  border: 1px solid #fca5a5;
}
.stock-toggle-btn.out-stock:hover {
  background: #d1fae5;
  color: #065f46;
}

/* Actions & Pro Buttons */
.action-buttons {
  display: flex;
  gap: 6px;
  align-items: center;
}
.btn-edit {
  background: #e2e8f0;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  color: #334155;
}
.btn-edit:hover { background: #cbd5e1; }
.btn-delete {
  background: #fee2e2;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  color: #dc2626;
}
.btn-delete:hover { background: #fca5a5; }

/* Orders Table Action Buttons */
.action-buttons-pro {
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
.action-btn-whatsapp-pro {
  background: #25D366;
  color: #ffffff;
  padding: 6px 12px;
  border-radius: 7px;
  font-size: 11.5px;
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: none;
  box-shadow: 0 2px 6px rgba(37, 211, 102, 0.28);
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  cursor: pointer;
}
.action-btn-whatsapp-pro:hover {
  background: #1eb855;
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(37, 211, 102, 0.4);
  color: #ffffff;
}
.action-btn-whatsapp-pro svg {
  flex-shrink: 0;
}
.btn-invoice-pro {
  background: #1C1917;
  color: #ffffff;
  border: 1px solid #7A1C2E;
  padding: 6px 11px;
  border-radius: 7px;
  font-size: 11.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-invoice-pro:hover {
  background: #7A1C2E;
  transform: translateY(-1px);
  box-shadow: 0 3px 8px rgba(13, 26, 68, 0.25);
}
.btn-invoice-pro svg {
  flex-shrink: 0;
}
.btn-delete-pro {
  background: #fee2e2;
  color: #dc2626;
  border: 1px solid #fecaca;
  padding: 6px 9px;
  border-radius: 7px;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.btn-delete-pro:hover {
  background: #dc2626;
  color: #ffffff;
  border-color: #dc2626;
}

/* Order ID & Cells */
.order-id-pill {
  font-family: monospace;
  font-weight: 600;
  font-size: 11.5px;
  color: #7A1C2E;
  background: #e0e7ff;
  border: 1px solid #c7d2fe;
  padding: 4px 8px;
  border-radius: 6px;
  display: inline-block;
  white-space: nowrap;
  letter-spacing: 0.3px;
}

.order-date-stack {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.od-date {
  font-size: 12px;
  font-weight: 700;
  color: #0F172A;
  white-space: nowrap;
}
.od-time {
  font-size: 10.5px;
  color: #64748b;
  white-space: nowrap;
}

.order-customer-stack {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 170px;
}
.order-customer-stack .cust-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.order-customer-stack .c-name {
  font-size: 12.5px;
  font-weight: 700;
  color: #1C1917;
}
.order-customer-stack .c-phone {
  font-size: 11px;
  color: #64748b;
  text-decoration: none;
  font-weight: 500;
}
.order-customer-stack .c-phone:hover {
  color: #7A1C2E;
  text-decoration: underline;
}
.order-customer-stack .c-biz {
  font-size: 10.5px;
  color: #0284c7;
  font-weight: 600;
}

/* Ordered Items Styling */
.order-items-clean {
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-width: 280px;
}
.items-count-badge {
  display: inline-block;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  padding: 2px 7px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 700;
  color: #334155;
  width: fit-content;
}
.items-list-pills {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.item-row-pill {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  line-height: 1.3;
}
.item-qty-tag {
  background: #e0e7ff;
  color: #1e3a8a;
  font-weight: 600;
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 4px;
  flex-shrink: 0;
}
.item-code-chip {
  font-family: monospace;
  font-size: 10.5px;
  font-weight: 700;
  color: #64748b;
  flex-shrink: 0;
}
.item-title-text {
  color: #334155;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 170px;
}

/* Order Value */
.order-val-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.order-val-main {
  font-size: 14px;
  font-weight: 600;
  color: #1C1917;
  letter-spacing: -0.2px;
  white-space: nowrap;
}
.order-val-sub {
  font-size: 9.5px;
  color: #94a3b8;
  font-weight: 600;
  text-transform: uppercase;
}

/* Fulfillment & Tracking in Admin Orders Table */
.orders-admin-table {
  min-width: 1200px;
}
.order-fulfillment-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 270px;
}
.fulfillment-status-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.fulfillment-label {
  font-size: 10px;
  font-weight: 700;
  color: #64748B;
  letter-spacing: 0.5px;
  flex-shrink: 0;
}
.fulfillment-tracking-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  background: #F8FAFC;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #E2E8F0;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.02);
}
.tracking-input-row {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 6px;
  padding: 4px 8px;
  transition: all 0.2s ease;
}
.tracking-input-row:focus-within {
  border-color: #C8963E;
  box-shadow: 0 0 0 2px rgba(200, 150, 62, 0.15);
}
.tracking-input-icon {
  font-size: 12px;
  line-height: 1;
  flex-shrink: 0;
  opacity: 0.75;
}
.fulfillment-input {
  border: none;
  background: transparent;
  font-size: 11.5px;
  color: #1E293B;
  width: 100%;
  padding: 0;
  outline: none;
  font-weight: 500;
}
.fulfillment-input::placeholder {
  color: #94A3B8;
  font-size: 11px;
}

/* Status Badges & Select */
.status-pill {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
}
.status-pill.new, .status-pill.placed { background: #fef3c7; color: #92400e; }
.status-pill.payment-received, .status-pill.packed { background: #e0e7ff; color: #3730a3; }
.status-pill.dispatched, .status-pill.shipped { background: #fed7aa; color: #9a3412; }
.status-pill.out-for-delivery { background: #e0f2fe; color: #0369a1; }
.status-pill.completed, .status-pill.delivered { background: #d1fae5; color: #065f46; }
.status-pill.cancelled { background: #fee2e2; color: #991b1b; }

.status-select {
  flex: 1;
  width: 100%;
  padding: 6px 10px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 700;
  border: 1px solid #cbd5e1;
  background-color: #ffffff;
  cursor: pointer;
  outline: none;
  transition: all 0.2s;
}
.status-select.new,
.status-select.placed {
  background: #fffbeb;
  color: #92400e;
  border-color: #fde68a;
}
.status-select.payment-received,
.status-select.packed {
  background: #eff6ff;
  color: #1e40af;
  border-color: #bfdbfe;
}
.status-select.dispatched,
.status-select.shipped {
  background: #fff7ed;
  color: #9a3412;
  border-color: #fed7aa;
}
.status-select.out-for-delivery {
  background: #f0f9ff;
  color: #0369a1;
  border-color: #bae6fd;
}
.status-select.completed,
.status-select.delivered {
  background: #ecfdf5;
  color: #065f46;
  border-color: #a7f3d0;
}
.status-select.cancelled {
  background: #fef2f2;
  color: #991b1b;
  border-color: #fecaca;
}

/* Order Filters Bar */
.order-filters {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.filter-label {
  font-size: 11.5px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.filter-btn {
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  padding: 5px 11px;
  border-radius: 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}
.filter-btn:hover {
  background: #e2e8f0;
  border-color: #cbd5e1;
}
.filter-btn.active {
  background: #1C1917;
  color: #ffffff;
  border-color: #1C1917;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(13, 26, 68, 0.2);
}
.filter-count-chip {
  background: rgba(0, 0, 0, 0.08);
  padding: 1px 6px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 600;
}
.filter-btn.active .filter-count-chip {
  background: #C8963E;
  color: #1C1917;
}

.order-top-summary {
  display: flex;
  align-items: center;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  padding: 5px 12px;
  border-radius: 4px;
  font-size: 11.5px;
  color: #334155;
}

.role-pill {
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
}
.role-pill.admin { background: #fef3c7; color: #92400e; }
.role-pill.buyer { background: #e0e7ff; color: #1e3a8a; }

/* Forms */
.admin-form {
  margin-top: 16px;
}
.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}
.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.form-group.full-width {
  grid-column: 1 / -1;
}
.form-group label {
  font-size: 12px;
  font-weight: 700;
  color: #334155;
  text-transform: uppercase;
}
.form-actions {
  margin-top: 20px;
}

.security-section {
  margin-top: 40px;
  padding-top: 28px;
  border-top: 2px dashed #cbd5e1;
}

/* =========================================================================
   POLISHED & UPGRADED LUXURY MODAL STYLES
   ========================================================================= */

.luxury-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(10, 20, 50, 0.78);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  animation: fadeInBackdrop 0.25s ease-out forwards;
}

@keyframes fadeInBackdrop {
  from { opacity: 0; }
  to { opacity: 1; }
}

.luxury-modal-card {
  background: #ffffff;
  border-radius: 20px;
  width: 100%;
  max-width: 760px;
  max-height: 92vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 32px 80px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(200, 150, 62, 0.35);
  overflow: hidden;
  animation: scaleUpCard 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes scaleUpCard {
  from {
    opacity: 0;
    transform: scale(0.96) translateY(12px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.product-modal-card {
  max-width: 820px;
}
.customer-modal-card {
  max-width: 580px;
}
.invoice-modal-container {
  max-width: 900px;
}

/* Luxury Modal Header */
.luxury-modal-header {
  background: #7A1C2E;
  color: #ffffff;
  padding: 22px 28px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  position: relative;
  border-bottom: 2px solid #C8963E;
}
.lm-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.lm-badge-pill {
  align-self: flex-start;
  background: rgba(200, 150, 62, 0.2);
  color: #E8B455;
  border: 1px solid rgba(200, 150, 62, 0.4);
  padding: 3px 10px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}
.lm-title-wrap h3 {
  margin: 4px 0 0;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.3px;
  color: #ffffff;
}
.lm-title-wrap p {
  margin: 0;
  font-size: 12px;
  color: #cbd5e1;
}
.luxury-modal-close {
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #ffffff;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-size: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}
.luxury-modal-close:hover {
  background: #C8963E;
  color: #1C1917;
  transform: rotate(90deg);
}

/* Modal Body */
.luxury-modal-body {
  padding: 24px 28px;
  overflow-y: auto;
  flex: 1;
  background: #f8fafc;
}

.modal-sections-stack {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal-form-section {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.02);
}
.section-head-tag {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  color: #1C1917;
}
.tag-num {
  background: #1C1917;
  color: #E8B455;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
}
.section-head-tag b {
  font-size: 14px;
  letter-spacing: 0.2px;
}

.form-grid-duo {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.input-with-icon {
  position: relative;
  display: flex;
  align-items: center;
}
.input-icon {
  position: absolute;
  left: 12px;
  font-size: 16px;
  pointer-events: none;
  opacity: 0.8;
}
.input-with-icon .luxury-input, .input-with-icon .luxury-select {
  padding-left: 38px;
}

.luxury-input, .luxury-select, .luxury-textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1.5px solid #cbd5e1;
  border-radius: 8px;
  font-size: 13px;
  font-family: inherit;
  color: #1e293b;
  background: #ffffff;
  transition: all 0.2s;
  box-sizing: border-box;
}
.luxury-input:focus, .luxury-select:focus, .luxury-textarea:focus {
  border-color: #7A1C2E;
  box-shadow: 0 0 0 3px rgba(27, 43, 107, 0.12);
  outline: none;
}
.luxury-input.uppercase {
  text-transform: uppercase;
  font-weight: 700;
}
.price-font {
  font-size: 16px;
  font-weight: 700;
  color: #1C1917;
}

.input-with-currency {
  position: relative;
  display: flex;
  align-items: center;
}
.curr-symbol {
  position: absolute;
  left: 14px;
  font-size: 15px;
  font-weight: 600;
  color: #64748b;
}
.input-with-currency .luxury-input {
  padding-left: 30px;
}

/* Pricing Row & Margin Card */
.pricing-split-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1.2fr;
  gap: 16px;
  align-items: center;
}
.margin-calculator-card {
  background: #FAF8F5;
  border: 1.5px dashed #C8963E;
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.margin-card-label {
  font-size: 11px;
  color: #A67830;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.margin-calc-val {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.margin-discount-pct {
  font-size: 18px;
  font-weight: 600;
  color: #065f46;
}
.margin-saving-cash {
  font-size: 12px;
  color: #475569;
  font-weight: 600;
}

/* Modern iOS-Style Toggle Switch */
.stock-switch-section {
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
}
.stock-switch-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}
.stock-switch-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.stock-switch-title {
  font-size: 14px;
  color: #1C1917;
}
.stock-switch-desc {
  margin: 0;
  font-size: 12px;
  color: #64748b;
}

.modern-ios-switch {
  position: relative;
  display: inline-block;
  width: 56px;
  height: 30px;
  flex-shrink: 0;
  cursor: pointer;
}
.modern-ios-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}
.switch-slider {
  position: absolute;
  inset: 0;
  background-color: #cbd5e1;
  transition: 0.3s;
  border-radius: 34px;
}
.switch-slider:before {
  position: absolute;
  content: "";
  height: 22px;
  width: 22px;
  left: 4px;
  bottom: 4px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
}
.modern-ios-switch input:checked + .switch-slider {
  background-color: #10B981;
}
.modern-ios-switch input:checked + .switch-slider:before {
  transform: translateX(26px);
}

/* Image Manager Grid */
.image-manager-grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 20px;
  align-items: flex-start;
}
.image-input-column {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.preset-chips-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.preset-label {
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.preset-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.preset-chip-btn {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  padding: 5px 10px;
  font-size: 11px;
  font-weight: 600;
  color: #334155;
  cursor: pointer;
  transition: all 0.2s;
}
.preset-chip-btn:hover {
  background: #f1f5f9;
  border-color: #7A1C2E;
}
.preset-chip-btn.active {
  background: #7A1C2E;
  color: #ffffff;
  border-color: #7A1C2E;
  font-weight: 700;
}

.image-preview-frame {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.preview-label {
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
}
.preview-img-box {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid #e2e8f0;
  background: #ffffff;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.luxury-preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.preview-stock-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: #dc2626;
  color: #fff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.5px;
}
.preview-code-tag {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: rgba(13, 26, 68, 0.9);
  color: #E8B455;
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
}

/* Modal Sticky Footer */
.luxury-modal-footer {
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  padding: 16px 28px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
.btn-luxury-cancel {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #cbd5e1;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-luxury-cancel:hover {
  background: #e2e8f0;
}
.btn-luxury-submit {
  background: #7A1C2E;
  color: #ffffff;
  border: 1px solid #C8963E;
  padding: 10px 24px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(27, 43, 107, 0.25);
  transition: all 0.2s;
}
.btn-luxury-submit:hover {
  background: #C8963E;
  color: #1C1917;
  border-color: #A67830;
  transform: translateY(-1px);
}

/* =========================================================================
   INVOICE / DISPATCH MEMO MODAL LUXURY STYLING
   ========================================================================= */

.invoice-toolbar-bar {
  background: #1C1917;
  color: #ffffff;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid #C8963E;
}
.it-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.it-badge {
  background: rgba(200, 150, 62, 0.2);
  color: #E8B455;
  border: 1px solid rgba(200, 150, 62, 0.4);
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.5px;
}
.it-title {
  font-size: 15px;
  font-weight: 700;
}
.it-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}
.btn-print-luxury {
  background: #C8963E;
  color: #1C1917;
  border: none;
  padding: 8px 18px;
  border-radius: 4px;
  font-weight: 700;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
}
.btn-print-luxury:hover {
  background: #E8B455;
  transform: translateY(-1px);
}

.luxury-invoice-paper {
  background: #ffffff;
  padding: 32px;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.06);
  margin: 20px;
  border: 1px solid #cbd5e1;
  font-family: 'Montserrat', system-ui, sans-serif;
}

.inv-paper-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  border-bottom: 2px solid #1C1917;
  padding-bottom: 20px;
  margin-bottom: 20px;
}
.inv-company-block {
  display: flex;
  gap: 16px;
}
.inv-company-logo {
  height: 64px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 2px;
}
.inv-firm-name {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1C1917;
  letter-spacing: 0.5px;
}
.inv-firm-sub {
  margin: 3px 0 8px;
  font-size: 10px;
  font-weight: 700;
  color: #C8963E;
  letter-spacing: 1px;
}
.inv-firm-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 11px;
  color: #64748b;
}

.inv-doc-meta-card {
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 12px 16px;
  min-width: 220px;
}
.meta-badge-top {
  background: #1C1917;
  color: #ffffff;
  font-size: 10px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 4px;
  display: inline-block;
  margin-bottom: 8px;
  letter-spacing: 0.5px;
}
.inv-meta-subtable {
  width: 100%;
  font-size: 12px;
}
.inv-meta-subtable td {
  padding: 3px 0;
}
.inv-meta-subtable td:first-child {
  color: #64748b;
  font-weight: 600;
}

/* 2-Party Row */
.inv-parties-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
}
.inv-party-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
}
.party-card-title {
  display: block;
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 6px;
}
.party-name {
  margin: 0 0 4px;
  font-size: 16px;
  color: #1C1917;
}
.party-biz {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 4px;
}
.party-phone {
  font-size: 12px;
  color: #475569;
}
.party-place {
  font-size: 11px;
  color: #64748b;
  margin-top: 4px;
}
.party-notes-content {
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}
.party-policy-note {
  font-size: 11px;
  color: #065f46;
  font-weight: 600;
}

/* Luxury Invoice Table */
.inv-luxury-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 24px;
  font-size: 12px;
}
.inv-luxury-table th {
  background: #1C1917;
  color: #ffffff;
  padding: 10px 12px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.inv-luxury-table td {
  padding: 12px;
  border-bottom: 1px solid #e2e8f0;
}
.inv-luxury-table tbody tr:nth-child(even) {
  background: #fcfdfe;
}
.inv-code-pill {
  background: #e0e7ff;
  color: #7A1C2E;
  padding: 3px 6px;
  border-radius: 4px;
  font-weight: 600;
  font-size: 11px;
}
.tfoot-totals-row td {
  background: #f8fafc;
  border-top: 2px solid #1C1917;
  padding: 14px 12px;
}
.inv-grand-total {
  font-size: 18px;
  font-weight: 600;
  color: #1C1917;
}

.text-center { text-align: center; }
.text-right { text-align: right; }
.text-left { text-align: left; }

/* Terms & Sign */
.inv-paper-footer {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e2e8f0;
}
.inv-terms-block {
  max-width: 55%;
  font-size: 11px;
  color: #64748b;
}
.inv-terms-block b {
  color: #1e293b;
  display: block;
  margin-bottom: 4px;
}
.inv-terms-block ol {
  margin: 0;
  padding-left: 16px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.inv-signature-block {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.inv-stamp-circle {
  border: 1.5px dashed #C8963E;
  color: #C8963E;
  font-size: 9px;
  font-weight: 600;
  padding: 6px 10px;
  border-radius: 4px;
  margin-bottom: 10px;
  letter-spacing: 0.5px;
}
.inv-sign-caption {
  margin: 0;
  font-size: 11px;
  color: #64748b;
}
.inv-sign-line {
  width: 140px;
  border-bottom: 1px solid #cbd5e1;
  margin: 20px 0 6px;
}
.inv-sign-auth {
  font-size: 12px;
  color: #1C1917;
}

@media (max-width: 900px) {
  .admin-layout {
    flex-direction: column;
  }
  .admin-sidebar {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #e2e8f0;
  }
  .overview-split {
    grid-template-columns: 1fr;
  }
  .pricing-split-row {
    grid-template-columns: 1fr;
  }
  .image-manager-grid {
    grid-template-columns: 1fr;
  }
  .inv-paper-header {
    flex-direction: column;
  }
  .inv-parties-row {
    grid-template-columns: 1fr;
  }
}

@media print {
  body * {
    visibility: hidden;
  }
  #printable-invoice, #printable-invoice * {
    visibility: visible;
  }
  #printable-invoice {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    border: none;
    box-shadow: none;
    padding: 0;
    margin: 0;
  }
}

/* =========================================================================
   VARIANTS BUILDER LUXURY STYLES
   ========================================================================= */
.variants-section-wrapper {
  background: #FCFBF9;
  border: 1px solid #E8E2D9;
  border-radius: 8px;
  padding: 18px 20px;
}
.variants-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 6px;
}
.variants-count-badge {
  background: #EFE9DF;
  color: #7A1C2E;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  padding: 3px 8px;
  border-radius: 12px;
  letter-spacing: 0.5px;
  margin-left: 8px;
}
.variants-section-sub {
  font-size: 12px;
  color: #78716C;
  margin: 0 0 16px 0;
  line-height: 1.4;
}
.btn-add-variant-row {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #7A1C2E;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  padding: 8px 14px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 6px rgba(122, 28, 46, 0.18);
}
.btn-add-variant-row:hover {
  background: #621423;
  transform: translateY(-1px);
}
.variant-rows-container {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.variant-row-item {
  background: #FFFFFF;
  border: 1px solid #E7E0D5;
  border-radius: 8px;
  padding: 14px 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  transition: border-color 0.2s ease;
}
.variant-row-item:hover {
  border-color: #C5A059;
}
.variant-row-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px dashed #EDE8E1;
}
.variant-index-tag {
  background: #F4EFEA;
  color: #57534E;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.variant-color-title {
  font-size: 13px;
  font-weight: 600;
  color: #1C1917;
  margin-left: 8px;
  flex: 1;
}
.btn-remove-variant-row {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #FEF2F2;
  color: #DC2626;
  border: 1px solid #FECACA;
  border-radius: 4px;
  padding: 4px 9px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}
.btn-remove-variant-row:hover {
  background: #FEE2E2;
  border-color: #F87171;
}
.variant-required-tag {
  font-size: 11px;
  color: #A8A29E;
  font-style: italic;
}
.variant-row-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr 0.9fr 1.6fr;
  gap: 12px;
  align-items: flex-start;
}
@media (max-width: 768px) {
  .variant-row-grid {
    grid-template-columns: 1fr 1fr;
  }
  .variant-row-grid .variant-image-field {
    grid-column: span 2;
  }
}
.variant-image-control {
  display: flex;
  align-items: center;
  gap: 10px;
}
.variant-thumb-preview {
  width: 44px;
  height: 44px;
  border-radius: 6px;
  border: 1px solid #D6D3D1;
  overflow: hidden;
  flex-shrink: 0;
  background: #F5F5F4;
}
.variant-thumb-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.variant-img-inputs {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
}
.btn-variant-upload-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  background: #F3EFEA;
  color: #44403C;
  border: 1px solid #D6D3D1;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}
.btn-variant-upload-label:hover {
  background: #E7E0D5;
  color: #1C1917;
}

/* =========================================================================
   SHOPIFY-STYLE ADD / EDIT PRODUCT PAGE MODAL CSS
   ========================================================================= */

.shopify-modal-card {
  max-width: 1180px !important;
  width: 96vw !important;
  max-height: 94vh !important;
  background: #f6f6f7 !important;
  border-radius: 14px !important;
  overflow: hidden !important;
  display: flex !important;
  flex-direction: column !important;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.4) !important;
}

.shopify-product-form {
  display: flex;
  flex-direction: column;
  height: 100%;
  max-height: 94vh;
  overflow: hidden;
}

/* Top Action Header */
.shopify-top-bar {
  background: #ffffff;
  border-bottom: 1px solid #e1e3e5;
  padding: 14px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-shrink: 0;
  z-index: 5;
}

.shopify-top-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.shopify-header-back-btn {
  background: transparent;
  border: 1px solid #dcdfe3;
  border-radius: 6px;
  width: 32px;
  height: 32px;
  font-size: 16px;
  font-weight: 700;
  color: #5c5f62;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}
.shopify-header-back-btn:hover {
  background: #f1f2f4;
  color: #202223;
  border-color: #babfc3;
}

.shopify-title-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.shopify-breadcrumb {
  font-size: 11px;
  color: #6d7175;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
}
.shopify-bread-sep {
  color: #8c9196;
}
.shopify-bread-curr {
  color: #202223;
  font-weight: 600;
}

.shopify-heading-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.shopify-main-title {
  font-size: 18px;
  font-weight: 700;
  color: #202223;
  margin: 0;
}

.shopify-status-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
}
.shopify-status-pill.pill-active {
  background: #e4f7eb;
  color: #108043;
  border: 1px solid #b7ecc9;
}
.shopify-status-pill.pill-draft {
  background: #f1f2f4;
  color: #6d7175;
  border: 1px solid #dcdfe3;
}

.shopify-top-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.shopify-btn-discard {
  background: #ffffff;
  border: 1px solid #babfc3;
  color: #202223;
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}
.shopify-btn-discard:hover {
  background: #f6f6f7;
  border-color: #8c9196;
}

.shopify-btn-save {
  background: #7A1C2E;
  border: 1px solid #7A1C2E;
  color: #ffffff;
  border-radius: 6px;
  padding: 8px 20px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
  transition: all 0.15s ease;
}
.shopify-btn-save:hover {
  background: #601423;
  border-color: #601423;
}

.shopify-modal-close {
  background: transparent;
  border: none;
  font-size: 18px;
  color: #6d7175;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}
.shopify-modal-close:hover {
  background: #f1f2f4;
  color: #202223;
}

/* Scrollable Content */
.shopify-modal-body {
  padding: 24px;
  overflow-y: auto;
  flex: 1;
  background: #f6f6f7;
}

/* Two Column Layout */
.shopify-grid-layout {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.shopify-main-col,
.shopify-side-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Shopify Card */
.shopify-card {
  background: #ffffff;
  border: 1px solid #e1e3e5;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.shopify-card-header {
  margin-bottom: 14px;
}
.shopify-card-title {
  font-size: 14px;
  font-weight: 700;
  color: #202223;
  margin: 0;
}
.shopify-card-subtitle {
  font-size: 12px;
  color: #6d7175;
  margin-top: 4px;
  display: block;
}

/* Form inputs */
.shopify-form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 14px;
}
.shopify-label {
  font-size: 12px;
  font-weight: 600;
  color: #303030;
  margin-bottom: 6px;
}
.shopify-input,
.shopify-select,
.shopify-textarea {
  width: 100%;
  border: 1px solid #c9cccf;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 13px;
  color: #202223;
  background: #ffffff;
  transition: border-color 0.15s, box-shadow 0.15s;
  box-sizing: border-box;
  font-family: inherit;
}
.shopify-input:focus,
.shopify-select:focus,
.shopify-textarea:focus {
  outline: none;
  border-color: #7A1C2E;
  box-shadow: 0 0 0 2px rgba(122, 28, 46, 0.15);
}
.shopify-input-title {
  font-size: 14px;
  font-weight: 600;
}
.shopify-readonly {
  background: #f6f6f7;
  color: #6d7175;
  cursor: default;
}
.shopify-input-hint {
  font-size: 11px;
  color: #6d7175;
  margin-top: 4px;
}

.shopify-currency-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.shopify-curr {
  position: absolute;
  left: 10px;
  font-size: 13px;
  font-weight: 600;
  color: #6d7175;
  pointer-events: none;
}
.shopify-currency-wrap input {
  padding-left: 24px;
}

/* Media Card & Dropzone */
.shopify-dropzone {
  border: 2px dashed #c9cccf;
  border-radius: 8px;
  background: #fafbfb;
  padding: 22px 16px;
  text-align: center;
  transition: all 0.2s ease;
  cursor: pointer;
}
.shopify-dropzone.dropzone-active {
  border-color: #7A1C2E;
  background: rgba(122, 28, 46, 0.04);
}
.dropzone-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.dropzone-icon-wrap {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: #fdf5f6;
  display: flex;
  align-items: center;
  justify-content: center;
}
.dropzone-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dropzone-text strong {
  font-size: 13px;
  color: #202223;
}
.dropzone-text span {
  font-size: 11px;
  color: #6d7175;
}
.shopify-btn-upload {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  border: 1px solid #babfc3;
  border-radius: 6px;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 600;
  color: #202223;
  cursor: pointer;
  box-shadow: 0 1px 1px rgba(0, 0, 0, 0.05);
  margin-top: 4px;
}
.shopify-btn-upload:hover {
  background: #f6f6f7;
  border-color: #8c9196;
}

/* Presets Strip */
.shopify-media-presets {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px dashed #e1e3e5;
}
.preset-label {
  font-size: 11px;
  color: #6d7175;
  font-weight: 600;
  display: block;
  margin-bottom: 6px;
}
.preset-thumbnails-row {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 4px 2px;
}
.preset-thumb-btn {
  width: 44px;
  height: 44px;
  border-radius: 6px;
  border: 2px solid transparent;
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  flex-shrink: 0;
  background: #f1f2f4;
  transition: all 0.15s ease;
}
.preset-thumb-btn.selected {
  border-color: #7A1C2E;
  box-shadow: 0 0 0 1px #7A1C2E;
}
.preset-thumb-btn img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Media Gallery Preview */
.shopify-media-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
  gap: 10px;
  margin-top: 14px;
}
.media-preview-card {
  position: relative;
  border-radius: 8px;
  border: 1px solid #e1e3e5;
  overflow: hidden;
  aspect-ratio: 1;
  background: #f6f6f7;
}
.media-preview-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.media-badge {
  position: absolute;
  bottom: 4px;
  left: 4px;
  right: 4px;
  background: rgba(0, 0, 0, 0.7);
  color: #ffffff;
  font-size: 9px;
  font-weight: 600;
  text-align: center;
  padding: 2px 4px;
  border-radius: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.media-badge.variant-badge {
  background: rgba(32, 34, 35, 0.85);
}
.primary-preview .media-badge {
  background: #7A1C2E;
}

/* Pricing Grid */
.shopify-pricing-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
}
@media (max-width: 600px) {
  .shopify-pricing-grid {
    grid-template-columns: 1fr;
  }
}

.shopify-margin-bar {
  display: flex;
  align-items: center;
  background: #f6f6f7;
  border: 1px solid #e1e3e5;
  border-radius: 8px;
  padding: 10px 16px;
  margin-top: 10px;
  gap: 16px;
}
.margin-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.margin-metric-lbl {
  font-size: 10px;
  color: #6d7175;
  font-weight: 700;
  text-transform: uppercase;
}
.margin-metric-val {
  font-size: 13px;
  color: #202223;
  font-weight: 700;
}
.margin-green {
  color: #108043;
}
.margin-metric-sub {
  font-size: 10px;
  color: #6d7175;
}
.margin-sep {
  width: 1px;
  height: 24px;
  background: #dcdfe3;
}

/* Inventory */
.shopify-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
@media (max-width: 600px) {
  .shopify-grid-2 {
    grid-template-columns: 1fr;
  }
}

.shopify-checkbox-row {
  display: flex;
  align-items: center;
  margin-top: 6px;
}
.shopify-custom-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 13px;
  color: #202223;
  user-select: none;
}
.shopify-custom-checkbox input {
  width: 16px;
  height: 16px;
  accent-color: #7A1C2E;
  cursor: pointer;
}

.shopify-stock-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f9fafb;
  border: 1px solid #e1e3e5;
  border-radius: 6px;
  padding: 10px 14px;
  margin-top: 14px;
}
.stock-summary-left {
  display: flex;
  align-items: center;
}
.stock-label {
  font-size: 12px;
  color: #6d7175;
}
.stock-count {
  font-size: 13px;
  color: #202223;
  font-weight: 700;
  margin-left: 6px;
}
.stock-status-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 12px;
}
.stock-status-pill.in-stock {
  background: #e4f7eb;
  color: #108043;
}
.stock-status-pill.out-of-stock {
  background: #fde8e8;
  color: #bc1c1c;
}

/* Variants */
.shopify-flex-between {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.shopify-btn-add-variant {
  background: #ffffff;
  border: 1px solid #babfc3;
  color: #7A1C2E;
  font-size: 12px;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}
.shopify-btn-add-variant:hover {
  background: #fdf5f6;
  border-color: #7A1C2E;
}

.shopify-variants-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.shopify-variant-item {
  border: 1px solid #e1e3e5;
  border-radius: 8px;
  padding: 14px;
  background: #ffffff;
}
.variant-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f1f2f4;
}
.variant-item-title {
  display: flex;
  align-items: center;
}
.variant-number {
  font-size: 11px;
  font-weight: 700;
  color: #7A1C2E;
  background: #fdf5f6;
  padding: 2px 6px;
  border-radius: 4px;
  margin-right: 6px;
}
.variant-name {
  font-size: 13px;
  color: #202223;
}
.shopify-variant-remove {
  background: transparent;
  border: none;
  color: #d82c0d;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 4px;
  transition: background 0.15s ease;
}
.shopify-variant-remove:hover {
  background: #fee;
}
.variant-required-pill {
  font-size: 10px;
  color: #6d7175;
  background: #f1f2f4;
  padding: 2px 6px;
  border-radius: 4px;
}

.shopify-variant-fields {
  display: grid;
  grid-template-columns: 1.3fr 1fr 1fr 2fr;
  gap: 10px;
  align-items: flex-end;
}
@media (max-width: 800px) {
  .shopify-variant-fields {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 480px) {
  .shopify-variant-fields {
    grid-template-columns: 1fr;
  }
}

.variant-img-uploader {
  display: flex;
  align-items: center;
  gap: 8px;
}
.variant-img-thumb {
  width: 36px;
  height: 36px;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #e1e3e5;
  flex-shrink: 0;
  background: #f6f6f7;
}
.variant-img-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.variant-img-controls {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  min-width: 0;
}
.variant-url-input {
  padding: 6px 8px !important;
  font-size: 12px !important;
}
.shopify-btn-mini-upload {
  display: inline-flex;
  align-items: center;
  background: #f1f2f4;
  border: 1px solid #dcdfe3;
  border-radius: 4px;
  padding: 6px 10px;
  font-size: 11px;
  font-weight: 600;
  color: #303030;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s ease;
}
.shopify-btn-mini-upload:hover {
  background: #e4e5e7;
  border-color: #c9cccf;
}

/* Right Column: Status & Organization */
.shopify-status-hint {
  font-size: 12px;
  color: #6d7175;
  margin: 6px 0 0;
  line-height: 1.4;
}

.shopify-tag-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
.shopify-tag-pill {
  background: #f1f2f4;
  border: 1px solid #dcdfe3;
  border-radius: 12px;
  padding: 3px 8px;
  font-size: 11px;
  font-weight: 600;
  color: #303030;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.tag-remove-x {
  background: transparent;
  border: none;
  color: #6d7175;
  cursor: pointer;
  font-size: 10px;
  padding: 0;
  line-height: 1;
}
.tag-remove-x:hover {
  color: #d82c0d;
}

.shopify-suggested-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px dashed #e1e3e5;
}
.suggested-label {
  font-size: 11px;
  color: #8c9196;
  font-weight: 600;
}
.suggested-tag-btn {
  background: transparent;
  border: 1px dashed #c9cccf;
  border-radius: 12px;
  padding: 2px 8px;
  font-size: 11px;
  color: #5c5f62;
  cursor: pointer;
  transition: all 0.15s ease;
}
.suggested-tag-btn:hover {
  border-color: #7A1C2E;
  color: #7A1C2E;
  background: #fdf5f6;
}

/* Bottom Bar */
.shopify-bottom-bar {
  background: #ffffff;
  border-top: 1px solid #e1e3e5;
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex-shrink: 0;
}

/* Responsive Stacking */
@media (max-width: 900px) {
  .shopify-grid-layout {
    grid-template-columns: 1fr;
  }
}
`;
