"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiPlus,
  FiSearch,
  FiFileText,
  FiGrid,
  FiPrinter,
  FiMoreVertical,
  FiCheck,
  FiTrash2,
  FiStar,
  FiRefreshCw,
} from "react-icons/fi";
import Link from "next/link";
import { toast } from "sonner";
import { settingsApi } from "@/lib/api";
import { useLocalePreferences } from "@/lib/locale-context";

const fieldStyle = {
  backgroundColor: "var(--light)",
  borderColor: "var(--secondary)",
};

export default function CurrencyListPage() {
  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageSize, setPageSize] = useState(20);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const { refresh: refreshLocale } = useLocalePreferences();

  useEffect(() => {
    let active = true;
    settingsApi.currencies()
      .then(({ currencies: items }) => {
        if (active) setCurrencies(items);
      })
      .catch((error) => toast.error(error.message || "Could not load currencies."))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const closeMenu = () => setOpenMenuId(null);
    if (openMenuId !== null) {
      window.addEventListener("click", closeMenu);
    }
    return () => window.removeEventListener("click", closeMenu);
  }, [openMenuId]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? "" : prev));
    }, 2600);
  };

  const filteredCurrencies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return currencies;
    return currencies.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.countryName.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    );
  }, [currencies, searchQuery]);

  const visibleRows = useMemo(
    () => filteredCurrencies.slice(0, pageSize),
    [filteredCurrencies, pageSize]
  );

  const allVisibleSelected =
    visibleRows.length > 0 &&
    visibleRows.every((row) => selectedIds.includes(row.id));

  const handleToggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleRows.map((row) => row.id));
    }
  };

  const handleToggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleMakeDefault = async (id) => {
    try {
      await settingsApi.updateCurrency(id, { isDefault: true });
      const { currencies: items } = await settingsApi.currencies();
      setCurrencies(items);
      await refreshLocale();
      setOpenMenuId(null);
      showToast("Default currency updated");
    } catch (error) {
      toast.error(error.message || "Could not update default currency.");
    }
  };

  const handleToggleStatus = async (id) => {
    const currency = currencies.find((item) => item.id === id);
    if (!currency) return;
    try {
      await settingsApi.updateCurrency(id, {
        status: currency.status === "Active" ? "Inactive" : "Active",
      });
      const { currencies: items } = await settingsApi.currencies();
      setCurrencies(items);
      await refreshLocale();
      setOpenMenuId(null);
    } catch (error) {
      toast.error(error.message || "Could not update currency status.");
    }
  };

  const handleDeleteCurrency = async (id) => {
    try {
      await settingsApi.deleteCurrency(id);
      setCurrencies((prev) => prev.filter((item) => item.id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      setOpenMenuId(null);
      await refreshLocale();
      showToast("Currency removed");
    } catch (error) {
      toast.error(error.message || "Could not delete currency.");
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "SL",
      "Name",
      "Country Name",
      "Code",
      "Symbol",
      "Rate",
      "Status",
      "Default",
    ];
    const rows = filteredCurrencies.map((c, index) => [
      index + 1,
      `"${c.name}"`,
      `"${c.countryName}"`,
      c.code,
      `"${c.symbol}"`,
      c.rate,
      c.status,
      c.isDefault ? "Yes" : "No",
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "currency-list.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{ borderColor: "var(--light)" }}
      className="bg-white rounded-2xl border shadow-xs p-4 sm:p-6 space-y-4"
    >
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1
            style={{ color: "var(--primary)" }}
            className="text-base sm:text-lg font-bold"
          >
            Currency List
          </h1>

          {toastMessage && (
            <span
              style={{
                backgroundColor: "var(--light)",
                color: "var(--primary)",
                borderColor: "var(--secondary)",
              }}
              className="inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-xs font-semibold"
            >
              <FiCheck className="text-xs" />
              {toastMessage}
            </span>
          )}
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          type="button"
          style={{
            background:
              "linear-gradient(90deg, var(--primary), var(--secondary))",
          }}
          className="btn btn-sm h-9 border-0 text-white rounded-lg px-3.5 gap-1.5 font-semibold shadow-sm hover:opacity-95"
        >
          <FiPlus className="text-sm" />
          <Link href="/super-admin/settings/currencies/new"><span>Add Currency</span></Link>
        </motion.button>
      </div>

      {/* Toolbar: Page Size & Search Left, Export Icons Right */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Rows per page"
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            style={fieldStyle}
            className="select select-bordered border h-9 min-h-9 w-24 rounded-lg text-xs font-medium text-slate-700 focus:bg-white focus:outline-none cursor-pointer"
          >
            <option value={10}>Show 10</option>
            <option value={20}>Show 20</option>
            <option value={50}>Show 50</option>
            <option value={100}>Show 100</option>
          </select>

          <div
            style={fieldStyle}
            className="flex items-center rounded-lg border overflow-hidden h-9 w-56 sm:w-64"
          >
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-full px-3 bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              aria-label="Search currency"
              style={{ backgroundColor: "var(--primary)" }}
              className="h-full px-3 text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <FiSearch className="text-xs" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={handleExportCsv}
            title="Export CSV"
            className="p-2 rounded-lg text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
          >
            <FiFileText className="text-base" />
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            title="Export Excel"
            className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
          >
            <FiGrid className="text-base" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            title="Print List"
            className="p-2 rounded-lg text-sky-600 hover:bg-sky-50 transition-colors cursor-pointer"
          >
            <FiPrinter className="text-base" />
          </button>
        </div>
      </div>

      {/* Currency Table */}
      <div
        style={{ borderColor: "var(--light)" }}
        className="overflow-x-auto rounded-xl border"
      >
        <table className="table w-full text-center">
          <thead
            style={{
              backgroundColor: "var(--light)",
              color: "var(--primary)",
            }}
            className="text-xs font-bold"
          >
            <tr>
              <th className="w-11">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={handleToggleSelectAll}
                  aria-label="Select all currencies"
                  className="checkbox checkbox-xs rounded"
                />
              </th>
              <th className="w-14">SL.</th>
              <th className="text-center">Name</th>
              <th className="text-center">Country Name</th>
              <th className="text-center">Code</th>
              <th className="text-center">Symbol</th>
              <th className="text-center">Rate</th>
              <th className="text-center">Status</th>
              <th className="text-center">Default</th>
              <th className="w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {loading ? (
              <tr><td colSpan={10} className="py-10 text-center text-slate-400">Loading currencies...</td></tr>
            ) : visibleRows.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-10 text-center text-slate-400">
                  No matching currencies found.
                </td>
              </tr>
            ) : (
              visibleRows.map((item, idx) => (
                <tr
                  key={item.id}
                  className="hover:bg-light/40 transition-colors"
                >
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => handleToggleRowSelect(item.id)}
                      aria-label={`Select ${item.name}`}
                      className="checkbox checkbox-xs rounded"
                    />
                  </td>
                  <td className="font-medium text-slate-600">{idx + 1}</td>
                  <td className="text-slate-700 whitespace-nowrap">
                    {item.name}
                  </td>
                  <td className="text-slate-600 whitespace-nowrap">
                    {item.countryName}
                  </td>
                  <td className="font-medium text-slate-700 whitespace-nowrap">
                    {item.code}
                  </td>
                  <td className="text-slate-700 whitespace-nowrap">
                    {item.symbol}
                  </td>
                  <td className="text-slate-700 whitespace-nowrap">
                    {item.rate}
                  </td>
                  <td>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        item.status === "Active"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        item.isDefault
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-600"
                      }`}
                    >
                      {item.isDefault ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="relative">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId((prev) =>
                          prev === item.id ? null : item.id
                        );
                      }}
                      aria-label={`Actions for ${item.name}`}
                      style={{ color: "var(--primary)" }}
                      className="btn btn-ghost btn-xs btn-square hover:bg-light"
                    >
                      <FiMoreVertical className="text-sm" />
                    </button>

                    {openMenuId === item.id && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        style={{ borderColor: "var(--light)" }}
                        className="absolute right-8 top-8 z-30 w-40 rounded-xl border bg-white shadow-lg py-1 text-left"
                      >
                        <button
                          type="button"
                          onClick={() => handleMakeDefault(item.id)}
                          style={{ color: "var(--primary)" }}
                          className="w-full px-3 py-1.5 text-xs hover:bg-light/60 flex items-center gap-2 cursor-pointer font-medium"
                        >
                          <FiStar className="text-xs" />
                          <span>Make Default</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item.id)}
                          className="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-light/60 flex items-center gap-2 cursor-pointer font-medium"
                        >
                          <FiRefreshCw className="text-xs" />
                          <span>
                            {item.status === "Active"
                              ? "Set Inactive"
                              : "Set Active"}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteCurrency(item.id)}
                          className="w-full px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer font-medium"
                        >
                          <FiTrash2 className="text-xs" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}