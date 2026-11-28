"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineMenuAlt2 } from "react-icons/hi";
import {
  FiGlobe,
  FiBell,
  FiChevronDown,
  FiUser,
  FiSettings,
  FiLogOut,
} from "react-icons/fi";
import Image from "next/image";
import avatar from "../../assets/avatar.png";

const languages = [
  { code: "EN", label: "English", flag: "🇺🇸" },
  { code: "BN", label: "বাংলা", flag: "🇧🇩" },
];

const notifications = [
  {
    id: 1,
    title: "New store registered",
    time: "2 mins ago",
    unread: true,
  },
  {
    id: 2,
    title: "Manual payment approval pending",
    time: "18 mins ago",
    unread: true,
  },
];

export default function Topbar({
  mobileOpen,
  setMobileOpen,
  collapsed,
  setCollapsed,
}) {
  const [selectedLang, setSelectedLang] = useState(languages[0]);
  const [openDropdown, setOpenDropdown] = useState(null); // "lang" | "notif" | "profile" | null
  const dropdownRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleHamburgerClick = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobileOpen(!mobileOpen);
    } else if (setCollapsed) {
      setCollapsed(!collapsed);
    }
  };

  const toggleMenu = (menuName) => {
    setOpenDropdown((prev) => (prev === menuName ? null : menuName));
  };

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{ borderColor: "var(--light)" }}
      className="sticky top-0 z-40 h-16 w-full px-4 sm:px-6 flex items-center justify-between bg-white text-slate-800 border-b shadow-xs"
    >
      {/* Left: Hamburger + Globe/Website Visit */}
      <div className="flex items-center gap-2 sm:gap-3">
        <motion.button
          whileTap={{ scale: 0.92 }}
          type="button"
          onClick={handleHamburgerClick}
          aria-label="Toggle Sidebar"
          style={{ color: "var(--primary)" }}
          className="btn btn-ghost btn-sm btn-square hover:bg-[var(--light)]/70"
        >
          <HiOutlineMenuAlt2 className="text-2xl" />
        </motion.button>

        <motion.div whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }}>
          <Link
            href="/"
            target="_blank"
            title="Visit Frontend Website"
            className="btn btn-ghost btn-sm btn-circle text-slate-600 hover:text-[var(--primary)] hover:bg-[var(--light)]/70"
          >
            <FiGlobe className="text-xl" />
          </Link>
        </motion.div>
      </div>

      {/* Right: Language Flag, Notification Bell & Super Admin Profile */}
      <div ref={dropdownRef} className="flex items-center gap-2 sm:gap-3">
        {/* Language Selector */}
        <div className="relative">
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => toggleMenu("lang")}
            className="btn btn-ghost btn-sm btn-circle hover:bg-[var(--light)]/70 flex items-center justify-center"
            title="Change Language"
          >
            <span
              style={{
                backgroundColor: "var(--light)",
                borderColor: "var(--light)",
              }}
              className="w-7 h-7 rounded-full border flex items-center justify-center text-sm"
            >
              {selectedLang.flag}
            </span>
          </motion.button>

          <AnimatePresence>
            {openDropdown === "lang" && (
              <motion.ul
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                style={{ borderColor: "var(--light)" }}
                className="menu menu-sm absolute right-0 mt-2 w-40 rounded-2xl bg-white p-2 text-slate-800 shadow-xl border z-50"
              >
                {languages.map((lang) => (
                  <li key={lang.code}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLang(lang);
                        setOpenDropdown(null);
                      }}
                      style={
                        selectedLang.code === lang.code
                          ? {
                              backgroundColor: "var(--light)",
                              color: "var(--primary)",
                            }
                          : undefined
                      }
                      className={`flex items-center justify-between rounded-xl ${
                        selectedLang.code === lang.code
                          ? "font-semibold"
                          : "hover:bg-slate-100"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.label}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        {/* Notification Bell with Badge */}
        <div className="relative">
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => toggleMenu("notif")}
            className="btn btn-ghost btn-sm btn-circle text-slate-600 hover:text-[var(--primary)] hover:bg-[var(--light)]/70"
            aria-label="Notifications"
          >
            <div className="indicator">
              <FiBell className="text-xl" />
              {unreadCount > 0 && (
                <span
                  style={{ backgroundColor: "var(--secondary)" }}
                  className="badge badge-xs indicator-item border-0 text-white font-bold px-1.5 py-2 text-[10px]"
                >
                  {unreadCount}
                </span>
              )}
            </div>
          </motion.button>

          <AnimatePresence>
            {openDropdown === "notif" && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                style={{ borderColor: "var(--light)" }}
                className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white p-3 text-slate-800 shadow-xl border z-50"
              >
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                  <span className="font-bold text-sm text-slate-900">
                    Notifications
                  </span>
                  <span
                    style={{
                      backgroundColor: "var(--light)",
                      color: "var(--primary)",
                    }}
                    className="badge border-0 text-xs font-semibold"
                  >
                    {unreadCount} New
                  </span>
                </div>

                <div className="space-y-1.5 max-h-60 overflow-y-auto">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl hover:bg-[var(--light)]/50 transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-slate-800">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {item.time}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Super Admin Profile Dropdown */}
        <div className="relative">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => toggleMenu("profile")}
            className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2.5 text-slate-800 hover:bg-[var(--light)]/60 transition-colors"
          >
            <div className="avatar">
              <div
                style={{
                  backgroundColor: "var(--light)",
                  boxShadow: "0 0 0 2px var(--primary)",
                }}
                className="w-8 h-8 rounded-full overflow-hidden"
              >
                <Image
                  src={avatar}
                  alt="Super Admin"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <span className="hidden sm:inline-block text-sm font-semibold text-slate-800 tracking-wide">
              Super Admin
            </span>

            <motion.span
              animate={{ rotate: openDropdown === "profile" ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              style={{ color: "var(--primary)" }}
            >
              <FiChevronDown className="text-base" />
            </motion.span>
          </motion.button>

          <AnimatePresence>
            {openDropdown === "profile" && (
              <motion.ul
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                style={{ borderColor: "var(--light)" }}
                className="menu menu-sm absolute right-0 mt-2 w-52 rounded-2xl bg-white p-2 text-slate-800 shadow-xl border z-50"
              >
                <li className="px-3 py-2 border-b border-slate-100 mb-1">
                  <span className="font-bold text-xs text-slate-900 pointer-events-none">
                    Super Admin
                  </span>
                  <span className="text-[11px] text-slate-500 pointer-events-none">
                    admin@quizys.in
                  </span>
                </li>
                <li>
                  <Link
                    href="/super-admin/profile"
                    onClick={() => setOpenDropdown(null)}
                    className="rounded-xl hover:bg-[var(--light)]/70 hover:text-[var(--primary)]"
                  >
                    <FiUser /> My Profile
                  </Link>
                </li>
                <li>
                  <Link
                    href="/super-admin/settings"
                    onClick={() => setOpenDropdown(null)}
                    className="rounded-xl hover:bg-[var(--light)]/70 hover:text-[var(--primary)]"
                  >
                    <FiSettings /> Settings
                  </Link>
                </li>
                <li className="mt-1 pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    className="rounded-xl text-error hover:bg-error/10 font-medium"
                  >
                    <FiLogOut /> Logout
                  </button>
                </li>
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.header>
  );
}