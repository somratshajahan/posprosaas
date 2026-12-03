"use client";

import { formatMoney } from "@/lib/locale-context";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  FiSearch,
  FiPlus,
  FiMoreVertical,
  FiEye,
  FiPrinter,
  FiCheckCircle,
  FiTrash2,
} from "react-icons/fi";
import { salesApi } from "@/lib/api";

const INITIAL_SALES = [
  {
    id: 21,
    date: "28 Nov, 2026",
    invoiceNo: "21",
    partyName: "Cash",
    total: 8463.6,
    discount: 1493.58,
    paid: 8463.6,
    due: 0,
    payment: "Cash",
    status: "Paid",
  },
  {
    id: 20,
    date: "28 Nov, 2026",
    invoiceNo: "20",
    partyName: "Cash",
    total: 684942.76,
    discount: 0,
    paid: 0,
    due: 684942.76,
    payment: "Cash",
    status: "Unpaid",
  },
  {
    id: 19,
    date: "20 Nov, 2026",
    invoiceNo: "19",
    partyName: "Cash",
    total: 2965.2,
    discount: 0,
    paid: 2965.2,
    due: 0,
    payment: "Cash",
    status: "Paid",
  },
  {
    id: 18,
    date: "19 Nov, 2026",
    invoiceNo: "18",
    partyName: "Cash",
    total: 1007.6,
    discount: 0,
    paid: 0,
    due: 1007.6,
    payment: "Cash",
    status: "Unpaid",
  },
  {
    id: 17,
    date: "13 Nov, 2026",
    invoiceNo: "17",
    partyName: "Cash",
    total: 491.21,
    discount: 0,
    paid: 0,
    due: 491.21,
    payment: "Cash",
    status: "Unpaid",
  },
  {
    id: 16,
    date: "12 Nov, 2026",
    invoiceNo: "16",
    partyName: "Cash",
    total: 5360.13,
    discount: 0,
    paid: 0,
    due: 5360.13,
    payment: "Cash",
    status: "Unpaid",
  },
  {
    id: 15,
    date: "07 Nov, 2026",
    invoiceNo: "15",
    partyName: "Cash",
    total: 562.86,
    discount: 62.54,
    paid: 562.86,
    due: 0,
    payment: "Cash",
    status: "Paid",
  },
  {
    id: 14,
    date: "05 Nov, 2026",
    invoiceNo: "14",
    partyName: "Cash",
    total: 2628.95,
    discount: 292.11,
    paid: 0,
    due: 2628.95,
    payment: "Cash",
    status: "Unpaid",
  },
  {
    id: 13,
    date: "05 Nov, 2026",
    invoiceNo: "13",
    partyName: "Cash",
    total: 1007.6,
    discount: 0,
    paid: 1007.6,
    due: 0,
    payment: "Cash",
    status: "Paid",
  },
  {
    id: 12,
    date: "04 Nov, 2026",
    invoiceNo: "12",
    partyName: "Cash",
    total: 625.4,
    discount: 0,
    paid: 0,
    due: 625.4,
    payment: "Cash",
    status: "Unpaid",
  },
  {
    id: 11,
    date: "02 Nov, 2026",
    invoiceNo: "11",
    partyName: "Cash",
    total: 6902.82,
    discount: 0,
    paid: 0,
    due: 6902.82,
    payment: "Cash",
    status: "Unpaid",
  },
  {
    id: 10,
    date: "01 Nov, 2026",
    invoiceNo: "10",
    partyName: "Cash",
    total: 1638.75,
    discount: 0,
    paid: 1638.75,
    due: 0,
    payment: "Cash",
    status: "Paid",
  },
  {
    id: 9,
    date: "30 Oct, 2026",
    invoiceNo: "9",
    partyName: "Cash",
    total: 3090,
    discount: 0,
    paid: 0,
    due: 3090,
    payment: "Cash",
    status: "Unpaid",
  },
  {
    id: 8,
    date: "28 Oct, 2026",
    invoiceNo: "8",
    partyName: "Cash",
    total: 2003,
    discount: 0,
    paid: 0,
    due: 0,
    payment: "Due",
    status: "Paid",
  },
  {
    id: 7,
    date: "13 Aug, 2025",
    invoiceNo: "7",
    partyName: "Nipa Islam",
    total: 1537,
    discount: 50,
    paid: 1537,
    due: 0,
    payment: "Cash",
    status: "Paid",
  },
  {
    id: 6,
    date: "13 Aug, 2025",
    invoiceNo: "6",
    partyName: "Mohammad Ali",
    total: 3010,
    discount: 147.5,
    paid: 2588,
    due: 422,
    payment: "Cash",
    status: "Partial Paid",
  },
  {
    id: 5,
    date: "13 Aug, 2025",
    invoiceNo: "5",
    partyName: "Cash",
    total: 1742.5,
    discount: 40,
    paid: 500,
    due: 1242.5,
    payment: "Mobile Pay",
    status: "Partial Paid",
  },
  {
    id: 4,
    date: "13 Aug, 2025",
    invoiceNo: "4",
    partyName: "Fahim Rahman",
    total: 934.5,
    discount: 0,
    paid: 0,
    due: 934.5,
    payment: "Card",
    status: "Unpaid",
  },
  {
    id: 3,
    date: "13 Aug, 2025",
    invoiceNo: "3",
    partyName: "Cash",
    total: 1081.6,
    discount: 10,
    paid: 0,
    due: 1081.6,
    payment: "Cash",
    status: "Unpaid",
  },
  {
    id: 2,
    date: "13 Aug, 2025",
    invoiceNo: "2",
    partyName: "Cash",
    total: 460,
    discount: 20,
    paid: 175,
    due: 0,
    payment: "Check",
    status: "Paid",
  },
];

const formatCurrency = (num) => {
  const safe = Number.isFinite(num) ? num : 0;
  return formatMoney(safe, {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

function StatusBadge({ status }) {
  if (status === "Paid") {
    return (
      <span className="inline-flex items-center justify-center rounded-md bg-emerald-500 text-white text-[11px] font-semibold px-3 py-1 min-w-20">
        Paid
      </span>
    );
  }
  if (status === "Partial Paid") {
    return (
      <span className="inline-flex items-center justify-center rounded-md bg-amber-500 text-white text-[11px] font-semibold px-3 py-1 min-w-20">
        Partial Paid
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center rounded-md bg-rose-600 text-white text-[11px] font-semibold px-3 py-1 min-w-20">
      Unpaid
    </span>
  );
}

export default function SalesListPage() {
  const params = useParams();
  const slug = params?.slug;
  const baseHref = slug ? `/${slug}/admin` : "/admin";

  const [sales, setSales] = useState(() => INITIAL_SALES.slice(0, 0));
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedIds, setSelectedIds] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    salesApi.list({ limit: 100 })
      .then((result) => {
        if (active) {
          setSales((result.sales || []).map((sale) => ({
            id: String(sale._id),
            date: new Date(sale.createdAt).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            invoiceNo: String(sale.invoiceNo),
            partyName: sale.customerName || "Walk-in Customer",
            total: Number(sale.total) || 0,
            discount: Number(sale.discountAmount) || 0,
            paid: Number(sale.paidAmount) || 0,
            due: Number(sale.dueAmount) || 0,
            payment: sale.paymentType || "Cash",
            status: sale.status || "Unpaid",
          })));
        }
      })
      .catch((error) => {
        if (active) setFeedback(`Could not load sales: ${error.message}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredSales = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return sales.filter((item) => {
      const matchStatus =
        statusFilter === "All" || item.status === statusFilter;
      const matchQuery =
        !q ||
        item.invoiceNo.toLowerCase().includes(q) ||
        item.partyName.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.payment.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [sales, searchText, statusFilter]);

  const visibleSales = useMemo(
    () => filteredSales.slice(0, pageSize),
    [filteredSales, pageSize]
  );

  const allVisibleSelected =
    visibleSales.length > 0 &&
    visibleSales.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleSales.map((row) => row.id));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleMarkPaid = async (id) => {
    const sale = sales.find((row) => row.id === id);
    if (!sale || sale.due <= 0) return;
    try {
      await salesApi.recordPayment(id, { amount: sale.due, paymentType: sale.payment });
      setSales((prev) =>
        prev.map((row) =>
          row.id === id
            ? { ...row, paid: row.total, due: 0, status: "Paid" }
            : row
        )
      );
      setFeedback(`Invoice #${sale.invoiceNo} marked as Paid.`);
    } catch (error) {
      setFeedback(`Could not update payment: ${error.message}`);
    }
  };

  const handleDelete = async (id) => {
    const sale = sales.find((row) => row.id === id);
    try {
      await salesApi.delete(id);
      setSales((prev) => prev.filter((row) => row.id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      setFeedback(`Invoice #${sale?.invoiceNo || id} removed and stock restored.`);
    } catch (error) {
      setFeedback(`Could not delete sale: ${error.message}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-200 rounded-lg shadow-2xs overflow-hidden"
    >
      {/* Top Title Bar */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Sales List
        </h1>

        <Link
          href={`${baseHref}/sales/new`}
          style={{
            backgroundColor: "var(--primary)",
          }}
          className="btn btn-sm border-0 text-white rounded-md gap-1.5 w-full sm:w-auto font-semibold"
        >
          <FiPlus className="text-sm" />
          <span>New Sale</span>
        </Link>
      </div>

      {feedback && (
        <div
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
          }}
          className="mx-4 sm:mx-5 mt-3 px-3.5 py-2 rounded-md text-xs font-semibold flex items-center justify-between gap-2"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback("")}
            className="btn btn-ghost btn-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Show Entries + Search Input with Primary Button */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-600">Show</span>
            <select
              aria-label="Show entries"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="select select-bordered select-sm h-9 min-h-9 w-20 rounded-md bg-white border-slate-300 text-xs text-slate-700 font-medium focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="flex items-stretch flex-1 sm:w-72 min-w-0">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search..."
              aria-label="Search sales"
              className="input input-bordered h-9 flex-1 min-w-0 rounded-l-md rounded-r-none bg-white border-slate-300 border-r-0 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)]"
            />
            <button
              type="button"
              aria-label="Search button"
              style={{ backgroundColor: "var(--primary)" }}
              className="w-9 h-9 rounded-r-md flex items-center justify-center text-white hover:opacity-95 transition cursor-pointer shrink-0"
            >
              <FiSearch className="text-sm" />
            </button>
          </div>
        </div>

        {/* Right: Responsive Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {["All", "Paid", "Partial Paid", "Unpaid"].map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                style={
                  active
                    ? {
                        backgroundColor: "var(--light)",
                        color: "var(--primary)",
                        borderColor: "var(--secondary)",
                      }
                    : undefined
                }
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? "font-bold"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tablet & Desktop Table View */}
      <div className="hidden md:block overflow-x-auto border-t border-slate-200">
        <table className="table table-sm w-full">
          <thead>
            <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200 text-xs font-semibold">
              <th className="py-3 pl-4 w-10">
                <input
                  type="checkbox"
                  aria-label="Select all sales"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-300"
                />
              </th>
              <th className="py-3 whitespace-nowrap">SL.</th>
              <th className="py-3 whitespace-nowrap">Date</th>
              <th className="py-3 whitespace-nowrap">Invoice No</th>
              <th className="py-3 whitespace-nowrap">Party Name</th>
              <th className="py-3 whitespace-nowrap">Total</th>
              <th className="py-3 whitespace-nowrap">Discount</th>
              <th className="py-3 whitespace-nowrap">Paid</th>
              <th className="py-3 whitespace-nowrap">Due</th>
              <th className="py-3 whitespace-nowrap">Payment</th>
              <th className="py-3 text-center whitespace-nowrap">Status</th>
              <th className="py-3 pr-4 text-center whitespace-nowrap">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {visibleSales.length === 0 ? (
              <tr>
                <td
                  colSpan={12}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  {loading ? "Loading sales..." : "No matching sales records found."}
                </td>
              </tr>
            ) : (
              visibleSales.map((row, index) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 pl-4">
                    <input
                      type="checkbox"
                      aria-label={`Select invoice ${row.invoiceNo}`}
                      checked={selectedIds.includes(row.id)}
                      onChange={() => toggleRowSelect(row.id)}
                      className="checkbox checkbox-xs rounded border-slate-300"
                    />
                  </td>
                  <td className="py-3 font-medium text-slate-600 tabular-nums">
                    {index + 1}
                  </td>
                  <td className="py-3 whitespace-nowrap text-slate-700">
                    {row.date}
                  </td>
                  <td className="py-3 font-semibold text-slate-800 tabular-nums">
                    {row.invoiceNo}
                  </td>
                  <td className="py-3 text-slate-700">{row.partyName}</td>
                  <td className="py-3 font-medium text-slate-800 tabular-nums whitespace-nowrap">
                    {formatCurrency(row.total)}
                  </td>
                  <td className="py-3 text-slate-600 tabular-nums whitespace-nowrap">
                    {formatCurrency(row.discount)}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap">
                    {formatCurrency(row.paid)}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap">
                    {formatCurrency(row.due)}
                  </td>
                  <td className="py-3 text-slate-600 whitespace-nowrap">
                    {row.payment}
                  </td>
                  <td className="py-3 text-center whitespace-nowrap">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="py-3 pr-4 text-center">
                    <div className="dropdown dropdown-end">
                      <button
                        type="button"
                        tabIndex={0}
                        aria-label={`Actions for invoice ${row.invoiceNo}`}
                        className="btn btn-ghost btn-xs btn-square text-slate-500 hover:text-slate-800"
                      >
                        <FiMoreVertical className="text-sm" />
                      </button>
                      <ul
                        tabIndex={0}
                        className="dropdown-content menu menu-xs bg-white rounded-xl shadow-lg border border-slate-200 w-40 p-1.5 z-30 text-slate-700"
                      >
                        <li>
                          <Link
                            href={`${baseHref}/sales/${row.id}`}
                            className="rounded-lg py-1.5"
                          >
                            <FiEye className="text-xs" />
                            <span>View Invoice</span>
                          </Link>
                        </li>
                        <li>
                          <Link
                            href={`${baseHref}/sales/${row.id}?print=1`}
                            className="rounded-lg py-1.5"
                          >
                            <FiPrinter className="text-xs" />
                            <span>Print Receipt</span>
                          </Link>
                        </li>
                        {row.status !== "Paid" && (
                          <li>
                            <button
                              type="button"
                              onClick={() => handleMarkPaid(row.id)}
                              className="rounded-lg py-1.5 text-emerald-600 font-semibold"
                            >
                              <FiCheckCircle className="text-xs" />
                              <span>Mark as Paid</span>
                            </button>
                          </li>
                        )}
                        <li>
                          <button
                            type="button"
                            onClick={() => handleDelete(row.id)}
                            className="rounded-lg py-1.5 text-rose-600"
                          >
                            <FiTrash2 className="text-xs" />
                            <span>Delete</span>
                          </button>
                        </li>
                      </ul>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (< md) */}
      <div className="md:hidden divide-y divide-slate-200 border-t border-slate-200">
        {visibleSales.length === 0 ? (
          <div className="py-10 px-4 text-center text-xs text-slate-400">
            No matching sales records found.
          </div>
        ) : (
          visibleSales.map((row, index) => (
            <div key={row.id} className="p-4 space-y-2.5 bg-white text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select invoice ${row.invoiceNo}`}
                    checked={selectedIds.includes(row.id)}
                    onChange={() => toggleRowSelect(row.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 truncate">
                      #{index + 1} • Invoice #{row.invoiceNo}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {row.date} • {row.partyName}
                    </p>
                  </div>
                </div>

                <StatusBadge status={row.status} />
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                <div>
                  <span className="text-[11px] text-slate-500 block">Total</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatCurrency(row.total)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Due</span>
                  <span className="font-bold text-rose-600 tabular-nums">
                    {formatCurrency(row.due)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Paid</span>
                  <span className="font-semibold text-slate-700 tabular-nums">
                    {formatCurrency(row.paid)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">
                    Discount / Pay
                  </span>
                  <span className="font-medium text-slate-700 tabular-nums">
                    {formatCurrency(row.discount)} • {row.payment}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-0.5">
                {row.status !== "Paid" && (
                  <button
                    type="button"
                    onClick={() => handleMarkPaid(row.id)}
                    style={{
                      backgroundColor: "var(--light)",
                      color: "var(--primary)",
                    }}
                    className="btn btn-xs border-0 rounded-md font-semibold"
                  >
                    Mark Paid
                  </button>
                )}
                <Link
                  href={`${baseHref}/sales/${row.id}`}
                  className="btn btn-xs btn-outline rounded-md"
                >
                  View
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(row.id)}
                  className="btn btn-xs btn-ghost text-rose-600 rounded-md"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Bottom Summary Footer */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Showing <strong className="text-slate-800">{visibleSales.length}</strong>{" "}
          of <strong className="text-slate-800">{filteredSales.length}</strong>{" "}
          entries
        </span>
        {selectedIds.length > 0 && (
          <span style={{ color: "var(--primary)" }} className="font-semibold">
            {selectedIds.length} row(s) selected
          </span>
        )}
      </div>
    </motion.div>
  );
}