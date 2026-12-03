"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiPlus,
  FiShoppingCart,
  FiTrash2,
  FiMinus,
  FiPower,
  FiX,
  FiDelete,
} from "react-icons/fi";
import { BsCalculator } from "react-icons/bs";
import { formatNumber, getCurrencySymbol } from "@/lib/locale-context";

const CATEGORIES = [
  "All Categories",
  "Tablet & Capsule",
  "Syrup & Suspension",
  "Cream & Ointment",
  "Inhaler & Spray",
  "Personal Care",
];

const SUPPLIERS = [
  { id: "sup-1", name: "Jahirul Alam (Supplier) 01633004455" },
  { id: "sup-2", name: "Square Pharma Distributor (01711-223344)" },
  { id: "sup-3", name: "Beximco Medical Supply (01819-556677)" },
];

const PURCHASE_PRODUCTS = [
  {
    id: "p-1",
    name: "Norix",
    batch: "A001",
    stock: 121,
    category: "Tablet & Capsule",
    purchaseEx: 480,
    purchaseInc: 537.5,
    profitPercent: 25,
    salePrice: 672,
    wholesalePrice: 610,
    dealerPrice: 580,
    expireDate: "2027-08-15",
    tag: "NORIX 1",
    sub: "TABLET",
  },
  {
    id: "p-2",
    name: "Ostocal D",
    batch: "B012",
    stock: 85,
    category: "Syrup & Suspension",
    purchaseEx: 355,
    purchaseInc: 400,
    profitPercent: 20,
    salePrice: 480,
    wholesalePrice: 440,
    dealerPrice: 420,
    expireDate: "2027-05-20",
    tag: "OSTOCAL D",
    sub: "200 ML",
  },
  {
    id: "p-3",
    name: "Megenox",
    batch: "M321",
    stock: 64,
    category: "Syrup & Suspension",
    purchaseEx: 285,
    purchaseInc: 322,
    profitPercent: 20,
    salePrice: 386,
    wholesalePrice: 355,
    dealerPrice: 340,
    expireDate: "2027-04-10",
    tag: "MEGENOX",
    sub: "SUSPENSION",
  },
  {
    id: "p-4",
    name: "Floriz",
    batch: "C110",
    stock: 100,
    category: "Syrup & Suspension",
    purchaseEx: 200,
    purchaseInc: 224,
    profitPercent: 100,
    salePrice: 400,
    wholesalePrice: 350,
    dealerPrice: 370,
    expireDate: "2025-12-10",
    tag: "FLORIZ",
    sub: "WASH USP",
  },
  {
    id: "p-5",
    name: "Precare",
    batch: "NSP55",
    stock: 90,
    category: "Tablet & Capsule",
    purchaseEx: 140,
    purchaseInc: 157.5,
    profitPercent: 25,
    salePrice: 197,
    wholesalePrice: 180,
    dealerPrice: 170,
    expireDate: "2026-03-01",
    tag: "PRECARE",
    sub: "CAPSULE",
  },
  {
    id: "p-6",
    name: "Paracetamol",
    batch: "PL454",
    stock: 250,
    category: "Tablet & Capsule",
    purchaseEx: 635,
    purchaseInc: 712.5,
    profitPercent: 18,
    salePrice: 840,
    wholesalePrice: 780,
    dealerPrice: 750,
    expireDate: "2027-11-30",
    tag: "PARACETAMOL",
    sub: "500 MG",
  },
  {
    id: "p-7",
    name: "Curafin",
    batch: "AX453",
    stock: 72,
    category: "Cream & Ointment",
    purchaseEx: 455,
    purchaseInc: 509.6,
    profitPercent: 22,
    salePrice: 620,
    wholesalePrice: 575,
    dealerPrice: 550,
    expireDate: "2027-07-18",
    tag: "CURAFIN",
    sub: "CREAM",
  },
  {
    id: "p-8",
    name: "Avaxpray",
    batch: "LC873",
    stock: 48,
    category: "Inhaler & Spray",
    purchaseEx: 388,
    purchaseInc: 434.7,
    profitPercent: 25,
    salePrice: 545,
    wholesalePrice: 500,
    dealerPrice: 480,
    expireDate: "2027-09-05",
    tag: "AVAXPRAY",
    sub: "SPRAY",
  },
  {
    id: "p-9",
    name: "Dupabaston",
    batch: "COL877",
    stock: 55,
    category: "Tablet & Capsule",
    purchaseEx: 477,
    purchaseInc: 534.54,
    profitPercent: 20,
    salePrice: 640,
    wholesalePrice: 595,
    dealerPrice: 575,
    expireDate: "2026-08-01",
    tag: "DUPABASTON",
    sub: "10 MG",
  },
  {
    id: "p-10",
    name: "Omeprazole",
    batch: "OZ456",
    stock: 140,
    category: "Tablet & Capsule",
    purchaseEx: 430,
    purchaseInc: 480.9,
    profitPercent: 20,
    salePrice: 575,
    wholesalePrice: 535,
    dealerPrice: 515,
    expireDate: "2027-06-12",
    tag: "OMEPRAZOLE",
    sub: "20 MG",
  },
  {
    id: "p-11",
    name: "Bizoran",
    batch: "BZ901",
    stock: 30,
    category: "Tablet & Capsule",
    purchaseEx: 520,
    purchaseInc: 580,
    profitPercent: 20,
    salePrice: 696,
    wholesalePrice: 650,
    dealerPrice: 630,
    expireDate: "2027-10-01",
    tag: "BIZORAN",
    sub: "10/20",
  },
  {
    id: "p-12",
    name: "Elvive",
    batch: "OZ452",
    stock: 60,
    category: "Personal Care",
    purchaseEx: 240,
    purchaseInc: 270,
    profitPercent: 28,
    salePrice: 345,
    wholesalePrice: 315,
    dealerPrice: 300,
    expireDate: "2027-12-20",
    tag: "ELVIVE",
    sub: "100 ML",
  },
];

const formatAmount = (num) => {
  const safe = Number.isFinite(num) ? num : 0;
  return formatNumber(safe, {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

function evaluateMathExpression(rawExpr) {
  const cleaned = rawExpr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/%/g, "*0.01")
    .trim();

  if (!cleaned) return 0;
  if (!/^[0-9+\-*/().\s]+$/.test(cleaned)) {
    throw new Error("Invalid expression");
  }

  const tokens = cleaned.match(/(\d+(?:\.\d+)?|[+\-*/()])/g);
  if (!tokens) throw new Error("Invalid tokens");

  let pos = 0;

  function parseExpression() {
    let value = parseTerm();
    while (pos < tokens.length && (tokens[pos] === "+" || tokens[pos] === "-")) {
      const op = tokens[pos++];
      const right = parseTerm();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }

  function parseTerm() {
    let value = parseFactor();
    while (pos < tokens.length && (tokens[pos] === "*" || tokens[pos] === "/")) {
      const op = tokens[pos++];
      const right = parseFactor();
      if (op === "/") {
        if (right === 0) throw new Error("Division by zero");
        value /= right;
      } else {
        value *= right;
      }
    }
    return value;
  }

  function parseFactor() {
    const token = tokens[pos];
    if (!token) throw new Error("Unexpected end");
    if (token === "+") {
      pos++;
      return parseFactor();
    }
    if (token === "-") {
      pos++;
      return -parseFactor();
    }
    if (token === "(") {
      pos++;
      const inside = parseExpression();
      if (tokens[pos] !== ")") throw new Error("Missing )");
      pos++;
      return inside;
    }
    if (/^\d+(?:\.\d+)?$/.test(token)) {
      pos++;
      return parseFloat(token);
    }
    throw new Error("Unexpected token");
  }

  const result = parseExpression();
  if (pos !== tokens.length || !Number.isFinite(result)) {
    throw new Error("Invalid result");
  }
  return Math.round(result * 1e8) / 1e8;
}

export default function PurchaseNewPage() {
  const params = useParams();
  const slug = params?.slug;
  const baseHref = slug ? `/${slug}/admin` : "/admin";

  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [modalProduct, setModalProduct] = useState(null);
  const [itemForm, setItemForm] = useState({
    quantity: "",
    purchaseExclusive: "",
    purchaseInclusive: "",
    profitPercent: "",
    salePrice: "",
    wholesalePrice: "",
    dealerPrice: "",
    batch: "",
    expireDate: "",
  });

  const [selectedSupplier, setSelectedSupplier] = useState(SUPPLIERS[0].id);
  const [cart, setCart] = useState([]);
  const [receiveAmount, setReceiveAmount] = useState(0);
  const [paymentType, setPaymentType] = useState("Cash");
  const [extraPayments, setExtraPayments] = useState([]);
  const [gstRate, setGstRate] = useState(0);
  const [discountRate, setDiscountRate] = useState(0);
  const [deliveryCost, setDeliveryCost] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");

  const [calcOpen, setCalcOpen] = useState(false);
  const [calcExpr, setCalcExpr] = useState("");
  const [lastAns, setLastAns] = useState(0);

  const filteredProducts = useMemo(() => {
    return PURCHASE_PRODUCTS.filter((item) => {
      const matchCat =
        selectedCategory === "All Categories" ||
        item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.batch.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / itemsPerPage)
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, safePage]);

  const openAddItemModal = (product) => {
    setStatusMessage("");
    setModalProduct(product);
    setItemForm({
      quantity: "",
      purchaseExclusive: String(product.purchaseEx),
      purchaseInclusive: String(product.purchaseInc),
      profitPercent: String(product.profitPercent),
      salePrice: String(product.salePrice),
      wholesalePrice: String(product.wholesalePrice),
      dealerPrice: String(product.dealerPrice),
      batch: product.batch,
      expireDate: product.expireDate,
    });
  };

  const resetModalForm = () => {
    if (!modalProduct) return;
    setItemForm({
      quantity: "",
      purchaseExclusive: String(modalProduct.purchaseEx),
      purchaseInclusive: String(modalProduct.purchaseInc),
      profitPercent: String(modalProduct.profitPercent),
      salePrice: String(modalProduct.salePrice),
      wholesalePrice: String(modalProduct.wholesalePrice),
      dealerPrice: String(modalProduct.dealerPrice),
      batch: modalProduct.batch,
      expireDate: modalProduct.expireDate,
    });
  };

  const handleExclusiveChange = (val) => {
    const ex = parseFloat(val);
    const profit = parseFloat(itemForm.profitPercent) || 0;
    const inc = Number.isFinite(ex)
      ? (ex * 1.12).toFixed(2)
      : itemForm.purchaseInclusive;
    const sale = Number.isFinite(ex)
      ? Math.round(ex * (1 + profit / 100))
      : itemForm.salePrice;

    setItemForm((prev) => ({
      ...prev,
      purchaseExclusive: val,
      purchaseInclusive: Number.isFinite(ex)
        ? String(inc)
        : prev.purchaseInclusive,
      salePrice: Number.isFinite(ex) ? String(sale) : prev.salePrice,
    }));
  };

  const handleProfitChange = (val) => {
    const profit = parseFloat(val);
    const base =
      parseFloat(itemForm.purchaseInclusive) ||
      parseFloat(itemForm.purchaseExclusive) ||
      0;
    const nextSale = Number.isFinite(profit)
      ? Math.round(base * (1 + profit / 100))
      : itemForm.salePrice;

    setItemForm((prev) => ({
      ...prev,
      profitPercent: val,
      salePrice: Number.isFinite(profit) ? String(nextSale) : prev.salePrice,
    }));
  };

  const handleSaveModalItem = (e) => {
    e.preventDefault();
    if (!modalProduct) return;

    const qty = Math.max(1, parseInt(itemForm.quantity || "1", 10) || 1);
    const unitPrice = Math.max(
      0,
      parseFloat(
        itemForm.purchaseInclusive ||
          itemForm.purchaseExclusive ||
          modalProduct.purchaseInc
      ) || 0
    );
    const batchCode = itemForm.batch.trim() || modalProduct.batch;

    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (row) => row.id === modalProduct.id && row.batch === batchCode
      );
      if (existingIdx > -1) {
        return prev.map((row, i) =>
          i === existingIdx
            ? { ...row, qty: row.qty + qty, price: unitPrice }
            : row
        );
      }
      return [
        ...prev,
        {
          id: modalProduct.id,
          name: modalProduct.name,
          batch: batchCode,
          price: unitPrice,
          qty,
          expireDate: itemForm.expireDate,
        },
      ];
    });

    setModalProduct(null);
    setStatusMessage(`Added ${qty} × ${modalProduct.name} to purchase list.`);
  };

  const updateQty = (id, batch, delta) => {
    setCart((prev) =>
      prev
        .map((row) =>
          row.id === id && row.batch === batch
            ? { ...row, qty: row.qty + delta }
            : row
        )
        .filter((row) => row.qty > 0)
    );
  };

  const removeItem = (id, batch) => {
    setCart((prev) =>
      prev.filter((row) => !(row.id === id && row.batch === batch))
    );
  };

  const totalItemsCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const subTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const gstAmount = useMemo(
    () => (subTotal * Number(gstRate || 0)) / 100,
    [subTotal, gstRate]
  );

  const discountAmount = useMemo(
    () => (subTotal * Number(discountRate || 0)) / 100,
    [subTotal, discountRate]
  );

  const grandTotal = useMemo(
    () =>
      Math.max(
        0,
        subTotal + gstAmount - discountAmount + Number(deliveryCost || 0)
      ),
    [subTotal, gstAmount, discountAmount, deliveryCost]
  );

  const extraTotal = useMemo(
    () => extraPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
    [extraPayments]
  );

  const totalReceived = Number(receiveAmount || 0) + extraTotal;
  const changeAmount = Math.max(0, totalReceived - grandTotal);
  const dueAmount = Math.max(0, grandTotal - totalReceived);

  const handleResetAll = () => {
    setCart([]);
    setReceiveAmount(0);
    setExtraPayments([]);
    setGstRate(0);
    setDiscountRate(0);
    setDeliveryCost(0);
    setStatusMessage("Purchase cart reset.");
  };

  const handleSavePurchase = (shouldPrint = false) => {
    if (cart.length === 0) {
      setStatusMessage("Please select a product and add items first.");
      return;
    }
    setStatusMessage(
      shouldPrint
        ? "Purchase saved & voucher sent to print."
        : "Purchase saved successfully."
    );
  };

  const handleCalcAppend = useCallback((val) => {
    setCalcExpr((prev) => (prev === "Error" ? val : `${prev}${val}`));
  }, []);

  const handleCalcClear = useCallback(() => {
    setCalcExpr("");
  }, []);

  const handleCalcBackspace = useCallback(() => {
    setCalcExpr((prev) => (prev === "Error" ? "" : prev.slice(0, -1)));
  }, []);

  const handleCalcAns = useCallback(() => {
    setCalcExpr((prev) =>
      prev === "Error" ? String(lastAns) : `${prev}${lastAns}`
    );
  }, [lastAns]);

  const handleCalcSqrt = useCallback(() => {
    try {
      const val = calcExpr.trim() ? evaluateMathExpression(calcExpr) : lastAns;
      if (val < 0) {
        setCalcExpr("Error");
        return;
      }
      const root = Math.round(Math.sqrt(val) * 1e8) / 1e8;
      setLastAns(root);
      setCalcExpr(String(root));
    } catch {
      setCalcExpr("Error");
    }
  }, [calcExpr, lastAns]);

  const handleCalcSquare = useCallback(() => {
    try {
      const val = calcExpr.trim() ? evaluateMathExpression(calcExpr) : lastAns;
      const sq = Math.round(val * val * 1e8) / 1e8;
      setLastAns(sq);
      setCalcExpr(String(sq));
    } catch {
      setCalcExpr("Error");
    }
  }, [calcExpr, lastAns]);

  const handleCalcEquals = useCallback(() => {
    try {
      const result = evaluateMathExpression(calcExpr);
      setLastAns(result);
      setCalcExpr(String(result));
    } catch {
      setCalcExpr("Error");
    }
  }, [calcExpr]);

  const applyCalcToReceive = () => {
    try {
      const val = calcExpr.trim() ? evaluateMathExpression(calcExpr) : lastAns;
      if (Number.isFinite(val) && val >= 0) {
        setReceiveAmount(val);
        setCalcOpen(false);
        setStatusMessage(`Receive Amount set to ${getCurrencySymbol()}${formatAmount(val)}`);
      }
    } catch {
      setCalcExpr("Error");
    }
  };

  useEffect(() => {
    if (!calcOpen && !modalProduct) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (calcOpen) setCalcOpen(false);
        else if (modalProduct) setModalProduct(null);
        return;
      }
      if (!calcOpen) return;
      if (/^[0-9+\-*/().%]$/.test(e.key)) {
        e.preventDefault();
        handleCalcAppend(e.key);
      } else if (e.key === "Enter") {
        e.preventDefault();
        handleCalcEquals();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleCalcBackspace();
      } else if (e.key.toLowerCase() === "c") {
        e.preventDefault();
        handleCalcClear();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    calcOpen,
    modalProduct,
    handleCalcAppend,
    handleCalcEquals,
    handleCalcBackspace,
    handleCalcClear,
  ]);

  const startEntry =
    filteredProducts.length === 0 ? 0 : (safePage - 1) * itemsPerPage + 1;
  const endEntry = Math.min(
    filteredProducts.length,
    safePage * itemsPerPage
  );

  return (
    <div className="w-full max-w-full overflow-x-clip space-y-3 pb-16 xl:pb-0">
      {statusMessage && (
        <div
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
            borderColor: "var(--secondary)",
          }}
          className="alert border rounded-lg py-2 px-3.5 text-xs font-semibold flex items-center justify-between gap-2"
        >
          <span className="truncate">{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage("")}
            className="btn btn-ghost btn-xs shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Two-Column Purchase Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL: Category, Search, 5-Col Product Grid & Pagination */}
        <div className="xl:col-span-7 min-w-0 bg-white border border-slate-200 rounded-lg p-3 sm:p-4 space-y-3">
          {/* Category Dropdown */}
          <select
            aria-label="Select a category"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="select select-bordered select-sm h-10 w-full min-w-0 rounded-md bg-white border border-slate-300 text-xs sm:text-sm text-slate-700 font-normal focus:outline-none focus:border-[var(--primary)]"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All Categories" ? "Select a category" : cat}
              </option>
            ))}
          </select>

          {/* Search Input + '+' Button */}
          <div className="flex items-stretch min-w-0">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search product..."
              className="input input-bordered h-10 flex-1 min-w-0 rounded-l-md rounded-r-none bg-white border border-slate-300 border-r-0 text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)]"
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (paginatedProducts[0]) openAddItemModal(paginatedProducts[0]);
              }}
              aria-label="Add item"
              style={{ backgroundColor: "var(--primary)" }}
              className="w-11 h-10 rounded-r-md flex items-center justify-center text-white hover:opacity-95 transition cursor-pointer shrink-0"
            >
              <FiPlus className="text-lg stroke-[2.5]" />
            </motion.button>
          </div>

          {/* 5-Column Responsive Product Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3 pt-1">
            {paginatedProducts.map((product) => (
              <motion.button
                key={product.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => openAddItemModal(product)}
                className="group text-left min-w-0 bg-white border border-slate-200 hover:border-[var(--secondary)] rounded-md p-2 sm:p-2.5 flex flex-col justify-between transition-colors cursor-pointer"
              >
                <div
                  style={{ backgroundColor: "var(--light)" }}
                  className="h-20 sm:h-24 w-full rounded-sm flex flex-col items-center justify-center px-1 text-center mb-2 border border-slate-100"
                >
                  <span
                    style={{ color: "var(--primary)" }}
                    className="text-[10px] font-extrabold tracking-tight leading-tight line-clamp-1"
                  >
                    {product.tag}
                  </span>
                  <span className="text-[9px] font-semibold text-slate-500 mt-0.5">
                    {product.sub}
                  </span>
                </div>

                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate group-hover:text-[var(--primary)] transition-colors">
                    {product.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    Batch: {product.batch}
                  </p>
                  <p className="text-xs font-bold text-slate-900 truncate pt-0.5">
                    {getCurrencySymbol()}{formatAmount(product.purchaseInc)}
                  </p>
                </div>
              </motion.button>
            ))}

            {paginatedProducts.length === 0 && (
              <div className="col-span-full py-12 text-center text-xs text-slate-400">
                No products found.
              </div>
            )}
          </div>

          {/* Pagination Footer */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-slate-600">
            <span>
              Showing <strong className="text-slate-800">{startEntry}</strong> to{" "}
              <strong className="text-slate-800">{endEntry}</strong> of{" "}
              <strong className="text-slate-800">
                {filteredProducts.length}
              </strong>{" "}
              results
            </span>

            <div className="flex items-center gap-1 self-end sm:self-auto">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-45 text-xs text-slate-700 cursor-pointer disabled:cursor-not-allowed"
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (pageNum) => {
                  const active = pageNum === safePage;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      style={
                        active
                          ? {
                              backgroundColor: "var(--primary)",
                              borderColor: "var(--primary)",
                            }
                          : undefined
                      }
                      className={`w-7 h-7 rounded border text-xs font-semibold cursor-pointer transition ${
                        active
                          ? "text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                }
              )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-45 text-xs text-slate-700 cursor-pointer disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Quick Action, Supplier, Single-Line Cart & Checkout */}
        <div
          id="purchase-cart-panel"
          className="xl:col-span-5 min-w-0 bg-white border border-slate-200 rounded-lg p-3 sm:p-4 space-y-3.5"
        >
          {/* Quick Action Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-800">Quick Action</h2>

            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={`${baseHref}/stock`}
                className="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition whitespace-nowrap"
              >
                Stock List
              </Link>
              <Link
                href={`${baseHref}/purchases`}
                className="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition whitespace-nowrap"
              >
                Today Purchases
              </Link>
              <button
                type="button"
                aria-label="Calculator"
                onClick={() => {
                  setCalcExpr(grandTotal > 0 ? String(grandTotal) : "");
                  setCalcOpen(true);
                }}
                className="w-8 h-8 rounded border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 cursor-pointer transition shrink-0"
              >
                <BsCalculator className="text-sm" />
              </button>
              <button
                type="button"
                aria-label="Reset purchase"
                onClick={handleResetAll}
                className="w-8 h-8 rounded border border-orange-600 bg-orange-500 hover:bg-orange-600 flex items-center justify-center text-white cursor-pointer transition shrink-0"
              >
                <FiPower className="text-sm" />
              </button>
            </div>
          </div>

          {/* Supplier Selector + '+' Button */}
          <div className="flex items-stretch min-w-0">
            <select
              aria-label="Select Supplier"
              value={selectedSupplier}
              onChange={(e) => setSelectedSupplier(e.target.value)}
              className="select select-bordered h-10 flex-1 min-w-0 rounded-l-md rounded-r-none bg-white border border-slate-300 border-r-0 text-xs sm:text-sm text-slate-700 font-normal focus:outline-none focus:border-[var(--primary)]"
            >
              {SUPPLIERS.map((sup) => (
                <option key={sup.id} value={sup.id}>
                  {sup.name}
                </option>
              ))}
            </select>
            <Link
              href={`${baseHref}/suppliers/create`}
              aria-label="Add Supplier"
              style={{ backgroundColor: "var(--primary)" }}
              className="w-11 h-10 rounded-r-md flex items-center justify-center text-white hover:opacity-95 transition shrink-0"
            >
              <FiPlus className="text-lg stroke-[2.5]" />
            </Link>
          </div>

          {/* Single-Line Cart Table */}
          <div className="border border-slate-200 rounded-sm overflow-hidden">
            <table className="w-full table-fixed border-collapse text-center">
              <thead>
                <tr className="bg-slate-100/90 text-slate-700 border-b border-slate-200 text-[10px] sm:text-[11px] font-semibold">
                  <th className="py-2 px-1 w-9">Img</th>
                  <th className="py-2 px-1.5 text-left">Item</th>
                  <th className="py-2 px-1 w-14">Batch</th>
                  <th className="py-2 px-1 w-16 text-right">Price</th>
                  <th className="py-2 px-1 w-16">Qty</th>
                  <th className="py-2 px-1.5 w-16 text-right">Total</th>
                  <th className="py-2 px-1 w-7"></th>
                </tr>
              </thead>
              <tbody>
                {cart.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-12 sm:py-14 text-center bg-white"
                    >
                      <div className="flex flex-col items-center justify-center text-slate-400 gap-1.5">
                        <FiShoppingCart className="text-2xl stroke-[1.75]" />
                        <span className="text-xs text-slate-500">
                          No Items Found
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <AnimatePresence>
                    {cart.map((row) => (
                      <motion.tr
                        key={`${row.id}-${row.batch}`}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="border-b border-slate-100 bg-white text-[11px]"
                      >
                        <td className="py-2 px-1">
                          <span
                            style={{
                              backgroundColor: "var(--light)",
                              color: "var(--primary)",
                            }}
                            className="inline-flex w-6 h-6 rounded items-center justify-center text-[9px] font-bold"
                          >
                            {row.name.slice(0, 2).toUpperCase()}
                          </span>
                        </td>
                        <td className="py-2 px-1.5 font-medium text-slate-800 text-left truncate">
                          {row.name}
                        </td>
                        <td className="py-2 px-1 text-[10px] text-slate-500 truncate">
                          {row.batch}
                        </td>
                        <td className="py-2 px-1 text-slate-700 text-right tabular-nums truncate">
                          {getCurrencySymbol()}{formatAmount(row.price)}
                        </td>
                        <td className="py-2 px-1">
                          <div className="inline-flex items-center justify-center gap-0.5">
                            <button
                              type="button"
                              aria-label="Decrease qty"
                              onClick={() => updateQty(row.id, row.batch, -1)}
                              className="w-4 h-4 rounded border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              <FiMinus className="text-[9px]" />
                            </button>
                            <span className="px-1 font-semibold tabular-nums">
                              {row.qty}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase qty"
                              onClick={() => updateQty(row.id, row.batch, 1)}
                              className="w-4 h-4 rounded border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              <FiPlus className="text-[9px]" />
                            </button>
                          </div>
                        </td>
                        <td
                          style={{ color: "var(--primary)" }}
                          className="py-2 px-1.5 font-bold text-right tabular-nums truncate"
                        >
                          {getCurrencySymbol()}{formatAmount(row.price * row.qty)}
                        </td>
                        <td className="py-2 px-1">
                          <button
                            type="button"
                            aria-label="Remove item"
                            onClick={() => removeItem(row.id, row.batch)}
                            className="p-0.5 text-red-500 hover:bg-red-50 rounded cursor-pointer inline-flex items-center justify-center"
                          >
                            <FiTrash2 className="text-xs" />
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                )}
              </tbody>
            </table>
          </div>

          {/* Clean Non-Overlapping Payment & Summary Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-5 gap-y-3 pt-1 text-xs text-slate-700">
            {/* Left Column: Receive, Change, Due, Payment Type */}
            <div className="space-y-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <label htmlFor="pur-receive" className="text-slate-700 shrink-0">
                  Receive Amount
                </label>
                <input
                  id="pur-receive"
                  type="number"
                  min={0}
                  value={receiveAmount}
                  onChange={(e) => setReceiveAmount(e.target.value)}
                  className="input input-bordered input-sm h-9 w-24 sm:w-28 shrink-0 rounded-md bg-white border border-slate-300 text-xs text-slate-800 focus:outline-none focus:border-[var(--primary)]"
                />
              </div>

              <div className="flex items-center justify-between gap-2 min-w-0">
                <label htmlFor="pur-change" className="text-slate-700 shrink-0">
                  Change Amount
                </label>
                <input
                  id="pur-change"
                  type="text"
                  readOnly
                  value={changeAmount.toFixed(2)}
                  className="input input-bordered input-sm h-9 w-24 sm:w-28 shrink-0 rounded-md bg-white border border-slate-300 text-xs text-slate-800 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2 min-w-0">
                <label htmlFor="pur-due" className="text-slate-700 shrink-0">
                  Due Amount
                </label>
                <input
                  id="pur-due"
                  type="text"
                  readOnly
                  value={dueAmount.toFixed(2)}
                  className="input input-bordered input-sm h-9 w-24 sm:w-28 shrink-0 rounded-md bg-white border border-slate-300 text-xs text-slate-800 focus:outline-none"
                />
              </div>

              <div className="space-y-1 min-w-0">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <label
                    htmlFor="pur-payment-type"
                    className="text-slate-700 shrink-0"
                  >
                    Payment Type
                  </label>
                  <select
                    id="pur-payment-type"
                    value={paymentType}
                    onChange={(e) => setPaymentType(e.target.value)}
                    className="select select-bordered select-sm h-9 w-24 sm:w-28 shrink-0 rounded-md bg-white border border-slate-300 text-xs text-slate-800 font-normal focus:outline-none focus:border-[var(--primary)]"
                  >
                    <option value="Cash">Cash</option>
                    <option value="bKash">bKash</option>
                    <option value="Bank">Bank</option>
                    <option value="Check">Check</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setExtraPayments((prev) => [
                      ...prev,
                      { id: Date.now(), amount: 0 },
                    ])
                  }
                  style={{ color: "var(--primary)" }}
                  className="text-[11px] font-medium hover:underline cursor-pointer"
                >
                  + Add Payment
                </button>
              </div>
            </div>

            {/* Right Column: Total, GST, Discount, Delivery Cost */}
            <div className="space-y-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2 h-9 min-w-0">
                <span className="text-sm font-bold text-slate-900 shrink-0">
                  Total
                </span>
                <span className="text-sm font-bold text-slate-900 tabular-nums truncate">
                  {getCurrencySymbol()}{formatAmount(grandTotal)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 min-w-0">
                <span className="text-slate-700 shrink-0">GST</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <select
                    aria-label="Select GST"
                    value={gstRate}
                    onChange={(e) => setGstRate(Number(e.target.value))}
                    className="select select-bordered select-sm h-9 w-20 rounded-md bg-white border border-slate-300 text-xs text-slate-700 font-normal focus:outline-none focus:border-[var(--primary)]"
                  >
                    <option value={0}>Select</option>
                    <option value={5}>5%</option>
                    <option value={10}>10%</option>
                    <option value={15}>15%</option>
                  </select>
                  <input
                    type="text"
                    readOnly
                    value={gstAmount.toFixed(2)}
                    className="input input-bordered input-sm h-9 w-16 rounded-md bg-white border border-slate-300 text-xs text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 min-w-0">
                <span className="text-slate-700 shrink-0">Discount</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <select
                    aria-label="Select Discount"
                    value={discountRate}
                    onChange={(e) => setDiscountRate(Number(e.target.value))}
                    className="select select-bordered select-sm h-9 w-20 rounded-md bg-white border border-slate-300 text-xs text-slate-700 font-normal focus:outline-none focus:border-[var(--primary)]"
                  >
                    <option value={0}>Select</option>
                    <option value={5}>5%</option>
                    <option value={10}>10%</option>
                    <option value={15}>15%</option>
                  </select>
                  <input
                    type="text"
                    readOnly
                    value={discountAmount.toFixed(0)}
                    className="input input-bordered input-sm h-9 w-16 rounded-md bg-white border border-slate-300 text-xs text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 min-w-0">
                <label
                  htmlFor="pur-delivery"
                  className="text-slate-700 shrink-0"
                >
                  Delivery Cost
                </label>
                <input
                  id="pur-delivery"
                  type="number"
                  min={0}
                  value={deliveryCost}
                  onChange={(e) => setDeliveryCost(e.target.value)}
                  className="input input-bordered input-sm h-9 w-36 shrink-0 rounded-md bg-white border border-slate-300 text-xs text-slate-800 focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
            </div>
          </div>

          {extraPayments.length > 0 && (
            <div className="space-y-1.5 bg-slate-50 border border-slate-300 rounded-md p-2.5 text-xs">
              {extraPayments.map((pay, idx) => (
                <div
                  key={pay.id}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="text-slate-600">Extra Payment #{idx + 1}</span>
                  <input
                    type="number"
                    min={0}
                    value={pay.amount}
                    onChange={(e) => {
                      const val = e.target.value;
                      setExtraPayments((prev) =>
                        prev.map((p) =>
                          p.id === pay.id ? { ...p, amount: val } : p
                        )
                      );
                    }}
                    className="input input-bordered input-xs h-8 w-28 sm:w-36 bg-white border border-slate-300 focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Bottom 3 Buttons: Reset | Save | Save & Print */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handleResetAll}
              className="h-10 rounded-md border border-amber-500 bg-white hover:bg-amber-50/50 text-amber-600 text-xs sm:text-sm font-medium transition cursor-pointer"
            >
              Reset
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSavePurchase(false)}
              style={{
                borderColor: "var(--primary)",
                color: "var(--primary)",
              }}
              className="h-10 rounded-md border bg-white hover:bg-[var(--light)]/40 text-xs sm:text-sm font-medium transition cursor-pointer"
            >
              Save
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSavePurchase(true)}
              style={{
                backgroundColor: "var(--secondary)",
                borderColor: "var(--secondary)",
              }}
              className="h-10 rounded-md border hover:opacity-95 text-white text-xs sm:text-sm font-medium transition cursor-pointer"
            >
              Save &amp; Print
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Cart Summary Bar */}
      <div
        style={{ borderColor: "var(--primary)" }}
        className="fixed bottom-3 left-3 right-3 z-20 xl:hidden bg-white/95 backdrop-blur-xs border rounded-xl px-3.5 py-2.5 shadow-lg flex items-center justify-between gap-3"
      >
        <div className="min-w-0">
          <p className="text-[11px] text-slate-500">
            Items:{" "}
            <span className="font-bold text-slate-800">{totalItemsCount}</span>
          </p>
          <p
            style={{ color: "var(--primary)" }}
            className="text-sm font-extrabold truncate"
          >
            Total: {getCurrencySymbol()}{formatAmount(grandTotal)}
          </p>
        </div>

        <a
          href="#purchase-cart-panel"
          style={{ backgroundColor: "var(--primary)" }}
          className="btn btn-sm border-0 text-white rounded-lg shrink-0"
        >
          View Cart
        </a>
      </div>

      {/* Add Items Modal */}
      <AnimatePresence>
        {modalProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalProduct(null)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="relative z-10 w-full max-w-lg rounded-xl bg-white border border-slate-300 shadow-2xl overflow-hidden my-auto"
            >
              <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-bold text-slate-800">
                  Add Items
                </h3>
                <button
                  type="button"
                  aria-label="Close Add Items modal"
                  onClick={() => setModalProduct(null)}
                  className="p-1 text-rose-500 hover:bg-rose-50 rounded-md transition cursor-pointer"
                >
                  <FiX className="text-lg" />
                </button>
              </div>

              <form
                onSubmit={handleSaveModalItem}
                className="p-4 sm:p-5 space-y-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                  <p className="text-xs sm:text-sm text-slate-800">
                    <span className="font-bold">Product Name :</span>{" "}
                    <span className="font-semibold">{modalProduct.name}</span>
                  </p>
                  <p className="text-xs sm:text-sm text-slate-800">
                    <span className="font-bold">Stock :</span>{" "}
                    <span className="font-bold tabular-nums">
                      {modalProduct.stock}
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Quantity <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={itemForm.quantity}
                      onChange={(e) =>
                        setItemForm((prev) => ({
                          ...prev,
                          quantity: e.target.value,
                        }))
                      }
                      placeholder="Enter Quantity"
                      className="input input-bordered h-10 w-full rounded-md bg-white border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Purchase Exclusive Price{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      min={0}
                      required
                      value={itemForm.purchaseExclusive}
                      onChange={(e) => handleExclusiveChange(e.target.value)}
                      className="input input-bordered h-10 w-full rounded-md bg-white border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Purchase Inclusive Price{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      min={0}
                      required
                      value={itemForm.purchaseInclusive}
                      onChange={(e) =>
                        setItemForm((prev) => ({
                          ...prev,
                          purchaseInclusive: e.target.value,
                        }))
                      }
                      className="input input-bordered h-10 w-full rounded-md bg-white border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Profit Percent <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={itemForm.profitPercent}
                      onChange={(e) => handleProfitChange(e.target.value)}
                      className="input input-bordered h-10 w-full rounded-md bg-white border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Sale Price <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      min={0}
                      required
                      value={itemForm.salePrice}
                      onChange={(e) =>
                        setItemForm((prev) => ({
                          ...prev,
                          salePrice: e.target.value,
                        }))
                      }
                      className="input input-bordered h-10 w-full rounded-md bg-white border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      WholeSale Price
                    </label>
                    <input
                      type="number"
                      step="any"
                      min={0}
                      value={itemForm.wholesalePrice}
                      onChange={(e) =>
                        setItemForm((prev) => ({
                          ...prev,
                          wholesalePrice: e.target.value,
                        }))
                      }
                      className="input input-bordered h-10 w-full rounded-md bg-white border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Dealer Price
                    </label>
                    <input
                      type="number"
                      step="any"
                      min={0}
                      value={itemForm.dealerPrice}
                      onChange={(e) =>
                        setItemForm((prev) => ({
                          ...prev,
                          dealerPrice: e.target.value,
                        }))
                      }
                      className="input input-bordered h-10 w-full rounded-md bg-white border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Batch
                    </label>
                    <input
                      type="text"
                      value={itemForm.batch}
                      onChange={(e) =>
                        setItemForm((prev) => ({
                          ...prev,
                          batch: e.target.value,
                        }))
                      }
                      className="input input-bordered h-10 w-full rounded-md bg-white border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block font-semibold text-slate-700 mb-1">
                      Expire Date
                    </label>
                    <input
                      type="date"
                      value={itemForm.expireDate}
                      onChange={(e) =>
                        setItemForm((prev) => ({
                          ...prev,
                          expireDate: e.target.value,
                        }))
                      }
                      className="input input-bordered h-10 w-full rounded-md bg-white border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={resetModalForm}
                    className="h-10 px-6 rounded-md border border-rose-400 bg-white hover:bg-rose-50 text-rose-500 text-xs sm:text-sm font-semibold transition cursor-pointer"
                  >
                    Reset
                  </button>

                  <button
                    type="submit"
                    style={{
                      backgroundColor: "var(--primary)",
                    }}
                    className="h-10 px-7 rounded-md border-0 hover:opacity-95 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Calculator Modal */}
      <AnimatePresence>
        {calcOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCalcOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              style={{ backgroundColor: "var(--primary)" }}
              className="relative z-10 w-full max-w-[330px] rounded-2xl border border-white/20 p-4 shadow-2xl text-white select-none"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold tracking-wide text-white/90">
                  POS Calculator (Ans: {formatAmount(lastAns)})
                </span>
                <button
                  type="button"
                  aria-label="Close calculator"
                  onClick={() => setCalcOpen(false)}
                  className="w-8 h-8 rounded-lg border border-slate-500 bg-slate-600/80 hover:bg-slate-600 flex items-center justify-center text-red-400 hover:text-red-300 transition cursor-pointer"
                >
                  <FiX className="text-base stroke-[2.5]" />
                </button>
              </div>

              <input
                type="text"
                readOnly
                value={calcExpr}
                placeholder="0"
                aria-label="Calculator display"
                className="w-full h-12 px-3.5 mb-3.5 rounded-lg bg-slate-100 border border-slate-300 text-slate-900 text-right text-lg font-bold tracking-wider shadow-inner focus:outline-none"
              />

              <div className="grid grid-cols-4 gap-2.5 text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => handleCalcAppend("(")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  (
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend(")")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  )
                </button>
                <button
                  type="button"
                  onClick={handleCalcSqrt}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  √
                </button>
                <button
                  type="button"
                  onClick={handleCalcSquare}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  x²
                </button>

                <button
                  type="button"
                  onClick={handleCalcClear}
                  className="h-11 rounded-lg border border-red-400 bg-red-500 hover:bg-red-600 active:scale-95 transition cursor-pointer font-bold"
                >
                  C
                </button>
                <button
                  type="button"
                  aria-label="Backspace"
                  onClick={handleCalcBackspace}
                  className="h-11 rounded-lg border border-amber-400 bg-amber-500 hover:bg-amber-600 active:scale-95 transition cursor-pointer flex items-center justify-center"
                >
                  <FiDelete className="text-base" />
                </button>
                <button
                  type="button"
                  onClick={handleCalcAns}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  Ans
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("÷")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer text-base"
                >
                  ÷
                </button>

                <button
                  type="button"
                  onClick={() => handleCalcAppend("7")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  7
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("8")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  8
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("9")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  9
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("×")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer text-base"
                >
                  ×
                </button>

                <button
                  type="button"
                  onClick={() => handleCalcAppend("4")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  4
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("5")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  5
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("6")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  6
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("−")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer text-base"
                >
                  −
                </button>

                <button
                  type="button"
                  onClick={() => handleCalcAppend("1")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  1
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("2")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  2
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("3")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  3
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("+")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer text-base"
                >
                  +
                </button>

                <button
                  type="button"
                  onClick={() => handleCalcAppend("%")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  %
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("0")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend(".")}
                  className="h-11 rounded-lg border border-slate-500 bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  .
                </button>
                <button
                  type="button"
                  onClick={handleCalcEquals}
                  style={{ backgroundColor: "var(--secondary)" }}
                  className="h-11 rounded-lg border border-white/20 hover:opacity-95 active:scale-95 transition cursor-pointer text-base font-bold"
                >
                  =
                </button>
              </div>

              <button
                type="button"
                onClick={applyCalcToReceive}
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="mt-3 w-full h-9 rounded-lg border border-white/30 text-xs font-bold hover:opacity-95 transition cursor-pointer"
              >
                Use in Receive Amount
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
