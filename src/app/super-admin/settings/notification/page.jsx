"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiMoreVertical,
  FiCheckCircle,
  FiCircle,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

const initialNotifications = [
  {
    id: 1,
    message: "New store owner registration request from Dhaka Pharmacy.",
    createdAt: "2026-11-29 05:10 PM",
    readAt: "",
  },
  {
    id: 2,
    message: "Subscription plan renewal payment received for Smart Retail.",
    createdAt: "2026-11-29 02:25 PM",
    readAt: "2026-11-29 03:05 PM",
  },
  {
    id: 3,
    message: "Low stock alert summary generated for active POS branches.",
    createdAt: "2026-11-28 08:40 PM",
    readAt: "",
  },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [pageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    const closeMenu = () => setOpenMenuId(null);
    if (openMenuId !== null) {
      window.addEventListener("click", closeMenu);
    }
    return () => window.removeEventListener("click", closeMenu);
  }, [openMenuId]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.readAt).length,
    [notifications]
  );

  const totalPages = Math.max(1, Math.ceil(notifications.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedNotifications = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return notifications.slice(start, start + pageSize);
  }, [notifications, safePage, pageSize]);

  const formatNow = () => {
    const now = new Date();
    return now.toLocaleString("en-CA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const handleToggleRead = (id) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, readAt: item.readAt ? "" : formatNow() }
          : item
      )
    );
    setOpenMenuId(null);
  };

  const handleMarkAllRead = () => {
    const stamp = formatNow();
    setNotifications((prev) =>
      prev.map((item) => ({
        ...item,
        readAt: item.readAt || stamp,
      }))
    );
  };

  const handleDelete = (id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
    setOpenMenuId(null);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1
            style={{ color: "var(--primary)" }}
            className="text-base sm:text-lg font-bold"
          >
            Notifications List
          </h1>

          {unreadCount > 0 && (
            <span
              style={{
                backgroundColor: "var(--light)",
                color: "var(--primary)",
                borderColor: "var(--secondary)",
              }}
              className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
            >
              {unreadCount} Unread
            </span>
          )}
        </div>

        {unreadCount > 0 && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleMarkAllRead}
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm border-0 text-white rounded-lg px-3.5 gap-1.5 font-semibold shadow-sm hover:opacity-95 self-start sm:self-auto"
          >
            <FiCheckCircle className="text-sm" />
            <span>Mark All Read</span>
          </motion.button>
        )}
      </div>

      {/* Data Table */}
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
              <th className="w-16">SL.</th>
              <th className="text-left">Message</th>
              <th className="w-44 text-center">Created At</th>
              <th className="w-44 text-center">Read At</th>
              <th className="w-24 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
            {paginatedNotifications.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-slate-400">
                  No notifications available.
                </td>
              </tr>
            ) : (
              paginatedNotifications.map((item, idx) => {
                const serial = (safePage - 1) * pageSize + idx + 1;
                const isUnread = !item.readAt;

                return (
                  <tr
                    key={item.id}
                    className={`hover:bg-[var(--light)]/40 transition-colors ${
                      isUnread ? "bg-[var(--light)]/20" : ""
                    }`}
                  >
                    <td className="font-medium text-slate-600">{serial}</td>

                    <td className="text-left">
                      <div className="flex items-center gap-2">
                        {isUnread && (
                          <span
                            style={{ backgroundColor: "var(--secondary)" }}
                            className="w-2 h-2 rounded-full shrink-0"
                            title="Unread"
                          />
                        )}
                        <span
                          className={
                            isUnread
                              ? "font-semibold text-slate-900"
                              : "text-slate-700"
                          }
                        >
                          {item.message}
                        </span>
                      </div>
                    </td>

                    <td className="text-slate-600 whitespace-nowrap">
                      {item.createdAt}
                    </td>

                    <td className="text-slate-500 whitespace-nowrap">
                      {item.readAt || "—"}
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
                        aria-label={`Actions for notification ${serial}`}
                        style={{ color: "var(--primary)" }}
                        className="btn btn-ghost btn-xs btn-square hover:bg-[var(--light)]"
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
                            onClick={() => handleToggleRead(item.id)}
                            style={{ color: "var(--primary)" }}
                            className="w-full px-3 py-1.5 text-xs hover:bg-[var(--light)]/60 flex items-center gap-2 cursor-pointer font-medium"
                          >
                            {item.readAt ? (
                              <>
                                <FiCircle className="text-xs" />
                                <span>Mark as Unread</span>
                              </>
                            ) : (
                              <>
                                <FiCheckCircle className="text-xs" />
                                <span>Mark as Read</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            style={{ color: "var(--secondary)" }}
                            className="w-full px-3 py-1.5 text-xs hover:bg-[var(--light)]/60 flex items-center gap-2 cursor-pointer font-medium"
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

      {/* Footer Info & Pagination */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div>
          Showing{" "}
          <span style={{ color: "var(--primary)" }} className="font-semibold">
            {notifications.length === 0
              ? 0
              : (safePage - 1) * pageSize + 1}
          </span>{" "}
          to{" "}
          <span style={{ color: "var(--primary)" }} className="font-semibold">
            {Math.min(safePage * pageSize, notifications.length)}
          </span>{" "}
          of{" "}
          <span style={{ color: "var(--primary)" }} className="font-semibold">
            {notifications.length}
          </span>{" "}
          entries
        </div>

        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            style={{
              borderColor: "var(--secondary)",
              color: "var(--primary)",
            }}
            className="btn btn-xs btn-outline disabled:opacity-40"
          >
            <FiChevronLeft />
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
            (pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                style={
                  pageNum === safePage
                    ? {
                        background:
                          "linear-gradient(90deg, var(--primary), var(--secondary))",
                        color: "#FFFFFF",
                        borderColor: "transparent",
                      }
                    : {
                        borderColor: "var(--secondary)",
                        color: "var(--primary)",
                      }
                }
                className={`btn btn-xs ${
                  pageNum === safePage ? "" : "btn-outline"
                }`}
              >
                {pageNum}
              </button>
            )
          )}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            style={{
              borderColor: "var(--secondary)",
              color: "var(--primary)",
            }}
            className="btn btn-xs btn-outline disabled:opacity-40"
          >
            <FiChevronRight />
          </button>
        </div>
      </div>
    </motion.div>
  );
}