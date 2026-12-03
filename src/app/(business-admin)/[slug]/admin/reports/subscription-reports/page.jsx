"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiPrinter, FiMoreVertical, FiEye, FiCheckCircle, FiX } from "react-icons/fi";
import { FaFileCsv, FaFileExcel } from "react-icons/fa";

const INITIAL_SUBSCRIPTION_ROWS = [
  {
    id: 1,
    date: "25 Oct, 2026",
    package: "Free",
    started: "25 Oct, 2026",
    end: "01 Nov, 2026",
    gatewayMethod: "N/A",
    status: "Unpaid",
    amount: 0,
    transactionId: "N/A",
  },
  {
    id: 2,
    date: "02 Nov, 2026",
    package: "Monthly Pro",
    started: "02 Nov, 2026",
    end: "02 Dec, 2026",
    gatewayMethod: "SSLCommerz",
    status: "Paid",
    amount: 1200,
    transactionId: "SSLCZ-8849201",
  },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

function getStatusBadgeClass(status) {
  if (status === "Paid") {
    return "bg-emerald-600 text-white";
  }
  if (status === "Pending") {
    return "bg-amber-500 text-white";
  }
  return "bg-rose-500 text-white";
}

export default function SubscriptionReportsPage() {
  const [subscriptionRows, setSubscriptionRows] = useState(
    INITIAL_SUBSCRIPTION_ROWS
  );
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [notice, setNotice] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const menuContainerRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target)
      ) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return subscriptionRows;
    return subscriptionRows.filter(
      (item) =>
        item.date.toLowerCase().includes(q) ||
        item.package.toLowerCase().includes(q) ||
        item.started.toLowerCase().includes(q) ||
        item.end.toLowerCase().includes(q) ||
        item.gatewayMethod.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q)
    );
  }, [subscriptionRows, searchText]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const handleMarkPaid = (id) => {
    setSubscriptionRows((prev) =>
      prev.map((row) =>
        row.id === id
          ? {
              ...row,
              status: "Paid",
              gatewayMethod:
                row.gatewayMethod === "N/A" ? "Manual Admin" : row.gatewayMethod,
            }
          : row
      )
    );
    setOpenMenuId(null);
    setNotice("Subscription status updated to Paid.");
  };

  const handleExportCsv = () => {
    const headers = [
      "SL.",
      "Date",
      "Package",
      "Started",
      "End",
      "Gateway Method",
      "Status",
    ];
    const lines = visibleRows.map((row, idx) =>
      [
        idx + 1,
        row.date,
        row.package,
        row.started,
        row.end,
        row.gatewayMethod,
        row.status,
      ]
        .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );

    const csvContent = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "subscription-reports.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Subscription reports exported as CSV.");
  };

  const handleExportExcel = () => {
    const tableHtml = `
      <table border="1">
        <thead>
          <tr>
            <th>SL.</th>
            <th>Date</th>
            <th>Package</th>
            <th>Started</th>
            <th>End</th>
            <th>Gateway Method</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${visibleRows
            .map(
              (row, idx) => `
            <tr>
              <td>${idx + 1}</td>
              <td>${row.date}</td>
              <td>${row.package}</td>
              <td>${row.started}</td>
              <td>${row.end}</td>
              <td>${row.gatewayMethod}</td>
              <td>${row.status}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    `;
    const blob = new Blob([tableHtml], {
      type: "application/vnd.ms-excel;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "subscription-reports.xls");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Subscription reports exported as Excel.");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <motion.div
      ref={menuContainerRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex items-center justify-between gap-2.5">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Subscription Reports
        </h1>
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

      {/* Filter & Export Toolbar */}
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

          <div className="flex items-stretch flex-1 sm:w-60 min-w-0">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search..."
              aria-label="Search subscription reports"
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

        {/* Export & Print Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            title="Export CSV"
            aria-label="Export CSV"
            className="btn btn-sm h-8 min-h-8 px-2.5 rounded-md border border-emerald-600 bg-emerald-600 hover:bg-emerald-700 text-white gap-1 text-[11px] font-semibold"
          >
            <FaFileCsv className="text-sm" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            title="Export Excel"
            aria-label="Export Excel"
            className="btn btn-sm h-8 min-h-8 px-2.5 rounded-md border border-emerald-700 bg-emerald-700 hover:bg-emerald-800 text-white text-xs"
          >
            <FaFileExcel className="text-sm" />
          </button>

          <button
            type="button"
            onClick={handlePrint}
            title="Print Report"
            aria-label="Print Report"
            className="btn btn-sm h-8 min-h-8 px-2.5 rounded-md border border-emerald-600 bg-white hover:bg-emerald-50 text-emerald-700 text-xs"
          >
            <FiPrinter className="text-sm" />
          </button>
        </div>
      </div>

      {/* Tablet & Desktop Table View */}
      <div className="hidden md:block overflow-x-auto border-t border-slate-300">
        <table className="table table-sm w-full border-collapse">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-300 text-xs font-semibold">
              <th className="py-3 pl-4 w-16 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Date
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Package
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Started
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                End
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Gateway Method
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Status
              </th>
              <th className="py-3 pr-4 w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No subscription report records found.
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
                    <td className="py-3.5 pl-4 text-center font-medium text-slate-700 tabular-nums border-r border-slate-200">
                      {index + 1}
                    </td>
                    <td className="py-3.5 text-center text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.date}
                    </td>
                    <td className="py-3.5 text-center font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                      {item.package}
                    </td>
                    <td className="py-3.5 text-center text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.started}
                    </td>
                    <td className="py-3.5 text-center text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.end}
                    </td>
                    <td className="py-3.5 text-center text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.gatewayMethod}
                    </td>
                    <td className="py-3.5 text-center whitespace-nowrap border-r border-slate-200">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold leading-tight ${getStatusBadgeClass(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-center relative">
                      <button
                        type="button"
                        aria-label={`Actions for row ${index + 1}`}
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
                            onClick={() => {
                              setSelectedRecord(item);
                              setOpenMenuId(null);
                            }}
                            className="w-full px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                          >
                            <FiEye className="text-xs text-slate-500" />
                            <span>View Details</span>
                          </button>

                          {item.status !== "Paid" && (
                            <button
                              type="button"
                              onClick={() => handleMarkPaid(item.id)}
                              className="w-full px-3 py-2 text-xs text-emerald-700 hover:bg-emerald-50 flex items-center gap-2 font-medium cursor-pointer"
                            >
                              <FiCheckCircle className="text-xs" />
                              <span>Mark as Paid</span>
                            </button>
                          )}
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
            No subscription report records found.
          </div>
        ) : (
          visibleRows.map((item, index) => (
            <div key={item.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-sm text-slate-800 truncate">
                    #{index + 1} • {item.package}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    Date: {item.date} • Gateway: {item.gatewayMethod}
                  </p>
                </div>

                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${getStatusBadgeClass(
                    item.status
                  )}`}
                >
                  {item.status}
                </span>
              </div>

              <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-600">
                <span>
                  {item.started} → {item.end}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedRecord(item)}
                    className="btn btn-xs border border-slate-300 bg-white rounded-md"
                  >
                    Details
                  </button>
                  {item.status !== "Paid" && (
                    <button
                      type="button"
                      onClick={() => handleMarkPaid(item.id)}
                      style={{
                        backgroundColor: "var(--primary)",
                        borderColor: "var(--primary)",
                      }}
                      className="btn btn-xs border text-white rounded-md"
                    >
                      Pay
                    </button>
                  )}
                </div>
              </div>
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
          Total Subscriptions:{" "}
          <span style={{ color: "var(--primary)" }}>
            {visibleRows.length}
          </span>
        </span>
      </div>

      {/* Subscription Detail Modal */}
      <AnimatePresence>
        {selectedRecord && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRecord(null)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between border-b border-slate-300 bg-white">
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  Subscription Details — {selectedRecord.package}
                </h2>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setSelectedRecord(null)}
                  className="btn btn-ghost btn-xs btn-square text-rose-500 hover:bg-rose-50"
                >
                  <FiX className="text-base" />
                </button>
              </div>

              <div className="p-4 sm:p-5 space-y-3 text-slate-700">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Date</p>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {selectedRecord.date}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Status</p>
                    <p className="mt-0.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold ${getStatusBadgeClass(
                          selectedRecord.status
                        )}`}
                      >
                        {selectedRecord.status}
                      </span>
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Started</p>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {selectedRecord.started}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">End</p>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {selectedRecord.end}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Gateway Method</p>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {selectedRecord.gatewayMethod}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Transaction ID</p>
                    <p className="font-semibold text-slate-800 tabular-nums mt-0.5">
                      {selectedRecord.transactionId}
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedRecord(null)}
                    style={{
                      backgroundColor: "var(--primary)",
                      borderColor: "var(--primary)",
                    }}
                    className="btn btn-sm h-9 px-5 rounded-md border text-white font-semibold"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}