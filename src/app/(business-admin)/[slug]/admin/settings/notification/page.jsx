"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { FiSearch, FiCheck, FiTrash2, FiCheckCircle } from "react-icons/fi";

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    message: "Low stock alert: Floriz has only 100 units left in stock.",
    createdAt: "01 Dec, 2026 06:15 PM",
    readAt: "",
  },
  {
    id: 2,
    message: "Expired product alert: Norix expired on 24 May, 2025.",
    createdAt: "01 Dec, 2026 02:40 PM",
    readAt: "01 Dec, 2026 03:05 PM",
  },
  {
    id: 3,
    message: "Due collection recorded for Invoice #INV-2026-0102.",
    createdAt: "30 Nov, 2026 11:20 AM",
    readAt: "",
  },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

const formatNow = () => {
  const now = new Date();
  return now.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export default function NotificationsListPage() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [notice, setNotice] = useState("");

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return notifications;
    return notifications.filter(
      (item) =>
        item.message.toLowerCase().includes(q) ||
        item.createdAt.toLowerCase().includes(q) ||
        (item.readAt || "").toLowerCase().includes(q)
    );
  }, [notifications, searchText]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.readAt).length,
    [notifications]
  );

  const handleMarkAsRead = (id) => {
    const timestamp = formatNow();
    setNotifications((prev) =>
      prev.map((row) =>
        row.id === id && !row.readAt ? { ...row, readAt: timestamp } : row
      )
    );
    setNotice("Notification marked as read.");
  };

  const handleMarkAllRead = () => {
    const timestamp = formatNow();
    setNotifications((prev) =>
      prev.map((row) => (row.readAt ? row : { ...row, readAt: timestamp }))
    );
    setNotice("All unread notifications marked as read.");
  };

  const handleDelete = (id) => {
    setNotifications((prev) => prev.filter((row) => row.id !== id));
    setNotice("Notification removed.");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <h1 className="text-sm sm:text-base font-bold text-slate-800">
            Notifications List
          </h1>
          {unreadCount > 0 && (
            <span
              style={{
                backgroundColor: "var(--light)",
                color: "var(--primary)",
                borderColor: "var(--secondary)",
              }}
              className="inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-semibold tabular-nums"
            >
              {unreadCount} Unread
            </span>
          )}
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            style={{
              backgroundColor: "var(--primary)",
              borderColor: "var(--primary)",
            }}
            className="btn btn-xs h-7 min-h-7 px-3 rounded-md border text-white text-[11px] font-semibold gap-1"
          >
            <FiCheckCircle className="text-xs" />
            <span>Mark All Read</span>
          </button>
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
              aria-label="Search notifications"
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
              <th className="py-3 pl-4 w-16 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Message
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Created At
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Read At
              </th>
              <th className="py-3 pr-4 w-32 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No notifications found.
                </td>
              </tr>
            ) : (
              visibleRows.map((item, index) => {
                const isUnread = !item.readAt;
                return (
                  <tr
                    key={item.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      isUnread ? "bg-slate-50/40" : ""
                    }`}
                  >
                    <td className="py-3.5 pl-4 text-center font-medium text-slate-700 tabular-nums border-r border-slate-200">
                      {index + 1}
                    </td>
                    <td
                      className={`py-3.5 text-center border-r border-slate-200 ${
                        isUnread
                          ? "font-semibold text-slate-900"
                          : "text-slate-700"
                      }`}
                    >
                      {item.message}
                    </td>
                    <td className="py-3.5 text-center text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {item.createdAt}
                    </td>
                    <td className="py-3.5 text-center tabular-nums whitespace-nowrap border-r border-slate-200">
                      {item.readAt ? (
                        <span className="text-emerald-700 font-medium">
                          {item.readAt}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center justify-center gap-1.5">
                        {isUnread && (
                          <button
                            type="button"
                            onClick={() => handleMarkAsRead(item.id)}
                            title="Mark as Read"
                            aria-label={`Mark notification ${index + 1} as read`}
                            className="btn btn-xs h-7 min-h-7 px-2 rounded-md border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 gap-1"
                          >
                            <FiCheck className="text-xs" />
                            <span>Read</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          title="Delete Notification"
                          aria-label={`Delete notification ${index + 1}`}
                          className="btn btn-xs h-7 min-h-7 px-2 rounded-md border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-600"
                        >
                          <FiTrash2 className="text-xs" />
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

      {/* Mobile Card List View (< md) */}
      <div className="md:hidden divide-y divide-slate-200 border-t border-slate-300">
        {visibleRows.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            No notifications found.
          </div>
        ) : (
          visibleRows.map((item, index) => {
            const isUnread = !item.readAt;
            return (
              <div key={item.id} className="p-4 bg-white space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p
                      className={`text-xs sm:text-sm ${
                        isUnread
                          ? "font-bold text-slate-900"
                          : "font-medium text-slate-700"
                      }`}
                    >
                      #{index + 1} • {item.message}
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums mt-1">
                      Created: {item.createdAt}
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      Read: {item.readAt || "Unread"}
                    </p>
                  </div>
                </div>

                <div className="pt-1.5 border-t border-slate-100 flex items-center justify-end gap-2">
                  {isUnread && (
                    <button
                      type="button"
                      onClick={() => handleMarkAsRead(item.id)}
                      className="btn btn-xs border border-emerald-600 bg-emerald-50 text-emerald-700 rounded-md gap-1"
                    >
                      <FiCheck className="text-xs" />
                      <span>Mark Read</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="btn btn-xs border border-rose-300 bg-rose-50 text-rose-600 rounded-md gap-1"
                  >
                    <FiTrash2 className="text-xs" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })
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
          Unread:{" "}
          <span style={{ color: "var(--primary)" }}>{unreadCount}</span>
        </span>
      </div>
    </motion.div>
  );
}