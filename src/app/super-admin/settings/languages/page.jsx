"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiSearch,
  FiMoreVertical,
  FiStar,
  FiTrash2,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import { toast } from "sonner";
import { settingsApi } from "@/lib/api";
import { currencyFlagEmoji, useLocalePreferences } from "@/lib/locale-context";

const fieldStyle = {
  backgroundColor: "var(--light)",
  borderColor: "var(--secondary)",
};

const FLAG_SVG_MAP = {
  sa: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="16" fill="#166534" />
      <rect x="5" y="10.5" width="14" height="1.2" rx="0.5" fill="#FFFFFF" />
      <circle cx="17" cy="9" r="1.1" fill="#FFFFFF" />
    </svg>
  ),
  us: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="16" fill="#FFFFFF" />
      <rect y="0" width="24" height="2.3" fill="#DC2626" />
      <rect y="4.6" width="24" height="2.3" fill="#DC2626" />
      <rect y="9.2" width="24" height="2.3" fill="#DC2626" />
      <rect y="13.8" width="24" height="2.2" fill="#DC2626" />
      <rect width="11" height="9" fill="#1D4ED8" />
    </svg>
  ),
  bd: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="16" fill="#047857" />
      <circle cx="10.5" cy="8" r="4.5" fill="#DC2626" />
    </svg>
  ),
  cn: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="16" fill="#DC2626" />
      <polygon points="6,3.5 7,6.2 9.8,6.2 7.5,7.9 8.4,10.6 6,8.9 3.6,10.6 4.5,7.9 2.2,6.2 5,6.2" fill="#FACC15" />
    </svg>
  ),
  fr: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="8" height="16" x="0" fill="#1D4ED8" />
      <rect width="8" height="16" x="8" fill="#FFFFFF" />
      <rect width="8" height="16" x="16" fill="#DC2626" />
    </svg>
  ),
  de: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="5.34" y="0" fill="#111827" />
      <rect width="24" height="5.34" y="5.33" fill="#DC2626" />
      <rect width="24" height="5.34" y="10.66" fill="#FACC15" />
    </svg>
  ),
  in: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="5.34" y="0" fill="#F97316" />
      <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
      <rect width="24" height="5.34" y="10.66" fill="#16A34A" />
      <circle cx="12" cy="8" r="2.1" fill="none" stroke="#1D4ED8" strokeWidth="1" />
    </svg>
  ),
  es: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="4" y="0" fill="#DC2626" />
      <rect width="24" height="8" y="4" fill="#FACC15" />
      <rect width="24" height="4" y="12" fill="#DC2626" />
    </svg>
  ),
  jp: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="16" fill="#FFFFFF" stroke="#E2E8F0" />
      <circle cx="12" cy="8" r="4.2" fill="#DC2626" />
    </svg>
  ),
  ro: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="8" height="16" x="0" fill="#1D4ED8" />
      <rect width="8" height="16" x="8" fill="#FACC15" />
      <rect width="8" height="16" x="16" fill="#DC2626" />
    </svg>
  ),
  vn: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="16" fill="#DC2626" />
      <polygon points="12,3.5 13.3,6.6 16.6,6.6 14,8.7 15,11.9 12,10 9,11.9 10,8.7 7.4,6.6 10.7,6.6" fill="#FACC15" />
    </svg>
  ),
  it: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="8" height="16" x="0" fill="#16A34A" />
      <rect width="8" height="16" x="8" fill="#FFFFFF" />
      <rect width="8" height="16" x="16" fill="#DC2626" />
    </svg>
  ),
  th: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="2.6" y="0" fill="#DC2626" />
      <rect width="24" height="2.6" y="2.6" fill="#FFFFFF" />
      <rect width="24" height="5.6" y="5.2" fill="#1E3A8A" />
      <rect width="24" height="2.6" y="10.8" fill="#FFFFFF" />
      <rect width="24" height="2.6" y="13.4" fill="#DC2626" />
    </svg>
  ),
  ba: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="16" fill="#1D4ED8" />
      <polygon points="8,1 20,1 20,15" fill="#FACC15" />
    </svg>
  ),
  nl: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="5.34" y="0" fill="#DC2626" />
      <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
      <rect width="24" height="5.34" y="10.66" fill="#1D4ED8" />
    </svg>
  ),
  pt: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="9.5" height="16" x="0" fill="#15803D" />
      <rect width="14.5" height="16" x="9.5" fill="#DC2626" />
      <circle cx="9.5" cy="8" r="3" fill="#FACC15" />
    </svg>
  ),
  pl: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="8" y="0" fill="#FFFFFF" />
      <rect width="24" height="8" y="8" fill="#DC2626" />
    </svg>
  ),
  il: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="16" fill="#FFFFFF" />
      <rect width="24" height="2.5" y="2" fill="#2563EB" />
      <rect width="24" height="2.5" y="11.5" fill="#2563EB" />
      <circle cx="12" cy="8" r="2.2" fill="none" stroke="#2563EB" strokeWidth="1.1" />
    </svg>
  ),
  hu: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="5.34" y="0" fill="#DC2626" />
      <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
      <rect width="24" height="5.34" y="10.66" fill="#16A34A" />
    </svg>
  ),
  fi: (
    <svg viewBox="0 0 24 16" className="w-6 h-4 rounded-[2px] shadow-2xs">
      <rect width="24" height="16" fill="#FFFFFF" />
      <rect width="24" height="3.2" y="6.4" fill="#1D4ED8" />
      <rect width="3.4" height="16" x="6.5" fill="#1D4ED8" />
    </svg>
  ),
};

function PillSwitch({ checked, onChange, ariaLabel }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onChange}
      style={{
        backgroundColor: checked ? "#059669" : "#CBD5E1",
      }}
      className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer"
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
          checked ? "translate-x-4.5" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export default function LanguageListPage() {
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const { refresh: refreshLocale } = useLocalePreferences();

  useEffect(() => {
    let active = true;
    settingsApi.languages()
      .then(({ languages: items }) => {
        if (active) setLanguages(items);
      })
      .catch((error) => toast.error(error.message || "Could not load languages."))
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

  const filteredLanguages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return languages;
    return languages.filter(
      (lang) =>
        lang.name.toLowerCase().includes(q) ||
        lang.locale.toLowerCase().includes(q)
    );
  }, [languages, searchQuery]);

  const totalResults = filteredLanguages.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredLanguages.slice(start, start + pageSize);
  }, [filteredLanguages, safePage, pageSize]);

  const allPageSelected =
    paginatedRows.length > 0 &&
    paginatedRows.every((row) => selectedIds.includes(row.id));

  const handleToggleSelectAll = () => {
    if (allPageSelected) {
      const pageIdSet = new Set(paginatedRows.map((r) => r.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIdSet.has(id)));
    } else {
      const merged = new Set([
        ...selectedIds,
        ...paginatedRows.map((r) => r.id),
      ]);
      setSelectedIds(Array.from(merged));
    }
  };

  const handleToggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleActive = async (id) => {
    const language = languages.find((item) => item.id === id);
    if (!language) return;
    try {
      await settingsApi.updateLanguage(language.locale, { isActive: !language.isActive });
      const { languages: items } = await settingsApi.languages();
      setLanguages(items);
      await refreshLocale();
    } catch (error) {
      toast.error(error.message || "Could not update language status.");
    }
  };

  const handleToggleDefault = async (id) => {
    const language = languages.find((item) => item.id === id);
    if (!language || language.isDefault) return;
    try {
      await settingsApi.updateLanguage(language.locale, { isDefault: true });
      const { languages: items } = await settingsApi.languages();
      setLanguages(items);
      await refreshLocale();
      showToast("Default language updated");
    } catch (error) {
      toast.error(error.message || "Could not update default language.");
    }
  };

  const handleDeleteLanguage = async (id) => {
    const language = languages.find((item) => item.id === id);
    if (!language) return;
    try {
      await settingsApi.deleteLanguage(language.locale);
      setLanguages((prev) => prev.filter((item) => item.id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      setOpenMenuId(null);
      await refreshLocale();
      showToast("Language deleted");
    } catch (error) {
      toast.error(error.message || "Could not delete language.");
    }
  };

  const startEntry = totalResults === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endEntry = Math.min(safePage * pageSize, totalResults);

  const pageNumbers = useMemo(() => {
    const maxButtons = Math.min(6, totalPages);
    let startPage = Math.max(1, safePage - Math.floor(maxButtons / 2));
    if (startPage + maxButtons - 1 > totalPages) {
      startPage = Math.max(1, totalPages - maxButtons + 1);
    }
    return Array.from({ length: maxButtons }, (_, i) => startPage + i);
  }, [safePage, totalPages]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{ borderColor: "var(--light)" }}
      className="bg-white rounded-2xl border shadow-xs p-4 sm:p-6 space-y-4"
    >
      {/* Top Toolbar: Show Select + Search Input + Toast */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Rows per page"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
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
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-full px-3 bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              aria-label="Search language"
              style={{
                background:
                  "linear-gradient(90deg, var(--primary), var(--secondary))",
              }}
              className="h-full px-3 text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <FiSearch className="text-xs" />
            </button>
          </div>
        </div>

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

      {/* Language Table */}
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
                  checked={allPageSelected}
                  onChange={handleToggleSelectAll}
                  aria-label="Select all languages on page"
                  className="checkbox checkbox-xs rounded"
                />
              </th>
              <th className="w-14">SL</th>
              <th className="w-20 text-center">Flag</th>
              <th className="text-center">Name</th>
              <th className="text-center">Locale</th>
              <th className="text-center">Is Active?</th>
              <th className="text-center">Is Default?</th>
              <th className="w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {loading ? (
              <tr><td colSpan={8} className="py-10 text-center text-slate-400">Loading languages...</td></tr>
            ) : paginatedRows.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-slate-400">
                  No languages found.
                </td>
              </tr>
            ) : (
              paginatedRows.map((lang, idx) => {
                const serial = (safePage - 1) * pageSize + idx + 1;
                return (
                  <tr
                    key={lang.id}
                    className="hover:bg-[var(--light)]/40 transition-colors"
                  >
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(lang.id)}
                        onChange={() => handleToggleRowSelect(lang.id)}
                        aria-label={`Select ${lang.name}`}
                        className="checkbox checkbox-xs rounded"
                      />
                    </td>
                    <td className="font-medium text-slate-600">{serial}</td>
                    <td>
                      <div className="flex items-center justify-center">
                        {FLAG_SVG_MAP[String(lang.flag).toLowerCase()] || (
                          <span className="text-xl leading-none">{currencyFlagEmoji(lang.flag)}</span>
                        )}
                      </div>
                    </td>
                    <td className="text-slate-700 whitespace-nowrap">
                      {lang.name}
                    </td>
                    <td className="text-slate-600 whitespace-nowrap">
                      {lang.locale}
                    </td>
                    <td>
                      <div className="flex items-center justify-center">
                        <PillSwitch
                          checked={lang.isActive}
                          onChange={() => handleToggleActive(lang.id)}
                          ariaLabel={`Toggle active status for ${lang.name}`}
                        />
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center justify-center">
                        <PillSwitch
                          checked={lang.isDefault}
                          onChange={() => handleToggleDefault(lang.id)}
                          ariaLabel={`Set ${lang.name} as default`}
                        />
                      </div>
                    </td>
                    <td className="relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId((prev) =>
                            prev === lang.id ? null : lang.id
                          );
                        }}
                        aria-label={`Actions for ${lang.name}`}
                        style={{ color: "var(--primary)" }}
                        className="btn btn-ghost btn-xs btn-square hover:bg-[var(--light)]"
                      >
                        <FiMoreVertical className="text-sm" />
                      </button>

                      {openMenuId === lang.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          style={{ borderColor: "var(--light)" }}
                          className="absolute right-8 top-8 z-30 w-40 rounded-xl border bg-white shadow-lg py-1 text-left"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              handleToggleDefault(lang.id);
                              setOpenMenuId(null);
                            }}
                            style={{ color: "var(--primary)" }}
                            className="w-full px-3 py-1.5 text-xs hover:bg-[var(--light)]/60 flex items-center gap-2 cursor-pointer font-medium"
                          >
                            <FiStar className="text-xs" />
                            <span>Set Default</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteLanguage(lang.id)}
                            className="w-full px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer font-medium"
                          >
                            <FiTrash2 className="text-xs" />
                            <span>Delete</span>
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

      {/* Footer: Showing X to Y of Z results + Pagination */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 text-xs text-slate-600">
        <div>
          Showing <span className="font-bold text-slate-800">{startEntry}</span>{" "}
          to <span className="font-bold text-slate-800">{endEntry}</span> of{" "}
          <span className="font-bold text-slate-800">{totalResults}</span>{" "}
          results
        </div>

        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white overflow-hidden self-end sm:self-auto">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-40 border-r border-slate-200 inline-flex items-center gap-1 cursor-pointer"
          >
            <FiChevronLeft className="text-xs" />
            <span>Previous</span>
          </button>

          {pageNumbers.map((pageNum) => {
            const isCurrent = pageNum === safePage;
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                style={
                  isCurrent
                    ? {
                        background:
                          "linear-gradient(90deg, var(--primary), var(--secondary))",
                        color: "#FFFFFF",
                      }
                    : undefined
                }
                className={`px-3 py-1.5 text-xs border-r border-slate-200 cursor-pointer ${
                  isCurrent
                    ? "font-semibold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Next</span>
            <FiChevronRight className="text-xs" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}