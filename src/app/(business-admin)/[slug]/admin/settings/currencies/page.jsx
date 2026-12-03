"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { FiSearch, FiMoreVertical, FiCheck } from "react-icons/fi";
import { toast } from "sonner";
import { useLocalePreferences } from "@/lib/locale-context";

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function CurrenciesListPage() {
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [notice, setNotice] = useState("");
  const menuRef = useRef(null);
  const { currencies: activeCurrencies, currency, setCurrency } = useLocalePreferences();
  const currencies = useMemo(
    () => activeCurrencies.map((item) => ({
      ...item,
      id: item.code,
      isDefault: item.code === currency.code,
    })),
    [activeCurrencies, currency]
  );

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return currencies;
    return currencies.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.countryName.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.symbol.toLowerCase().includes(q) ||
        (item.isDefault ? "yes" : "no").includes(q)
    );
  }, [currencies, searchText]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const defaultCurrency = useMemo(
    () => currencies.find((item) => item.isDefault),
    [currencies]
  );

  const handleSetDefault = async (id) => {
    const target = currencies.find((c) => c.id === id);
    if (!target) return;
    try {
      await setCurrency(target.code);
      setOpenMenuId(null);
      setNotice(`${target.name} (${target.code}) set as default currency.`);
    } catch (error) {
      toast.error(error.message || "Could not update your currency.");
    }
  };

  return (
    <motion.div
      ref={menuRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex flex-wrap items-center justify-between gap-2.5">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Currencies List
        </h1>
        {defaultCurrency && (
          <span
            style={{
              backgroundColor: "var(--light)",
              color: "var(--primary)",
              borderColor: "var(--secondary)",
            }}
            className="inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold"
          >
            Default: {defaultCurrency.code} ({defaultCurrency.symbol})
          </span>
        )}
      </div>

      {notice && (
        <div
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
            borderColor: "var(--secondary)",
          }}
          className="mx-4 sm:mx-5 mt-3 px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="btn btn-ghost btn-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-600">Show</span>
            <select
              aria-label="Show entries"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className={`select select-bordered select-sm h-9 min-h-9 w-20 rounded-md bg-white text-xs text-slate-700 font-medium ${INPUT_BORDER}`}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="flex items-stretch flex-1 sm:w-64 min-w-0">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search..."
              aria-label="Search currencies"
              className={`input input-bordered h-9 flex-1 min-w-0 rounded-l-md rounded-r-none border-r-0 bg-white text-xs text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
            <button
              type="button"
              aria-label="Search"
              style={{ backgroundColor: "var(--primary)" }}
              className="w-9 h-9 rounded-r-md flex items-center justify-center text-white hover:opacity-95 transition cursor-pointer shrink-0"
            >
              <FiSearch className="text-sm" />
            </button>
          </div>
        </div>
      </div>

      {/* Tablet & Desktop Table View */}
      <div className="hidden md:block overflow-x-auto border-t border-slate-300">
        <table className="table table-sm w-full border-collapse">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-300 text-xs font-semibold">
              <th className="py-3 pl-4 w-16 text-left border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Name
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Country Name
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Code
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Symbol
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Default
              </th>
              <th className="py-3 pr-4 w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No currencies found.
                </td>
              </tr>
            ) : (
              visibleRows.map((item, index) => {
                const isMenuOpen = openMenuId === item.id;
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 pl-4 text-left font-medium text-slate-700 tabular-nums border-r border-slate-200">
                      {index + 1}
                    </td>
                    <td className="py-3 text-center font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                      {item.name}
                    </td>
                    <td className="py-3 text-center text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.countryName}
                    </td>
                    <td className="py-3 text-center font-semibold text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {item.code}
                    </td>
                    <td className="py-3 text-center font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                      {item.symbol}
                    </td>
                    <td className="py-3 text-center whitespace-nowrap border-r border-slate-200">
                      <span
                        style={
                          item.isDefault
                            ? { backgroundColor: "var(--primary)" }
                            : undefined
                        }
                        className={`inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded text-[10px] font-bold text-white leading-tight ${
                          item.isDefault ? "" : "bg-rose-500"
                        }`}
                      >
                        {item.isDefault ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-center relative">
                      <button
                        type="button"
                        aria-label={`Actions for ${item.name}`}
                        onClick={() =>
                          setOpenMenuId((prev) =>
                            prev === item.id ? null : item.id
                          )
                        }
                        className="btn btn-ghost btn-xs btn-square text-slate-700 hover:bg-slate-100"
                      >
                        <FiMoreVertical className="text-sm" />
                      </button>

                      {isMenuOpen && (
                        <div className="absolute right-6 top-10 z-30 w-40 rounded-lg border border-slate-300 bg-white shadow-lg py-1 text-left">
                          <button
                            type="button"
                            onClick={() => handleSetDefault(item.id)}
                            className="w-full px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                          >
                            <FiCheck className="text-xs text-emerald-600" />
                            <span>
                              {item.isDefault
                                ? "Default Active"
                                : "Set as Default"}
                            </span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (< md) */}
      <div className="md:hidden divide-y divide-slate-200 border-t border-slate-300">
        {visibleRows.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            No currencies found.
          </div>
        ) : (
          visibleRows.map((item, index) => (
            <div key={item.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-sm text-slate-800 truncate">
                    #{index + 1} • {item.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {item.countryName} • {item.code} ({item.symbol})
                  </p>
                </div>

                <span
                  style={
                    item.isDefault
                      ? { backgroundColor: "var(--primary)" }
                      : undefined
                  }
                  className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold text-white shrink-0 ${
                    item.isDefault ? "" : "bg-rose-500"
                  }`}
                >
                  {item.isDefault ? "Yes" : "No"}
                </span>
              </div>

              {!item.isDefault && (
                <div className="pt-1.5 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleSetDefault(item.id)}
                    className="btn btn-xs border border-slate-300 bg-white rounded-md gap-1"
                  >
                    <FiCheck className="text-xs text-emerald-600" />
                    <span>Set Default</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Bottom Summary Footer */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50/80 border-t border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Showing{" "}
          <strong className="text-slate-800">{visibleRows.length}</strong> of{" "}
          <strong className="text-slate-800">{filteredRows.length}</strong>{" "}
          entries
        </span>
        <span className="font-semibold text-slate-800 tabular-nums">
          Total Currencies:{" "}
          <span style={{ color: "var(--primary)" }}>
            {filteredRows.length}
          </span>
        </span>
      </div>
    </motion.div>
  );
}