"use client";

import React, { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import defaultLogo from "@/assets/logo.png";
import { getPublicAssetUrl } from "@/lib/api";
import { usePlatformSettings } from "@/lib/platform-settings-context";

import {
  FiHome,
  FiShoppingBag,
  FiTruck,
  FiPackage,
  FiLayers,
  FiUsers,
  FiUserCheck,
  FiTrendingUp,
  FiCreditCard,
  FiPercent,
  FiClock,
  FiAward,
  FiPieChart,
  FiBriefcase,
  FiBarChart2,
  FiSettings,
  FiDownload,
  FiX,
  FiExternalLink,
  FiZap,
  FiChevronDown,
  FiSidebar,
} from "react-icons/fi";

const NAV_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    path: "",
    icon: FiHome,
  },
  {
    id: "sales",
    label: "Sales",
    icon: FiShoppingBag,
    children: [
      { label: "Sale New", path: "/sales/new" },
      { label: "Sale List", path: "/sales/sale-list" },
      { label: "Sales Return", path: "/sales/return" },
    ],
  },
  {
    id: "purchases",
    label: "Purchases",
    icon: FiTruck,
    children: [
      { label: "Purchase New", path: "/purchases/new" },
      { label: "Purchase List", path: "/purchases/list" },
      { label: "Purchase Return", path: "/purchases/return" },
    ],
  },
  {
    id: "products",
    label: "Products",
    icon: FiPackage,
    children: [
      { label: "All Products", path: "/products/all-products" },
      { label: "Add Products", path: "/products/create" },
      { label: "Expired Products", path: "/products/expired" },
      { label: "Print Labels", path: "/products/print-labels" },
      { label: "Bulk Upload", path: "/products/bulk-upload" },
      { label: "Category", path: "/products/categories" },
      { label: "Unit", path: "/products/units" },
      { label: "Medicine Types", path: "/products/medicine-types" },
      { label: "Manufacturers", path: "/products/manufacturers" },
      { label: "Box Size", path: "/products/box-sizes" },
    ],
  },
  {
    id: "stock-list",
    label: "Stock List",
   
    icon: FiLayers,
    children: [
      { label: "All Stock", path: "/stock/all-stock" },
      { label: "Low Stocks", path: "/stock/low" },
    ],
  },
  {
    id: "customers",
    label: "Customers",
    
    icon: FiUsers,
    children: [
      { label: "All Customers", path: "/customers/all-customers" },
      { label: "Add Customers", path: "/customers/create" },
      { label: "Bulk Upload", path: "/customers/bulk-upload" },
    ],
  },
  {
    id: "suppliers",
    label: "Suppliers",
    icon: FiUserCheck,
    children: [
      { label: "All Suppliers", path: "/suppliers/all" },
      { label: "Add Suppliers", path: "/suppliers/create" },
      { label: "Bulk Upload", path: "/suppliers/bulk-upload" },
    ],
  },
  {
    id: "incomes",
    label: "Incomes",
    
    icon: FiTrendingUp,
    children: [
      { label: "Income", path: "/incomes/all" },
      { label: "Income Category", path: "/incomes/categories" },
    ],
  },
  {
    id: "expenses",
    label: "Expenses",
    
    icon: FiCreditCard,
    children: [
      { label: "Expense", path: "/expenses/all" },
      { label: "Expense Category", path: "/expenses/categories" },
    ],
  },
  {
    id: "tax",
    label: "Tax",
    path: "/tax",
    icon: FiPercent,
  },
  {
    id: "due-list",
    label: "Due List",
   
    icon: FiClock,
    children: [
      { label: "Total Due", path: "/dues/all" },
      { label: "Cash Due", path: "/dues/cash" },
    ],
  },
  {
    id: "subscriptions",
    label: "Subscriptions",
    path: "/subscriptions",
    icon: FiAward,
  },
  {
    id: "profit-loss",
    label: "Profit & Loss List",
    path: "/profit-loss",
    icon: FiPieChart,
  },
  {
    id: "hrm",
    label: "HRM",
   
    icon: FiBriefcase,
    children: [
      { label: "Department", path: "/hrm/departments" },
      { label: "Designation", path: "/hrm/designations" },
      { label: "Shift", path: "/hrm/shifts" },
      { label: "Employee", path: "/hrm/employees" },
      {
        id: "hrm-leave-request",
        label: "Leave Request",
        path: "/hrm/leave-requests",
        children: [
          { label: "Leave Type", path: "/hrm/leave-requests/types" },
          { label: "Leave", path: "/hrm/leave-requests" },
        ],
      },
      { label: "Holiday", path: "/hrm/holidays" },
      { label: "Attendance", path: "/hrm/attendance" },
      { label: "Payroll", path: "/hrm/payroll" },
      {
        id: "hrm-report",
        label: "Report",
        path: "/hrm/reports",
        children: [
          { label: "Attendance", path: "/hrm/reports/attendance" },
          { label: "Payroll", path: "/hrm/reports/payroll" },
          { label: "Leave", path: "/hrm/reports/leave" },
        ],
      },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    icon: FiBarChart2,
    children: [
      { label: "Sale", path: "/reports/sale" },
      { label: "Sale Report", path: "/reports/sale-report" },
      { label: "Purchase", path: "/reports/purchase" },
      { label: "Purchase Return", path: "/reports/purchase-return" },
      { label: "All Income", path: "/reports/all-income" },
      { label: "All Expense", path: "/reports/all-expense" },
      { label: "Current Stock", path: "/reports/current-stock" },
      { label: "Customer Ledger", path: "/reports/customer-ledger" },
      { label: "Supplier Ledger", path: "/reports/supplier-ledger" },
      { label: "Customer Due", path: "/reports/customer-due" },
      { label: "Supplier Due", path: "/reports/supplier-due" },
      { label: "Loss & Profit", path: "/reports/loss-profit" },
      { label: "Transaction", path: "/reports/transaction" },
      { label: "Subscription Report", path: "/reports/subscription-reports" },
      { label: "Expired Products", path: "/reports/expired-products" },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    path: "/settings",
    icon: FiSettings,
  },
  {
    id: "download-apk",
    label: "Download Apk",
    path: "/download-apk",
    icon: FiDownload,
  },
];

function collectSubRoutes(item) {
  const routes = [];
  if (item.path) routes.push(item.path);
  if (Array.isArray(item.children)) {
    for (const child of item.children) {
      routes.push(...collectSubRoutes(child));
    }
  }
  return routes;
}

export default function Sidebar({
  settings: providedSettings,
  slug,
  pathname,
  mobileOpen,
  setMobileOpen,
  collapsed = false,
  setCollapsed,
  planName = "Free",
  expiryDate = "21 Jan, 2036",
}) {
  const { settings: globalSettings } = usePlatformSettings();
  const settings = providedSettings || globalSettings;
  const isSlugReady = Boolean(slug);
  const baseHref = isSlugReady ? `/${slug}/admin` : "/admin";

  const isPathMatch = useCallback(
    (routePath) => {
      if (!pathname) return false;
      const fullHref = `${baseHref}${routePath}`;
      if (routePath === "") {
        return pathname === baseHref || pathname === `${baseHref}/`;
      }
      return pathname === fullHref || pathname.startsWith(`${fullHref}/`);
    },
    [pathname, baseHref]
  );

  const isLeafActive = useCallback(
    (itemPath, allItemRoutes = []) => {
      if (!pathname) return false;
      const fullHref = `${baseHref}${itemPath}`;
      if (itemPath === "") {
        return pathname === baseHref || pathname === `${baseHref}/`;
      }
      const moreSpecificMatch = allItemRoutes.some(
        (r) => r !== itemPath && r.length > itemPath.length && isPathMatch(r)
      );
      if (moreSpecificMatch) return false;
      return pathname === fullHref || pathname.startsWith(`${fullHref}/`);
    },
    [pathname, baseHref, isPathMatch]
  );

  const activeMenuKeys = useMemo(() => {
    const keys = new Set();
    for (const item of NAV_ITEMS) {
      if (!Array.isArray(item.children) || item.children.length === 0) continue;
      const routes = collectSubRoutes(item);
      if (routes.some((r) => isPathMatch(r))) {
        keys.add(item.id);
      }
      for (const child of item.children) {
        if (Array.isArray(child.children) && child.children.length > 0) {
          const childRoutes = collectSubRoutes(child);
          if (childRoutes.some((r) => isPathMatch(r))) {
            keys.add(item.id);
            keys.add(child.id || child.label);
          }
        }
      }
    }
    return keys;
  }, [isPathMatch]);

  // Stores explicit boolean overrides per menu key: { [key]: true | false }
  const [manualOverrides, setManualOverrides] = useState({});
  const [trackedPathname, setTrackedPathname] = useState(pathname);

  if (trackedPathname !== pathname) {
    setTrackedPathname(pathname);
    if (Object.keys(manualOverrides).length > 0) {
      setManualOverrides({});
    }
  }

  const isMenuOpen = useCallback(
    (key) => {
      if (Object.prototype.hasOwnProperty.call(manualOverrides, key)) {
        return Boolean(manualOverrides[key]);
      }
      return activeMenuKeys.has(key);
    },
    [manualOverrides, activeMenuKeys]
  );

  const toggleMenu = useCallback(
    (key) => {
      setManualOverrides((prev) => {
        const currentState = Object.prototype.hasOwnProperty.call(prev, key)
          ? Boolean(prev[key])
          : activeMenuKeys.has(key);
        return {
          ...prev,
          [key]: !currentState,
        };
      });
    },
    [activeMenuKeys]
  );

  const renderNestedSubMenu = (subItem, parentRoutes, isMobile) => {
    const subHref = `${baseHref}${subItem.path}`;
    const hasNestedChildren =
      Array.isArray(subItem.children) && subItem.children.length > 0;

    if (!hasNestedChildren) {
      const active = isLeafActive(subItem.path, parentRoutes);
      return (
        <Link
          key={`${subItem.label}-${subItem.path}`}
          href={subHref}
          onClick={() => isMobile && setMobileOpen(false)}
          style={
            active
              ? {
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }
              : undefined
          }
          className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
            active
              ? "font-semibold"
              : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
          }`}
        >
          <span
            style={{
              backgroundColor: active ? "var(--primary)" : "#CBD5E1",
            }}
            className="w-1.5 h-1.5 rounded-full shrink-0"
          />
          <span className="truncate">{subItem.label}</span>
        </Link>
      );
    }

    const nestedKey = subItem.id || subItem.label;
    const isNestedOpen = isMenuOpen(nestedKey);
    const nestedRoutes = collectSubRoutes(subItem);
    const isAnyNestedActive = nestedRoutes.some((r) => isPathMatch(r));

    return (
      <div key={nestedKey} className="space-y-0.5 pt-0.5">
        <button
          type="button"
          onClick={() => toggleMenu(nestedKey)}
          style={isAnyNestedActive ? { color: "var(--primary)" } : undefined}
          className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100/70 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            <span
              style={{
                backgroundColor: isAnyNestedActive
                  ? "var(--primary)"
                  : "#94A3B8",
              }}
              className="w-1.5 h-1.5 rounded-full shrink-0"
            />
            <span className="truncate">{subItem.label}</span>
          </span>
          <FiChevronDown
            className={`text-xs shrink-0 transition-transform duration-200 ${
              isNestedOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence initial={false}>
          {isNestedOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="overflow-hidden"
            >
              <div className="pl-4 border-l border-slate-200/80 ml-2.5 space-y-0.5 py-0.5">
                {subItem.children.map((deepChild) => {
                  const deepHref = `${baseHref}${deepChild.path}`;
                  const deepActive = isLeafActive(deepChild.path, nestedRoutes);
                  return (
                    <Link
                      key={`${deepChild.label}-${deepChild.path}`}
                      href={deepHref}
                      onClick={() => isMobile && setMobileOpen(false)}
                      style={
                        deepActive
                          ? {
                              backgroundColor: "var(--light)",
                              color: "var(--primary)",
                            }
                          : undefined
                      }
                      className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        deepActive
                          ? "font-semibold"
                          : "text-slate-500 hover:bg-slate-100/80 hover:text-slate-900"
                      }`}
                    >
                      <span
                        style={{
                          backgroundColor: deepActive
                            ? "var(--secondary)"
                            : "#CBD5E1",
                        }}
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                      />
                      <span className="truncate">{deepChild.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderNavContent = (isMobile = false) => {
    const showIconsOnly = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col bg-white border-r border-slate-200/80 select-none">
        {/* Brand Header */}
        <div className="h-16 shrink-0 px-3.5 flex items-center justify-between gap-2 border-b border-slate-100">
          <Link
            href={baseHref}
            onClick={() => isMobile && setMobileOpen(false)}
            title={showIconsOnly ? settings.title : undefined}
            className={`flex items-center min-w-0 ${
              showIconsOnly ? "justify-center flex-1" : "gap-2.5"
            }`}
          >
            <Image
              src={settings.adminLogo ? getPublicAssetUrl(settings.adminLogo) : defaultLogo}
              alt={`${settings.title} logo`}
              width={showIconsOnly ? 36 : 150}
              height={showIconsOnly ? 36 : 42}
              unoptimized
              className={
                showIconsOnly
                  ? "h-9 w-9 shrink-0 rounded-xl object-contain"
                  : "h-10 max-w-[150px] shrink-0 object-contain"
              }
            />
          </Link>

          {!isMobile && typeof setCollapsed === "function" && !showIconsOnly && (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition cursor-pointer shrink-0"
            >
              <FiSidebar className="text-sm" />
            </button>
          )}

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0"
            >
              <FiX className="text-base" />
            </button>
          )}
        </div>

        {/* Scrollable Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const hasChildren =
              Array.isArray(item.children) && item.children.length > 0;
            const allItemRoutes = collectSubRoutes(item);

            const isParentActive = hasChildren
              ? allItemRoutes.some((r) => isPathMatch(r))
              : isLeafActive(item.path, allItemRoutes);

            if (!hasChildren) {
              const href = `${baseHref}${item.path}`;
              return (
                <Link
                  key={item.id}
                  href={href}
                  onClick={() => isMobile && setMobileOpen(false)}
                  title={showIconsOnly ? item.label : undefined}
                  style={
                    isParentActive
                      ? {
                          background:
                            "linear-gradient(90deg, var(--primary), var(--secondary))",
                          color: "#FFFFFF",
                        }
                      : undefined
                  }
                  className={`flex items-center rounded-xl py-2 text-xs sm:text-sm font-medium transition-all ${
                    showIconsOnly ? "justify-center px-2" : "gap-3 px-3"
                  } ${
                    isParentActive
                      ? "text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                  }`}
                >
                  <Icon className="text-base shrink-0" />
                  {!showIconsOnly && (
                    <span className="truncate">{item.label}</span>
                  )}
                </Link>
              );
            }

            const isOpen = isMenuOpen(item.id);

            return (
              <div key={item.id} className="space-y-0.5">
                {showIconsOnly ? (
                  <Link
                    href={
                      item.path
                        ? `${baseHref}${item.path}`
                        : `${baseHref}${item.children[0].path}`
                    }
                    title={item.label}
                    style={
                      isParentActive
                        ? {
                            background:
                              "linear-gradient(90deg, var(--primary), var(--secondary))",
                            color: "#FFFFFF",
                          }
                        : undefined
                    }
                    className={`flex items-center justify-center rounded-xl py-2 px-2 text-sm font-semibold transition-all ${
                      isParentActive
                        ? "text-white shadow-xs"
                        : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="text-base shrink-0" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleMenu(item.id)}
                    style={
                      isParentActive
                        ? {
                            background:
                              "linear-gradient(90deg, var(--primary), var(--secondary))",
                            color: "#FFFFFF",
                          }
                        : undefined
                    }
                    className={`w-full flex items-center justify-between gap-2 rounded-xl py-2 px-3 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      isParentActive
                        ? "text-white shadow-xs"
                        : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900"
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="text-base shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <FiChevronDown
                      className={`text-xs shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                )}

                {!showIconsOnly && (
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="pl-4 pr-1 py-0.5 space-y-0.5">
                          {item.path && (
                            <Link
                              href={`${baseHref}${item.path}`}
                              onClick={() => isMobile && setMobileOpen(false)}
                              style={
                                isLeafActive(item.path, allItemRoutes)
                                  ? {
                                      backgroundColor: "var(--light)",
                                      color: "var(--primary)",
                                    }
                                  : undefined
                              }
                              className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                                isLeafActive(item.path, allItemRoutes)
                                  ? "font-semibold"
                                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                              }`}
                            >
                              <span
                                style={{
                                  backgroundColor: isLeafActive(
                                    item.path,
                                    allItemRoutes
                                  )
                                    ? "var(--primary)"
                                    : "#CBD5E1",
                                }}
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                              />
                              <span className="truncate">
                                Overview / {item.label}
                              </span>
                            </Link>
                          )}
                          {item.children.map((subItem) =>
                            renderNestedSubMenu(
                              subItem,
                              allItemRoutes,
                              isMobile
                            )
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            );
          })}
        </nav>

        {/* Subscription / Upgrade Card */}
        <div className="p-2.5 border-t border-slate-100 shrink-0 space-y-2">
          {showIconsOnly ? (
            <div className="flex flex-col items-center gap-1.5">
              {typeof setCollapsed === "function" && (
                <button
                  type="button"
                  onClick={() => setCollapsed(false)}
                  title="Expand sidebar"
                  aria-label="Expand sidebar"
                  className="w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <FiSidebar className="text-sm" />
                </button>
              )}
              <Link
                href={`${baseHref}/subscriptions`}
                title={`${planName} — Upgrade Now`}
                style={{
                  background:
                    "linear-gradient(135deg, var(--primary), var(--secondary))",
                }}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-xs"
              >
                <FiZap className="text-sm" />
              </Link>
              <Link
                href={isSlugReady ? `/${slug}` : "/"}
                title="Visit Storefront"
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="w-9 h-9 rounded-xl flex items-center justify-center"
              >
                <FiExternalLink className="text-sm" />
              </Link>
            </div>
          ) : (
            <>
              <div
                style={{
                  background:
                    "linear-gradient(135deg, var(--primary), var(--secondary))",
                }}
                className="rounded-xl p-3 text-white text-center shadow-xs"
              >
                <p className="text-sm font-bold leading-tight">{planName}</p>
                <p className="text-[11px] text-white/85 mt-0.5">
                  Expired: {expiryDate}
                </p>
                <Link
                  href={`${baseHref}/subscriptions`}
                  onClick={() => isMobile && setMobileOpen(false)}
                  style={{ color: "var(--primary)" }}
                  className="mt-2.5 inline-flex items-center justify-center gap-1.5 w-full bg-white hover:bg-slate-50 text-xs font-semibold py-1.5 px-3 rounded-lg transition"
                >
                  <FiZap className="text-xs" />
                  <span>Upgrade Now</span>
                </Link>
              </div>

              <Link
                href={isSlugReady ? `/${slug}` : "/"}
                onClick={() => isMobile && setMobileOpen(false)}
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold hover:opacity-90 transition"
              >
                <span>Visit Storefront</span>
                <FiExternalLink className="text-xs" />
              </Link>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-all duration-300 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative z-10 w-64 max-w-[80vw] h-full"
            >
              {renderNavContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}