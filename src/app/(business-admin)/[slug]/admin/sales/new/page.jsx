"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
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
import { customersApi, productsApi, salesApi } from "@/lib/api";
import { formatNumber, getCurrencySymbol } from "@/lib/locale-context";

const formatAmount = (num) => {
  const safe = Number.isFinite(num) ? num : 0;
  return formatNumber(safe, {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

// Safe arithmetic expression parser (supports +, -, *, /, %, parentheses)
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

export default function PosPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug;
  const baseHref = slug ? `/${slug}/admin` : "/admin";

  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedManufacturer, setSelectedManufacturer] =
    useState("All Manufacturers");
  const [searchQuery, setSearchQuery] = useState("");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");

  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [cart, setCart] = useState([]);
  const [receiveAmount, setReceiveAmount] = useState(0);
  const [paymentType, setPaymentType] = useState("Cash");
  const [extraPayments, setExtraPayments] = useState([]);
  const [gstRate, setGstRate] = useState(0);
  const [discountRate, setDiscountRate] = useState(0);
  const [deliveryCost, setDeliveryCost] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const [savingSale, setSavingSale] = useState(false);

  // Calculator Modal State
  const [calcOpen, setCalcOpen] = useState(false);
  const [calcExpr, setCalcExpr] = useState("");
  const [lastAns, setLastAns] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setCatalogSearch(searchQuery.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      setCatalogLoading(true);
      setCatalogError("");
      try {
        const result = await productsApi.list({
          page: 1,
          limit: 100,
          search: catalogSearch,
        });
        const products = (result.products || []).map((product) => {
          const name = String(product.name || "").trim();
          const price = Number(product.salePrice);
          const medicineType = String(
            product.medicineType || product.categoryName || product.unit || ""
          ).trim();

          return {
            id: String(product._id),
            name,
            code: String(product.sku || product.barcode || ""),
            batch: String(product.batch || product.sku || product.barcode || "—"),
            category: medicineType,
            manufacturer: String(product.companyName || product.manufacturer || "").trim(),
            price: Number.isFinite(price) ? price : 0,
            stock: Number(product.stock) || 0,
            tag: name.toUpperCase(),
            sub: String(product.strength || medicineType).trim(),
          };
        });

        if (active) {
          setCatalogProducts(products);
          setCatalogError("");
        }
      } catch (error) {
        if (active) setCatalogError(error.message);
      } finally {
        if (active) setCatalogLoading(false);
      }
    };

    loadProducts();
    return () => {
      active = false;
    };
  }, [catalogSearch]);

  useEffect(() => {
    let active = true;
    customersApi.list({ limit: 1000 })
      .then((result) => {
        if (active) {
          setCustomers((result.customers || []).map((customer) => ({
            ...customer,
            id: String(customer._id),
          })));
        }
      })
      .catch((error) => {
        if (active) setStatusMessage(`Could not load customers: ${error.message}`);
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => [
      "All Categories",
      ...new Set(catalogProducts.map((item) => item.category).filter(Boolean)),
    ],
    [catalogProducts]
  );
  const manufacturers = useMemo(
    () => [
      "All Manufacturers",
      ...new Set(catalogProducts.map((item) => item.manufacturer).filter(Boolean)),
    ],
    [catalogProducts]
  );

  const filteredProducts = useMemo(() => {
    return catalogProducts.filter((item) => {
      const matchCat =
        selectedCategory === "All Categories" ||
        item.category === selectedCategory;
      const matchMfg =
        selectedManufacturer === "All Manufacturers" ||
        item.manufacturer === selectedManufacturer;
      return matchCat && matchMfg;
    });
  }, [catalogProducts, selectedCategory, selectedManufacturer]);

  const addToCart = (product) => {
    setStatusMessage("");
    if (product.stock <= 0) {
      setStatusMessage(`${product.name} is out of stock.`);
      return;
    }
    const existing = cart.find((row) => row.id === product.id);
    if (existing && existing.qty >= product.stock) {
      setStatusMessage(`Only ${product.stock} units of ${product.name} are in stock.`);
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex((row) => row.id === product.id);
      if (idx > -1) {
        return prev.map((row, i) =>
          i === idx ? { ...row, qty: row.qty + 1 } : row
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    const currentItem = cart.find((row) => row.id === id);
    if (delta > 0 && currentItem && currentItem.qty + delta > currentItem.stock) {
      setStatusMessage(`Only ${currentItem.stock} units of ${currentItem.name} are in stock.`);
      return;
    }
    setCart((prev) =>
      prev
        .map((row) => (row.id === id ? { ...row, qty: row.qty + delta } : row))
        .filter((row) => row.qty > 0)
    );
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((row) => row.id !== id));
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

  const handleReset = () => {
    setCart([]);
    setReceiveAmount(0);
    setExtraPayments([]);
    setGstRate(0);
    setDiscountRate(0);
    setDeliveryCost(0);
    setSelectedCustomer("");
    setStatusMessage("POS cart reset.");
  };

  const handleSaveSale = async (shouldPrint = false) => {
    if (cart.length === 0) {
      setStatusMessage("Please add at least one product to cart.");
      return;
    }
    if (dueAmount > 0 && !selectedCustomer) {
      setStatusMessage("Select a customer before completing a sale with an outstanding due.");
      return;
    }

    setSavingSale(true);
    setStatusMessage("");
    try {
      const result = await salesApi.create({
        items: cart.map((item) => ({ productId: item.id, quantity: item.qty })),
        customerId: selectedCustomer || null,
        receivedAmount: Number(receiveAmount) || 0,
        paymentType,
        extraPayments: extraPayments.map((payment) => ({
          amount: Number(payment.amount) || 0,
          type: payment.type || "Cash",
        })),
        gstRate: Number(gstRate) || 0,
        discountRate: Number(discountRate) || 0,
        deliveryCost: Number(deliveryCost) || 0,
      });
      const completedSale = result.sale;
      setCatalogProducts((previous) => previous.map((product) => {
        const soldItem = cart.find((item) => item.id === product.id);
        return soldItem ? { ...product, stock: Math.max(0, product.stock - soldItem.qty) } : product;
      }));
      setCart([]);
      setReceiveAmount(0);
      setExtraPayments([]);
      setGstRate(0);
      setDiscountRate(0);
      setDeliveryCost(0);
      setSelectedCustomer("");
      setStatusMessage(`Sale #${completedSale.invoiceNo} saved successfully. Stock has been updated.`);
      if (shouldPrint) {
        router.push(`${baseHref}/sales/${completedSale._id}?print=1`);
      }
    } catch (error) {
      setStatusMessage(`Could not complete sale: ${error.message}`);
    } finally {
      setSavingSale(false);
    }
  };

  // Calculator Actions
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
    if (!calcOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setCalcOpen(false);
      } else if (/^[0-9+\-*/().%]$/.test(e.key)) {
        e.preventDefault();
        handleCalcAppend(e.key);
      } else if (e.key === "Enter") {
        e.preventDefault();
        handleCalcEquals();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleCalcBackspace();
      } else if (e.key === "Escape" || e.key.toLowerCase() === "c") {
        if (e.key.toLowerCase() === "c") {
          e.preventDefault();
          handleCalcClear();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    calcOpen,
    handleCalcAppend,
    handleCalcEquals,
    handleCalcBackspace,
    handleCalcClear,
  ]);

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

      {/* Responsive Two-Column POS Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL: Catalog & Filters */}
        <div className="xl:col-span-7 min-w-0 bg-white border border-slate-200 rounded-lg p-3 sm:p-4 space-y-3">
          {/* Top 2 Select Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
            <select
              aria-label="Select a category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="select select-bordered select-sm h-10 w-full min-w-0 rounded-md bg-white border-slate-300 text-xs sm:text-sm text-slate-700 font-normal focus:outline-none focus:border-[var(--primary)]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All Categories" ? "Select a category" : cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Select a Manufacturer"
              value={selectedManufacturer}
              onChange={(e) => setSelectedManufacturer(e.target.value)}
              className="select select-bordered select-sm h-10 w-full min-w-0 rounded-md bg-white border-slate-300 text-xs sm:text-sm text-slate-700 font-normal focus:outline-none focus:border-[var(--primary)]"
            >
              {manufacturers.map((mfg) => (
                <option key={mfg} value={mfg}>
                  {mfg === "All Manufacturers" ? "Select a Manufacturer" : mfg}
                </option>
              ))}
            </select>
          </div>

          {/* Search Input + '+' Square Button */}
          <div className="flex items-stretch min-w-0">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Scan / Search Product by Code or Name"
              className="input input-bordered h-10 flex-1 min-w-0 rounded-l-md rounded-r-none bg-white border-slate-300 border-r-0 text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)]"
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (filteredProducts[0]) addToCart(filteredProducts[0]);
              }}
              aria-label="Add product"
              style={{ backgroundColor: "var(--primary)" }}
              className="w-11 h-10 rounded-r-md flex items-center justify-center text-white hover:opacity-95 transition cursor-pointer shrink-0"
            >
              <FiPlus className="text-lg stroke-[2.5]" />
            </motion.button>
          </div>

          {/* Responsive Product Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3 pt-1">
            {filteredProducts.map((product) => (
              <motion.button
                key={product.id}
                type="button"
                disabled={product.stock <= 0}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => addToCart(product)}
                className="group text-left min-w-0 bg-white border border-slate-200 hover:border-[var(--secondary)] rounded-md p-2 sm:p-2.5 flex flex-col justify-between transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div
                  style={{ backgroundColor: "var(--light)" }}
                  className="h-20 sm:h-24 w-full rounded-sm flex flex-col items-center justify-center px-1.5 text-center mb-2 border border-slate-100"
                >
                  <span
                    style={{ color: "var(--primary)" }}
                    className="text-[11px] font-extrabold tracking-wide leading-tight line-clamp-1"
                  >
                    {product.tag}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500 mt-0.5">
                    {product.sub}
                  </span>
                </div>

                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-medium text-slate-700 truncate group-hover:text-[var(--primary)] transition-colors">
                    {product.name}
                  </p>
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {getCurrencySymbol()}{formatAmount(product.price)}
                  </p>
                  {product.stock <= 0 && (
                    <p className="text-[10px] font-semibold text-rose-500">Out of stock</p>
                  )}
                </div>
              </motion.button>
            ))}

            {catalogLoading && (
              <div className="col-span-full py-12 text-center text-xs text-slate-400">
                Loading products...
              </div>
            )}

            {!catalogLoading && catalogError && (
              <div role="alert" className="col-span-full py-12 text-center text-xs text-rose-600">
                Could not load products: {catalogError}
              </div>
            )}

            {!catalogLoading && !catalogError && filteredProducts.length === 0 && (
              <div className="col-span-full py-12 text-center text-xs text-slate-400">
                No products found.
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Quick Action, Single-Line Cart & Checkout */}
        <div
          id="pos-cart-panel"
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
                href={`${baseHref}/sales`}
                className="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition whitespace-nowrap"
              >
                Today Sales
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
                aria-label="Reset POS"
                onClick={handleReset}
                className="w-8 h-8 rounded bg-orange-500 hover:bg-orange-600 flex items-center justify-center text-white cursor-pointer transition shrink-0"
              >
                <FiPower className="text-sm" />
              </button>
            </div>
          </div>

          {/* Customer Selector + '+' Button */}
          <div className="flex items-stretch min-w-0">
            <select
              aria-label="Select Customer"
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
              className="select select-bordered h-10 flex-1 min-w-0 rounded-l-md rounded-r-none bg-white border-slate-300 border-r-0 text-xs sm:text-sm text-slate-700 font-normal focus:outline-none focus:border-[var(--primary)]"
            >
              <option value="">Select Customer</option>
              {customers.map((cust) => (
                <option key={cust.id} value={cust.id}>
                  {cust.name}
                </option>
              ))}
            </select>
            <Link
              href={`${baseHref}/customers/all-customers`}
              aria-label="Add Customer"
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
                  <th className="py-2 px-1.5 text-left">Items</th>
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
                        key={row.id}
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
                              onClick={() => updateQty(row.id, -1)}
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
                              onClick={() => updateQty(row.id, 1)}
                              disabled={row.qty >= row.stock}
                              className="w-4 h-4 rounded border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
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
                            onClick={() => removeItem(row.id)}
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

          {/* Payment & Summary Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 pt-1 text-xs text-slate-700">
            {/* Receive Amount */}
            <div className="flex min-w-0 flex-col gap-1.5">
              <label htmlFor="pos-receive" className="text-slate-700">
                Receive Amount
              </label>
              <input
                id="pos-receive"
                type="number"
                min={0}
                value={receiveAmount}
                onChange={(e) => setReceiveAmount(e.target.value)}
                className="input input-bordered input-sm h-9 w-full min-w-0 rounded-md bg-white border-slate-300 text-xs text-slate-800 focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            {/* Total */}
            <div className="flex items-center justify-between gap-2 py-1 sm:py-0 min-w-0">
              <span className="text-sm font-bold text-slate-900">Total</span>
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                {getCurrencySymbol()}{formatAmount(grandTotal)}
              </span>
            </div>

            {/* Change Amount */}
            <div className="flex min-w-0 flex-col gap-1.5">
              <label htmlFor="pos-change" className="text-slate-700">
                Change Amount
              </label>
              <input
                id="pos-change"
                type="text"
                readOnly
                value={formatAmount(changeAmount)}
                className="input input-bordered input-sm h-9 w-full min-w-0 rounded-md bg-white border-slate-300 text-xs text-slate-800 focus:outline-none"
              />
            </div>

            {/* GST */}
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="text-slate-700">GST</span>
              <div className="grid w-full min-w-0 grid-cols-2 gap-1.5">
                <select
                  aria-label="Select GST"
                  value={gstRate}
                  onChange={(e) => setGstRate(Number(e.target.value))}
                  className="select select-bordered select-sm h-9 w-full min-w-0 rounded-md bg-white border-slate-300 text-xs text-slate-700 font-normal focus:outline-none"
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
                  className="input input-bordered input-sm h-9 w-full min-w-0 rounded-md bg-white border-slate-300 text-xs text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Due Amount */}
            <div className="flex min-w-0 flex-col gap-1.5">
              <label htmlFor="pos-due" className="text-slate-700">
                Due Amount
              </label>
              <input
                id="pos-due"
                type="text"
                readOnly
                value={formatAmount(dueAmount)}
                className="input input-bordered input-sm h-9 w-full min-w-0 rounded-md bg-white border-slate-300 text-xs text-slate-800 focus:outline-none"
              />
            </div>

            {/* Discount */}
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="text-slate-700">Discount</span>
              <div className="grid w-full min-w-0 grid-cols-2 gap-1.5">
                <select
                  aria-label="Select Discount"
                  value={discountRate}
                  onChange={(e) => setDiscountRate(Number(e.target.value))}
                  className="select select-bordered select-sm h-9 w-full min-w-0 rounded-md bg-white border-slate-300 text-xs text-slate-700 font-normal focus:outline-none"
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
                  className="input input-bordered input-sm h-9 w-full min-w-0 rounded-md bg-white border-slate-300 text-xs text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Payment Type + Add Payment */}
            <div className="space-y-1 min-w-0">
              <div className="flex min-w-0 flex-col gap-1.5">
                <label
                  htmlFor="pos-payment-type"
                  className="text-slate-700"
                >
                  Payment Type
                </label>
                <select
                  id="pos-payment-type"
                  value={paymentType}
                  onChange={(e) => setPaymentType(e.target.value)}
                  className="select select-bordered select-sm h-9 w-full min-w-0 rounded-md bg-white border-slate-300 text-xs text-slate-800 font-normal focus:outline-none"
                >
                  <option value="Cash">Cash</option>
                  <option value="bKash">bKash</option>
                  <option value="Card">Card</option>
                  <option value="SSLCommerz">SSLCommerz</option>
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

            {/* Delivery Cost */}
            <div className="flex min-w-0 flex-col gap-1.5">
              <label htmlFor="pos-delivery" className="text-slate-700">
                Delivery Cost
              </label>
              <input
                id="pos-delivery"
                type="number"
                min={0}
                value={deliveryCost}
                onChange={(e) => setDeliveryCost(e.target.value)}
                className="input input-bordered input-sm h-9 w-full min-w-0 rounded-md bg-white border-slate-300 text-xs text-slate-800 focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          {extraPayments.length > 0 && (
            <div className="space-y-1.5 bg-slate-50 border border-slate-200 rounded-md p-2.5 text-xs">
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
                    className="input input-bordered input-xs h-8 w-28 sm:w-36 bg-white"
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
              onClick={handleReset}
              className="h-10 rounded-md border border-amber-500 bg-white hover:bg-amber-50/50 text-amber-600 text-xs sm:text-sm font-medium transition cursor-pointer"
            >
              Reset
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSaveSale(false)}
              disabled={savingSale}
              style={{
                borderColor: "var(--primary)",
                color: "var(--primary)",
              }}
              className="h-10 rounded-md border bg-white hover:bg-[var(--light)]/40 text-xs sm:text-sm font-medium transition cursor-pointer"
            >
              {savingSale ? "Saving..." : "Save"}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSaveSale(true)}
              disabled={savingSale}
              style={{
                backgroundColor: "var(--secondary)",
                borderColor: "var(--secondary)",
              }}
              className="h-10 rounded-md border hover:opacity-95 text-white text-xs sm:text-sm font-medium transition cursor-pointer"
            >
              {savingSale ? "Saving..." : "Save & Print"}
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
          href="#pos-cart-panel"
          style={{ backgroundColor: "var(--primary)" }}
          className="btn btn-sm border-0 text-white rounded-lg shrink-0"
        >
          View Cart
        </a>
      </div>

      {/* Calculator Modal Matching Screenshot */}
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
              className="relative z-10 w-full max-w-[330px] rounded-2xl p-4 shadow-2xl text-white select-none"
            >
              {/* Top Close Button */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold tracking-wide text-white/90">
                  POS Calculator (Ans: {formatAmount(lastAns)})
                </span>
                <button
                  type="button"
                  aria-label="Close calculator"
                  onClick={() => setCalcOpen(false)}
                  className="w-8 h-8 rounded-lg bg-slate-600/80 hover:bg-slate-600 flex items-center justify-center text-red-400 hover:text-red-300 transition cursor-pointer"
                >
                  <FiX className="text-base stroke-[2.5]" />
                </button>
              </div>

              {/* Display Screen */}
              <input
                type="text"
                readOnly
                value={calcExpr}
                placeholder="0"
                aria-label="Calculator display"
                className="w-full h-12 px-3.5 mb-3.5 rounded-lg bg-slate-100 text-slate-900 text-right text-lg font-bold tracking-wider shadow-inner focus:outline-none"
              />

              {/* Keypad Grid */}
              <div className="grid grid-cols-4 gap-2.5 text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => handleCalcAppend("(")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  (
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend(")")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  )
                </button>
                <button
                  type="button"
                  onClick={handleCalcSqrt}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  √
                </button>
                <button
                  type="button"
                  onClick={handleCalcSquare}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  x²
                </button>

                <button
                  type="button"
                  onClick={handleCalcClear}
                  className="h-11 rounded-lg bg-red-500 hover:bg-red-600 active:scale-95 transition cursor-pointer font-bold"
                >
                  C
                </button>
                <button
                  type="button"
                  aria-label="Backspace"
                  onClick={handleCalcBackspace}
                  className="h-11 rounded-lg bg-amber-500 hover:bg-amber-600 active:scale-95 transition cursor-pointer flex items-center justify-center"
                >
                  <FiDelete className="text-base" />
                </button>
                <button
                  type="button"
                  onClick={handleCalcAns}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  Ans
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("÷")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer text-base"
                >
                  ÷
                </button>

                <button
                  type="button"
                  onClick={() => handleCalcAppend("7")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  7
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("8")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  8
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("9")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  9
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("×")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer text-base"
                >
                  ×
                </button>

                <button
                  type="button"
                  onClick={() => handleCalcAppend("4")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  4
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("5")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  5
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("6")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  6
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("−")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer text-base"
                >
                  −
                </button>

                <button
                  type="button"
                  onClick={() => handleCalcAppend("1")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  1
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("2")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  2
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("3")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  3
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("+")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer text-base"
                >
                  +
                </button>

                <button
                  type="button"
                  onClick={() => handleCalcAppend("%")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  %
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend("0")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => handleCalcAppend(".")}
                  className="h-11 rounded-lg bg-slate-600 hover:bg-slate-500 active:scale-95 transition cursor-pointer"
                >
                  .
                </button>
                <button
                  type="button"
                  onClick={handleCalcEquals}
                  style={{ backgroundColor: "var(--secondary)" }}
                  className="h-11 rounded-lg hover:opacity-95 active:scale-95 transition cursor-pointer text-base font-bold"
                >
                  =
                </button>
              </div>

              {/* Use Result in Receive Amount */}
              <button
                type="button"
                onClick={applyCalcToReceive}
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="mt-3 w-full h-9 rounded-lg text-xs font-bold hover:opacity-95 transition cursor-pointer"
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