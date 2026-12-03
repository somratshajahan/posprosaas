"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiX,
  FiBriefcase,
  FiGrid,
  FiPhone,
  FiMail,
  FiLock,
  FiMapPin,
  FiDollarSign,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiShield,
  FiTrendingUp,
  FiLayers,
  FiArrowRight,
} from "react-icons/fi";
import { PublicOnlyGuard } from "@/components/auth/AuthGuards";

const BUSINESS_CATEGORIES = [
  "Pharmacy Store",
  "Grocery & Super Shop",
  "Electronics & Mobile",
  "Fashion & Clothing",
  "Restaurant & Cafe",
  "Hardware & Sanitary",
  "Cosmetics & Beauty",
  "General Store",
];

const FEATURES = [
  {
    icon: <FiTrendingUp className="w-4 h-4" />,
    title: "Real-Time Sales & Stock",
    desc: "Track daily revenue, inventory alerts, and profit effortlessly.",
  },
  {
    icon: <FiLayers className="w-4 h-4" />,
    title: "Multi-Branch & Staff Control",
    desc: "Assign custom roles and manage multiple outlets in one place.",
  },
  {
    icon: <FiShield className="w-4 h-4" />,
    title: "Free Forever Starter Tier",
    desc: "No credit card required—launch your digital store in 60 seconds.",
  },
];

const containerVariants = {
  hidden: { opacity: 0, scale: 0.98, y: 16 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.045,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: "easeOut" },
  },
};

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: "", color: "#E2E8F0" };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", color: "#EF4444" };
  if (score === 2) return { score: 2, label: "Fair", color: "#F59E0B" };
  if (score === 3) return { score: 3, label: "Good", color: "var(--primary)" };
  return { score: 4, label: "Strong", color: "#10B981" };
}

const RegisterPage = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [formData, setFormData] = useState({
    companyName: "",
    businessCategory: "Pharmacy Store",
    phone: "",
    email: "",
    password: "",
    companyAddress: "",
    startingBalance: "",
  });

  const strength = getPasswordStrength(formData.password);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleResetOrClose = () => {
    setFormData({
      companyName: "",
      businessCategory: "Pharmacy Store",
      phone: "",
      email: "",
      password: "",
      companyAddress: "",
      startingBalance: "",
    });
    setErrorMsg("");
    setSuccessMsg("");
    router.push("/login");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!formData.companyName.trim() || !formData.email.trim() || !formData.password) {
      setErrorMsg("Please fill in Company Name, Email, and Password.");
      return;
    }

    if (formData.password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    setIsSubmitting(true);

    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: formData.companyName.trim(),
          businessCategory: formData.businessCategory,
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          password: formData.password,
          companyAddress: formData.companyAddress.trim(),
          startingBalance: Number(formData.startingBalance || 0),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data?.error || data?.message || "Registration failed. Try again.");
      } else {
        // Store token and user data
        localStorage.setItem("auth_token", data.token);
        localStorage.setItem("auth_user", JSON.stringify(data.user));
        
        setSuccessMsg("Account created successfully! Redirecting to dashboard...");
        setTimeout(() => {
          // Redirect to business admin dashboard using slug
          const userSlug = data.user?.slug || data.user?._id;
          router.push(`/${userSlug}/admin`);
          router.refresh();
        }, 1200);
      }
    } catch {
      setErrorMsg("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        background:
          "radial-gradient(circle at 12% 18%, var(--light) 0%, #F8FAFC 42%, #EEF2FF 100%)",
      }}
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden"
    >
      {/* Ambient Background Decorative Orbs */}
      <motion.div
        animate={{ y: [0, -16, 0], x: [0, 10, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        style={{ backgroundColor: "var(--light)" }}
        className="w-72 h-72 rounded-full blur-3xl opacity-60 absolute -top-16 -left-16 pointer-events-none"
      />
      <motion.div
        animate={{ y: [0, 18, 0], x: [0, -12, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="w-80 h-80 rounded-full bg-indigo-200/40 blur-3xl absolute -bottom-20 -right-16 pointer-events-none"
      />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={{ borderColor: "var(--light)" }}
        className="w-full max-w-5xl bg-white/95 backdrop-blur-md rounded-3xl border shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10"
      >
        {/* Left Brand Showcase Panel */}
        <div
          style={{
            background:
              "linear-gradient(155deg, var(--primary) 0%, var(--secondary) 100%)",
          }}
          className="lg:col-span-5 p-7 sm:p-9 text-white flex flex-col justify-between relative overflow-hidden"
        >
          {/* Decorative Pattern Circles */}
          <div className="w-56 h-56 rounded-full border border-white/15 absolute -top-16 -right-16 pointer-events-none" />
          <div className="w-40 h-40 rounded-full bg-white/10 blur-2xl absolute bottom-10 -left-10 pointer-events-none" />

          <div className="relative z-10 space-y-6">
            {/* Brand Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-xs border border-white/20 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
              <span>Smart SaaS Store Setup</span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight">
                Launch &amp; scale your business in minutes.
              </h2>
              <p className="text-xs sm:text-sm text-blue-100 mt-2.5 leading-relaxed">
                Create your free store workspace today—manage sales, stock,
                customers, and finances from a single smart dashboard.
              </p>
            </div>

            {/* Live Store Preview Mini-Card */}
            <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider text-blue-100 font-semibold">
                  Live Store Preview
                </span>
                <span className="badge badge-xs bg-emerald-400/20 text-emerald-200 border-emerald-300/30 font-semibold px-2 py-2">
                  Free Plan
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-sm font-bold text-white truncate max-w-[180px]">
                    {formData.companyName.trim() || "Your Business Name"}
                  </p>
                  <p className="text-xs text-blue-100">
                    {formData.businessCategory}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-blue-100">Opening Balance</p>
                  <p className="text-base font-extrabold text-white">
                    ${Number(formData.startingBalance || 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            {/* Feature List */}
            <div className="space-y-3.5 pt-1">
              {FEATURES.map((feat, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0 mt-0.5">
                    {feat.icon}
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-white">
                      {feat.title}
                    </h3>
                    <p className="text-xs text-blue-100/90 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-8 mt-6 border-t border-white/15 flex items-center justify-between text-xs text-blue-100">
            <span>Trusted by 70+ active shops</span>
            <span className="font-semibold text-white">24/7 Cloud Sync</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 flex flex-col justify-between bg-white">
          {/* Top Header Bar */}
          <div
            style={{ borderBottomColor: "var(--light)" }}
            className="px-6 sm:px-8 py-4 border-b flex items-center justify-between bg-slate-50/50"
          >
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  Create a free account
                </h1>
                <span
                  style={{
                    backgroundColor: "var(--light)",
                    color: "var(--primary)",
                  }}
                  className="badge badge-sm border-0 font-bold text-[11px] px-2.5"
                >
                  Free Tier
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Fill in your store details to get started right away
              </p>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.08, rotate: 90 }}
              whileTap={{ scale: 0.92 }}
              onClick={handleResetOrClose}
              aria-label="Close registration form"
              style={{
                borderColor: "var(--light)",
                color: "var(--secondary)",
              }}
              className="btn btn-sm btn-circle bg-white border hover:bg-[var(--light)]/60 shadow-2xs"
            >
              <FiX className="text-base" />
            </motion.button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
            <AnimatePresence mode="wait">
              {errorMsg && (
                <motion.div
                  key="error-alert"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="alert bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm rounded-xl py-2.5 px-4"
                >
                  <span>{errorMsg}</span>
                </motion.div>
              )}

              {successMsg && (
                <motion.div
                  key="success-alert"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  style={{
                    backgroundColor: "var(--light)",
                    borderColor: "var(--primary)",
                    color: "var(--primary)",
                  }}
                  className="alert border text-xs sm:text-sm font-semibold rounded-xl py-2.5 px-4 flex items-center gap-2"
                >
                  <FiCheckCircle className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Row 1: Company/Business Name & Business Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <motion.div variants={itemVariants} className="form-control w-full">
                <label className="label pt-0 pb-1">
                  <span className="label-text text-xs font-bold text-slate-700">
                    Company/Business Name <span className="text-red-500">*</span>
                  </span>
                </label>
                <div className="relative">
                  <FiBriefcase
                    style={{
                      color:
                        focusedField === "companyName"
                          ? "var(--primary)"
                          : "#94A3B8",
                    }}
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors"
                  />
                  <input
                    type="text"
                    name="companyName"
                    required
                    value={formData.companyName}
                    onFocus={() => setFocusedField("companyName")}
                    onBlur={() => setFocusedField("")}
                    onChange={handleChange}
                    placeholder="Enter the company/store name"
                    style={{ borderColor: "var(--light)" }}
                    className="input input-bordered w-full pl-10 rounded-xl bg-slate-50/40 focus:bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-3 focus:ring-[var(--light)] transition-all"
                  />
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="form-control w-full">
                <label className="label pt-0 pb-1">
                  <span className="label-text text-xs font-bold text-slate-700">
                    Business category
                  </span>
                </label>
                <div className="relative">
                  <FiGrid
                    style={{
                      color:
                        focusedField === "businessCategory"
                          ? "var(--secondary)"
                          : "#94A3B8",
                    }}
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10 transition-colors"
                  />
                  <select
                    name="businessCategory"
                    value={formData.businessCategory}
                    onFocus={() => setFocusedField("businessCategory")}
                    onBlur={() => setFocusedField("")}
                    onChange={handleChange}
                    style={{ borderColor: "var(--light)" }}
                    className="select select-bordered w-full pl-10 rounded-xl bg-slate-50/40 focus:bg-white text-sm text-slate-800 font-medium focus:outline-none focus:border-[var(--primary)] focus:ring-3 focus:ring-[var(--light)] transition-all"
                  >
                    {BUSINESS_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </motion.div>
            </div>

            {/* Row 2: The Phone & Email Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <motion.div variants={itemVariants} className="form-control w-full">
                <label className="label pt-0 pb-1">
                  <span className="label-text text-xs font-bold text-slate-700">
                    The phone <span className="text-red-500">*</span>
                  </span>
                </label>
                <div className="relative">
                  <FiPhone
                    style={{
                      color:
                        focusedField === "phone" ? "var(--primary)" : "#94A3B8",
                    }}
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors"
                  />
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onFocus={() => setFocusedField("phone")}
                    onBlur={() => setFocusedField("")}
                    onChange={handleChange}
                    placeholder="Enter the phone number"
                    style={{ borderColor: "var(--light)" }}
                    className="input input-bordered w-full pl-10 rounded-xl bg-slate-50/40 focus:bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-3 focus:ring-[var(--light)] transition-all"
                  />
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="form-control w-full">
                <label className="label pt-0 pb-1">
                  <span className="label-text text-xs font-bold text-slate-700">
                    Email address <span className="text-red-500">*</span>
                  </span>
                </label>
                <div className="relative">
                  <FiMail
                    style={{
                      color:
                        focusedField === "email"
                          ? "var(--secondary)"
                          : "#94A3B8",
                    }}
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors"
                  />
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField("")}
                    onChange={handleChange}
                    placeholder="Enter your email address"
                    style={{ borderColor: "var(--light)" }}
                    className="input input-bordered w-full pl-10 rounded-xl bg-slate-50/40 focus:bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-3 focus:ring-[var(--light)] transition-all"
                  />
                </div>
              </motion.div>
            </div>

            {/* Row 3: Password & Company Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <motion.div variants={itemVariants} className="form-control w-full">
                <label className="label pt-0 pb-1">
                  <span className="label-text text-xs font-bold text-slate-700">
                    Password <span className="text-red-500">*</span>
                  </span>
                </label>
                <div className="relative">
                  <FiLock
                    style={{
                      color:
                        focusedField === "password"
                          ? "var(--primary)"
                          : "#94A3B8",
                    }}
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    required
                    value={formData.password}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField("")}
                    onChange={handleChange}
                    placeholder="Enter password"
                    style={{ borderColor: "var(--light)" }}
                    className="input input-bordered w-full pl-10 pr-10 rounded-xl bg-slate-50/40 focus:bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-3 focus:ring-[var(--light)] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <FiEyeOff className="w-4 h-4" />
                    ) : (
                      <FiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Live Password Strength Indicator */}
                {formData.password && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex-1 grid grid-cols-4 gap-1 h-1.5">
                      {[1, 2, 3, 4].map((level) => (
                        <span
                          key={level}
                          style={{
                            backgroundColor:
                              strength.score >= level
                                ? strength.color
                                : "#E2E8F0",
                          }}
                          className="rounded-full transition-all duration-300"
                        />
                      ))}
                    </div>
                    <span
                      style={{ color: strength.color }}
                      className="text-[11px] font-bold"
                    >
                      {strength.label}
                    </span>
                  </div>
                )}
              </motion.div>

              <motion.div variants={itemVariants} className="form-control w-full">
                <label className="label pt-0 pb-1">
                  <span className="label-text text-xs font-bold text-slate-700">
                    Company address
                  </span>
                </label>
                <div className="relative">
                  <FiMapPin
                    style={{
                      color:
                        focusedField === "companyAddress"
                          ? "var(--secondary)"
                          : "#94A3B8",
                    }}
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors"
                  />
                  <input
                    type="text"
                    name="companyAddress"
                    value={formData.companyAddress}
                    onFocus={() => setFocusedField("companyAddress")}
                    onBlur={() => setFocusedField("")}
                    onChange={handleChange}
                    placeholder="Enter the company address"
                    style={{ borderColor: "var(--light)" }}
                    className="input input-bordered w-full pl-10 rounded-xl bg-slate-50/40 focus:bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-3 focus:ring-[var(--light)] transition-all"
                  />
                </div>
              </motion.div>
            </div>

            {/* Row 4: Full Width Starting Balance */}
            <motion.div variants={itemVariants} className="form-control w-full">
              <label className="label pt-0 pb-1">
                <span className="label-text text-xs font-bold text-slate-700">
                  Starting balance
                </span>
                <span className="label-text-alt text-[11px] text-slate-400">
                  Optional initial cash/account balance
                </span>
              </label>
              <div className="relative">
                <FiDollarSign
                  style={{
                    color:
                      focusedField === "startingBalance"
                        ? "var(--primary)"
                        : "#94A3B8",
                  }}
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors"
                />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  name="startingBalance"
                  value={formData.startingBalance}
                  onFocus={() => setFocusedField("startingBalance")}
                  onBlur={() => setFocusedField("")}
                  onChange={handleChange}
                  placeholder="Enter starting balance"
                  style={{ borderColor: "var(--light)" }}
                  className="input input-bordered w-full pl-10 rounded-xl bg-slate-50/40 focus:bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-3 focus:ring-[var(--light)] transition-all"
                />
              </div>
            </motion.div>

            {/* Bottom Centered Action Buttons (Closing & Save) */}
            <motion.div
              variants={itemVariants}
              className="pt-3 flex items-center justify-center gap-3.5"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleResetOrClose}
                style={{
                  borderColor: "var(--secondary)",
                  color: "var(--secondary)",
                }}
                className="btn btn-outline min-w-[125px] rounded-xl font-bold text-sm hover:bg-[var(--light)]/50 hover:border-[var(--secondary)] hover:text-[var(--secondary)]"
              >
                Closing
              </motion.button>

              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  background:
                    "linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)",
                }}
                className="btn text-white min-w-[140px] rounded-xl font-bold text-sm shadow-lg shadow-blue-600/20 hover:opacity-95 border-0 flex items-center gap-2"
              >
                {isSubmitting ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <>
                    <span>Save</span>
                    <FiArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            </motion.div>

            {/* Footer Sign-in Link */}
            <div className="text-center pt-2 border-t border-slate-100">
              <p className="text-xs text-slate-500">
                Already have a store account?{" "}
                <Link
                  href="/login"
                  style={{ color: "var(--primary)" }}
                  className="font-bold hover:underline"
                >
                  Sign In here
                </Link>
              </p>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default function RegisterPageWrapper() {
  return (
    <PublicOnlyGuard>
      <RegisterPage />
    </PublicOnlyGuard>
  );
}