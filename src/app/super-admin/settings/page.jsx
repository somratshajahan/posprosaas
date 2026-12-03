"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FiSettings,
  FiBell,
  FiMonitor,
  FiCreditCard,
  FiDollarSign,
  FiLogIn,
  FiUserPlus,
  FiGlobe,
  FiCheck,
} from "react-icons/fi";

const fieldStyle = {
  backgroundColor: "var(--light)",
  borderColor: "var(--secondary)",
};

const TABS = [
  { id: "all", label: "All Settings" },
  { id: "general", label: "General" },
  { id: "system", label: "System" },
  { id: "currencies", label: "Currencies" },
  { id: "products", label: "Products" },
  { id: "signup", label: "User Sign Up" },
  { id: "login", label: "Login Page" },
];

const SETTING_CARDS = [
  {
    id: "general-settings",
    tab: "general",
    title: "General Settings",
    description: "Configure the basic information of the site.",
    icon: FiSettings,
    href: "/super-admin/settings/general-settings",
  },
  {
    id: "notifications",
    tab: "system",
    title: "Notifications",
    description: "Control and configure the overall notification systems",
    icon: FiBell,
    href: "/super-admin/settings/notification",
  },
  {
    id: "system-settings",
    tab: "system",
    title: "System Settings",
    description: "Configure the basic information of the site.",
    icon: FiMonitor,
    href: "/super-admin/settings/system",
  },
  {
    id: "payment-gateway",
    tab: "system",
    title: "Payment Gateway",
    description: "View and update payment gateway settings",
    icon: FiCreditCard,
    href: "/super-admin/settings/gateways",
  },
  {
    id: "currencies",
    tab: "currencies",
    title: "Currencies",
    description: "View and update currency settings",
    icon: FiDollarSign,
    href: "/super-admin/settings/currencies",
  },
  {
    id: "login-page",
    tab: "login",
    title: "Login Page Settings",
    description: "View and update login page settings",
    icon: FiLogIn,
    href: "/super-admin/settings/login-pages",
  },
  {
    id: "user-sign-up",
    tab: "signup",
    title: "User Sign Up",
    description: "View and update user sign up settings",
    icon: FiUserPlus,
    tabTarget: "signup",
  },
  {
    id: "language-settings",
    tab: "system",
    title: "Language Settings",
    description: "Add, edit, update, or delete languages.",
    icon: FiGlobe,
    href: "/super-admin/settings/languages",
  },
];

const PRODUCT_FIELDS = [
  { id: "productCode", label: "Product Code" },
  { id: "productUnit", label: "Product Unit" },
  { id: "productBrand", label: "Product Brand" },
  { id: "productCategory", label: "Product Category" },
  { id: "medicineType", label: "Medicine Type" },
  { id: "boxSize", label: "Box Size" },
  { id: "productManufacturer", label: "Product Manufacturer" },
  { id: "strength", label: "Strength" },
  { id: "genericName", label: "Generic Name" },
  { id: "productShelf", label: "Product Shelf" },
  { id: "medicineDetails", label: "Medicine Details" },
  { id: "productImage", label: "Product Image" },
];

export default function SettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("all");
  const [savedToast, setSavedToast] = useState("");
  const [saving, setSaving] = useState(false);

  // Product Settings state
  const [productChecks, setProductChecks] = useState({
    productCode: false,
    productUnit: true,
    productBrand: false,
    productCategory: true,
    medicineType: true,
    boxSize: true,
    productManufacturer: false,
    strength: false,
    genericName: true,
    productShelf: false,
    medicineDetails: false,
    productImage: false,
  });

  // User Sign Up Email Setup state
  const [otpMode, setOtpMode] = useState("with_otp"); // "with_otp" | "without_otp"
  const [validTime, setValidTime] = useState(3);
  const [validUnit, setValidUnit] = useState("Minutes");

  const showToast = (message) => {
    setSavedToast(message);
    setTimeout(() => {
      setSavedToast((prev) => (prev === message ? "" : prev));
    }, 2600);
  };

  const handleCardClick = (card) => {
    if (card.href) {
      router.push(card.href);
      return;
    }
    if (card.tabTarget) {
      setActiveTab(card.tabTarget);
    }
  };

  const visibleCards =
    activeTab === "all"
      ? SETTING_CARDS
      : SETTING_CARDS.filter((card) => card.tab === activeTab);

  const allProductsSelected = PRODUCT_FIELDS.every(
    (field) => productChecks[field.id]
  );

  const handleToggleSelectAllProducts = () => {
    const nextValue = !allProductsSelected;
    const updated = {};
    PRODUCT_FIELDS.forEach((field) => {
      updated[field.id] = nextValue;
    });
    setProductChecks(updated);
  };

  const handleToggleProductField = (id) => {
    setProductChecks((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleUpdateProducts = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast("Product settings updated");
    }, 300);
  };

  const handleUpdateSignup = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast("User registration email setup updated");
    }, 300);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{ borderColor: "var(--light)" }}
      className="bg-white rounded-2xl border shadow-xs overflow-hidden"
    >
      {/* Top Title Header */}
      <div
        style={{ borderColor: "var(--light)" }}
        className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 border-b flex flex-wrap items-center justify-between gap-2"
      >
        <h1
          style={{ color: "var(--primary)" }}
          className="text-base sm:text-lg font-bold"
        >
          Settings
        </h1>

        {savedToast && (
          <span
            style={{
              backgroundColor: "var(--light)",
              color: "var(--primary)",
              borderColor: "var(--secondary)",
            }}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold"
          >
            <FiCheck className="text-xs" />
            {savedToast}
          </span>
        )}
      </div>

      {/* Horizontal Tab Bar */}
      <div
        style={{ borderColor: "var(--light)" }}
        className="border-b px-4 sm:px-6 flex items-center gap-6 overflow-x-auto"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                color: isActive ? "var(--primary)" : "#475569",
              }}
              className={`relative py-3 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive ? "font-semibold" : "hover:text-slate-900"
              }`}
            >
              <span>{tab.label}</span>
              {isActive && (
                <motion.span
                  layoutId="settingsActiveTabIndicator"
                  style={{
                    background:
                      "linear-gradient(90deg, var(--primary), var(--secondary))",
                  }}
                  className="absolute left-0 right-0 bottom-0 h-0.5 rounded-full"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content Area */}
      <div className="p-4 sm:p-6">
        {activeTab === "products" ? (
          /* Products Tab: Product Settings Checklist */
          <form onSubmit={handleUpdateProducts} className="space-y-5">
            <div
              style={{ borderColor: "var(--light)" }}
              className="flex items-center justify-between pb-3 border-b"
            >
              <h2
                style={{ color: "var(--primary)" }}
                className="text-sm sm:text-base font-bold"
              >
                Product Settings
              </h2>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={allProductsSelected}
                  onChange={handleToggleSelectAllProducts}
                  style={{ borderColor: "var(--secondary)" }}
                  className="checkbox checkbox-xs rounded"
                />
                <span>Select All</span>
              </label>
            </div>

            <div className="space-y-3 py-1">
              {PRODUCT_FIELDS.map((field) => (
                <label
                  key={field.id}
                  className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer select-none hover:text-slate-950"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(productChecks[field.id])}
                    onChange={() => handleToggleProductField(field.id)}
                    style={{ borderColor: "var(--secondary)" }}
                    className="checkbox checkbox-xs rounded"
                  />
                  <span>{field.label}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center justify-center pt-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                type="submit"
                disabled={saving}
                style={{
                  background:
                    "linear-gradient(90deg, var(--primary), var(--secondary))",
                }}
                className="btn btn-sm h-10 border-0 text-white rounded-lg px-8 font-semibold shadow-sm hover:opacity-95"
              >
                {saving ? "Updating..." : "Update"}
              </motion.button>
            </div>
          </form>
        ) : activeTab === "signup" ? (
          /* User Sign Up Tab: User Registration Email Setup */
          <form onSubmit={handleUpdateSignup} className="space-y-6">
            <div
              style={{ borderColor: "var(--light)" }}
              className="pb-3 border-b"
            >
              <h2
                style={{ color: "var(--primary)" }}
                className="text-sm sm:text-base font-bold"
              >
                User Registration Email Setup
              </h2>
            </div>

            <div className="space-y-4">
              {/* Option 1: Verify email with OTP */}
              <div className="space-y-2.5">
                <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-800 cursor-pointer">
                  <input
                    type="radio"
                    name="emailVerifyMode"
                    checked={otpMode === "with_otp"}
                    onChange={() => setOtpMode("with_otp")}
                    style={{ borderColor: "var(--secondary)" }}
                    className="radio radio-xs"
                  />
                  <span>Verify email with OTP on signup?</span>
                </label>

                {otpMode === "with_otp" && (
                  <div className="pl-6 space-y-1.5">
                    <span className="block text-xs font-medium text-slate-600">
                      Valid Time
                    </span>
                    <div
                      style={fieldStyle}
                      className="inline-flex items-center rounded-lg border overflow-hidden w-56 h-10"
                    >
                      <input
                        type="number"
                        min={1}
                        max={120}
                        value={validTime}
                        onChange={(e) =>
                          setValidTime(Math.max(1, Number(e.target.value) || 1))
                        }
                        className="w-full h-full px-3 bg-transparent text-xs sm:text-sm font-medium text-slate-800 focus:bg-white focus:outline-none"
                      />
                      <select
                        aria-label="Valid time unit"
                        value={validUnit}
                        onChange={(e) => setValidUnit(e.target.value)}
                        style={{
                          backgroundColor: "var(--light)",
                          color: "var(--primary)",
                          borderColor: "var(--secondary)",
                        }}
                        className="h-full px-2.5 border-l text-xs font-semibold focus:outline-none cursor-pointer"
                      >
                        <option value="Seconds">Seconds</option>
                        <option value="Minutes">Minutes</option>
                        <option value="Hours">Hours</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Option 2: Verify email without OTP */}
              <div>
                <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-800 cursor-pointer">
                  <input
                    type="radio"
                    name="emailVerifyMode"
                    checked={otpMode === "without_otp"}
                    onChange={() => setOtpMode("without_otp")}
                    style={{ borderColor: "var(--secondary)" }}
                    className="radio radio-xs"
                  />
                  <span>Verify email without OTP on signup?</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-center pt-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                type="submit"
                disabled={saving}
                style={{
                  background:
                    "linear-gradient(90deg, var(--primary), var(--secondary))",
                }}
                className="btn btn-sm h-10 border-0 text-white rounded-lg px-8 font-semibold shadow-sm hover:opacity-95"
              >
                {saving ? "Updating..." : "Update"}
              </motion.button>
            </div>
          </form>
        ) : (
          /* Cards Grid for All Settings, General, System, Currencies, Login Page */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleCards.map((card) => {
              const IconComponent = card.icon;
              return (
                <motion.div
                  key={card.id}
                  whileHover={{ y: -2 }}
                  onClick={() => handleCardClick(card)}
                  style={{ borderColor: "var(--light)" }}
                  className="w-full text-left rounded-xl border bg-white p-4 flex items-center gap-3.5 hover:border-secondary hover:bg-light/25 transition-all cursor-pointer"
                >
                  <div
                    style={{
                      backgroundColor: "var(--light)",
                      color: "var(--primary)",
                    }}
                    className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0"
                  >
                    <IconComponent className="text-lg" />
                  </div>

                  <div className="min-w-0">
                    <h3
                      style={{ color: "var(--primary)" }}
                      className="text-xs sm:text-sm font-bold truncate"
                    >
                      {card.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1 mt-0.5">
                      {card.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}