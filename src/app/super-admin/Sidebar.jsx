"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import logo from "../../assets/logo.png";

import { RxDashboard } from "react-icons/rx";
import {
  MdAddBusiness,
  MdManageAccounts,
  MdOutlineProductionQuantityLimits,
  MdOutlineStoreMallDirectory,
  MdOutlineSubscriptions,
} from "react-icons/md";
import { AiOutlineMenuFold } from "react-icons/ai";
import { FcAdvertising } from "react-icons/fc";
import { TbReportSearch } from "react-icons/tb";
import { FaUserCog } from "react-icons/fa";
import { RiSoundModuleFill } from "react-icons/ri";
import { FiChevronDown } from "react-icons/fi";

const navItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/super-admin",
    icon: <RxDashboard />,
  },
  {
    id: "stores",
    label: "Store List",
    href: "/super-admin/stores",
    icon: <MdOutlineStoreMallDirectory />,
  },
  {
    id: "categories",
    label: "Category List",
    href: "/super-admin/category-list",
    icon: <AiOutlineMenuFold />,
  },
  {
    id: "advertising",
    label: "Advertising",
    href: "/super-admin/ads",
    icon: <FcAdvertising />,
  },
  {
    id: "products",
    label: "Products",
    href: "/super-admin/products",
    icon: <MdOutlineProductionQuantityLimits />,
    subMenu: [
      { label: "All Products", href: "/super-admin/products/all-products" },
      { label: "Ad Products", href: "/super-admin/products/ad-products" },
      { label: "Bulk Upload", href: "/super-admin/products/bulk-upload" },
      { label: "Categories", href: "/super-admin/products/categories" },
      { label: "Units", href: "/super-admin/products/units" },
      { label: "Medicine Types", href: "/super-admin/products/medicine-types" },
      { label: "Manufactures", href: "/super-admin/products/manufactures" },
      { label: "Box Size", href: "/super-admin/products/box-size" },
    ],
  },
  {
    id: "subscription-plans",
    label: "Subscription Plans",
    href: "/super-admin/plans",
    icon: <MdOutlineSubscriptions />,
    subMenu: [
      { label: "Create Plans", href: "/super-admin/plans/create-plans" },
      { label: "Manage Plans", href: "/super-admin/plans/manage-plans" },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    href: "/super-admin/reports",
    icon: <TbReportSearch />,
    subMenu: [
      {
        label: "Subscription Reports",
        href: "/super-admin/reports/subscription",
      },
      {
        label: "Manual Payments",
        href: "/super-admin/reports/manual-payments",
      },
      { label: "Active Store", href: "/super-admin/reports/active-store" },
      { label: "Expired Store", href: "/super-admin/reports/expired-store" },
    ],
  },
  {
    id: "staff-manager",
    label: "Staff Manager",
    href: "/super-admin/staff-manager",
    icon: <MdManageAccounts />,
    subMenu: [
      { label: "Create Staff", href: "/super-admin/staff-manager/create" },
      { label: "Manage Staff", href: "/super-admin/staff-manager/manage" },
    ],
  },
  {
    id: "user-roles",
    label: "User Roles",
    href: "/super-admin/user-roles",
    icon: <FaUserCog />,
    subMenu: [
      { label: "Roles", href: "/super-admin/user-roles/roles" },
      { label: "Permissions", href: "/super-admin/user-roles/permissions" },
    ],
  },
  {
    id: "addons",
    label: "Add-Ons",
    href: "/super-admin/addons",
    icon: <MdAddBusiness />,
  },
  {
    id: "frontend-modules",
    label: "Frontend Modules",
    href: "/super-admin/frontend-modules",
    icon: <RiSoundModuleFill />,
    subMenu: [
      { label: "Manage Pages", href: "/super-admin/frontend-modules/pages" },
      { label: "Features", href: "/super-admin/frontend-modules/features" },
      { label: "Blogs", href: "/super-admin/frontend-modules/blogs" },
      {
        label: "Testimonials",
        href: "/super-admin/frontend-modules/testimonials",
      },
      {
        label: "Interfaces",
        href: "/super-admin/frontend-modules/interfaces",
      },
      {
        label: "Terms & Conditions",
        href: "/super-admin/frontend-modules/terms-and-conditions",
      },
      {
        label: "Privacy Policy",
        href: "/super-admin/frontend-modules/privacy-policy",
      },
      { label: "Message", href: "/super-admin/frontend-modules/message" },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    href: "/super-admin/settings",
    icon: "⚙️",
  },
];

export default function Sidebar({
  mobileOpen,
  setMobileOpen,
  collapsed = false,
}) {
  const pathname = usePathname();
  const [menuState, setMenuState] = useState(() => ({
    pathname,
    openMenus: {},
  }));
  const openMenus = menuState.pathname === pathname ? menuState.openMenus : {};

  const isSubItemActive = (href) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const isParentActive = (item) => {
    if (item.subMenu?.length) {
      return (
        pathname === item.href ||
        pathname.startsWith(`${item.href}/`) ||
        item.subMenu.some((sub) => isSubItemActive(sub.href))
      );
    }
    if (item.href === "/super-admin") return pathname === "/super-admin";
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const toggleSubMenu = (id, isOpen) => {
    setMenuState({
      pathname,
      openMenus: { ...openMenus, [id]: !isOpen },
    });
  };

  const renderSidebarBody = (isMobileDrawer = false) => {
    const showIconsOnly = !isMobileDrawer && collapsed;

    return (
      <aside
        className={`flex h-full flex-col justify-between bg-base-200 text-base-content border-r border-base-300 transition-all duration-300 ${
          showIconsOnly ? "w-20" : "w-72"
        }`}
      >
        {/* Top Brand + Navigation */}
        <div className="flex flex-col overflow-hidden">
          {/* Brand Header */}
          <div className="flex h-16 items-center justify-between px-4 border-b border-base-300">
            <Link
              href="/super-admin"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2.5 overflow-hidden"
            >
              <Image
                src={logo}
                alt="logo"
                className="h-24 w-auto object-contain shrink-0"
              />
            </Link>

            {isMobileDrawer && (
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="btn btn-ghost btn-xs btn-square"
                aria-label="Close sidebar"
              >
                ✕
              </button>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-1">
            {navItems.map((item) => {
              const hasSubMenu = Boolean(item.subMenu?.length);
              const isOpen =
                openMenus[item.id] ??
                item.subMenu?.some((sub) => isSubItemActive(sub.href)) ??
                false;
              const active = isParentActive(item);

              if (!hasSubMenu) {
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={showIconsOnly ? item.label : undefined}
                    className={`relative flex items-center ${
                      showIconsOnly ? "justify-center px-2" : "gap-3 px-3.5"
                    } rounded-xl py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "text-primary-content"
                        : "text-base-content/80 hover:bg-base-300/70 hover:text-base-content"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={
                          isMobileDrawer
                            ? "mobileSuperAdminActivePill"
                            : "desktopSuperAdminActivePill"
                        }
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-xl bg-primary z-0"
                      />
                    )}
                    <span className="relative z-10 text-lg shrink-0">
                      {item.icon}
                    </span>
                    {!showIconsOnly && (
                      <span className="relative z-10 truncate">
                        {item.label}
                      </span>
                    )}
                  </Link>
                );
              }

              return (
                <div key={item.id} className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => toggleSubMenu(item.id, isOpen)}
                    title={showIconsOnly ? item.label : undefined}
                    className={`relative w-full flex items-center ${
                      showIconsOnly
                        ? "justify-center px-2"
                        : "justify-between px-3.5"
                    } rounded-xl py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "text-primary-content"
                        : "text-base-content/80 hover:bg-base-300/70 hover:text-base-content"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={
                          isMobileDrawer
                            ? "mobileSuperAdminActivePill"
                            : "desktopSuperAdminActivePill"
                        }
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-xl bg-primary z-0"
                      />
                    )}

                    <span
                      className={`relative z-10 flex items-center ${
                        showIconsOnly ? "" : "gap-3"
                      } min-w-0`}
                    >
                      <span className="text-lg shrink-0">{item.icon}</span>
                      {!showIconsOnly && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>

                    {!showIconsOnly && (
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.22, ease: "easeInOut" }}
                        className="relative z-10 text-base shrink-0"
                      >
                        <FiChevronDown />
                      </motion.span>
                    )}
                  </button>

                  {/* Framer Motion Collapsible Sub-menu */}
                  <AnimatePresence initial={false}>
                    {isOpen && !showIconsOnly && (
                      <motion.ul
                        key="submenu"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="menu menu-sm overflow-hidden pl-5 pr-1 py-1 space-y-0.5 before:bg-base-300"
                      >
                        {item.subMenu.map((sub, idx) => {
                          const subActive = isSubItemActive(sub.href);
                          return (
                            <motion.li
                              key={sub.href}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -6 }}
                              transition={{
                                duration: 0.18,
                                delay: idx * 0.03,
                              }}
                            >
                              <Link
                                href={sub.href}
                                onClick={() => setMobileOpen(false)}
                                className={`rounded-lg py-2 text-[13px] transition-colors ${
                                  subActive
                                    ? "bg-primary/15 text-primary font-semibold"
                                    : "text-base-content/75 hover:bg-base-300/60 hover:text-base-content"
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    subActive
                                      ? "bg-primary"
                                      : "bg-base-content/35"
                                  }`}
                                />
                                <span className="truncate">{sub.label}</span>
                              </Link>
                            </motion.li>
                          );
                        })}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Footer Version */}
        <div className="py-3 px-2 border-t border-base-300">
          <p className="text-center text-primary text-xs font-semibold truncate">
            {showIconsOnly ? "v3.2" : "version: 3.2"}
          </p>
        </div>
      </aside>
    );
  };

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <div
        className={`hidden lg:block lg:shrink-0 transition-all duration-300 ${
          collapsed ? "lg:w-20" : "lg:w-72"
        }`}
      >
        {renderSidebarBody(false)}
      </div>

      {/* Mobile Drawer with Framer Motion (বন্ধ থাকলে সম্পূর্ণ hide) */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            />

            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative z-10 h-full"
            >
              {renderSidebarBody(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
