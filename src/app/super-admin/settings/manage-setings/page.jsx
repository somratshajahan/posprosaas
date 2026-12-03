"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiCheck } from "react-icons/fi";

const fieldStyle = {
  backgroundColor: "var(--light)",
  borderColor: "var(--secondary)",
};

const SETTINGS_TABS = [
  { id: "all", label: "All Settings" },
  { id: "general", label: "General" },
  { id: "system", label: "System" },
  { id: "currencies", label: "Currencies" },
  { id: "products", label: "Products" },
  { id: "signup", label: "User Sign Up" },
  { id: "login", label: "Login Page" },
];

export default function UserSignUpSettingsPage() {
  const [activeTab, setActiveTab] = useState("signup");
  const [verificationMode, setVerificationMode] = useState("with_otp"); // "with_otp" | "without_otp"
  const [validTime, setValidTime] = useState(3);
  const [timeUnit, setTimeUnit] = useState("Minutes");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  const handleUpdate = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSavedNotice("User registration email setup updated");
      setTimeout(() => {
        setSavedNotice("");
      }, 2600);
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
      {/* Top Header */}
      <div
        style={{ borderColor: "var(--light)" }}
        className="px-5 sm:px-6 pt-4 sm:pt-5 pb-3 border-b flex flex-wrap items-center justify-between gap-2"
      >
        <h1
          style={{ color: "var(--primary)" }}
          className="text-base sm:text-lg font-bold"
        >
          Settings
        </h1>

        {savedNotice && (
          <span
            style={{
              backgroundColor: "var(--light)",
              color: "var(--primary)",
              borderColor: "var(--secondary)",
            }}
            className="inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-xs font-semibold"
          >
            <FiCheck className="text-xs" />
            {savedNotice}
          </span>
        )}
      </div>

      {/* Horizontal Settings Tabs */}
      <div
        style={{ borderColor: "var(--light)" }}
        className="border-b px-5 sm:px-6 flex items-center gap-6 overflow-x-auto"
      >
        {SETTINGS_TABS.map((tab) => {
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
                  layoutId="userSignUpTabUnderline"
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

      {/* Section Content */}
      <form onSubmit={handleUpdate} className="p-5 sm:p-6 space-y-6">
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
                name="signupEmailVerification"
                checked={verificationMode === "with_otp"}
                onChange={() => setVerificationMode("with_otp")}
                style={{ borderColor: "var(--secondary)" }}
                className="radio radio-xs"
              />
              <span>Verify email with OTP on signup?</span>
            </label>

            {verificationMode === "with_otp" && (
              <div className="pl-6 space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  Valid Time
                </label>

                <div
                  style={fieldStyle}
                  className="inline-flex items-center rounded-lg border overflow-hidden w-60 h-10"
                >
                  <input
                    type="number"
                    min={1}
                    max={1440}
                    value={validTime}
                    onChange={(e) =>
                      setValidTime(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="w-full h-full px-3 bg-transparent text-xs sm:text-sm font-medium text-slate-800 focus:bg-white focus:outline-none"
                  />

                  <select
                    aria-label="OTP valid time unit"
                    value={timeUnit}
                    onChange={(e) => setTimeUnit(e.target.value)}
                    style={{
                      backgroundColor: "var(--light)",
                      color: "var(--primary)",
                      borderColor: "var(--secondary)",
                    }}
                    className="h-full px-3 border-l text-xs font-semibold focus:outline-none cursor-pointer"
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
                name="signupEmailVerification"
                checked={verificationMode === "without_otp"}
                onChange={() => setVerificationMode("without_otp")}
                style={{ borderColor: "var(--secondary)" }}
                className="radio radio-xs"
              />
              <span>Verify email without OTP on signup?</span>
            </label>
          </div>
        </div>

        {/* Centered Update Button */}
        <div className="flex items-center justify-center pt-6">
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
    </motion.div>
  );
}