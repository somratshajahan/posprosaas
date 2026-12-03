"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiUser,
  FiMail,
  FiImage,
  FiCheckCircle,
  FiCalendar,
  FiSave,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";
import { useAuth } from "@/lib/auth-context";
import Image from "next/image";
import Banner from "../../../assets/banner.jpg";
import avatar from "../../../assets/avatar.png";

const containerVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut",
      staggerChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: "easeOut" },
  },
};

export default function UserProfilePage() {
  const { user } = useAuth();
  const sessionUser = user;

  const [edits, setEdits] = useState({
    name: null,
    email: null,
    avatarUrl: null,
    fileName: "No file chosen",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const displayName = edits.name ?? sessionUser?.name ?? "Super Admin";
  const displayEmail =
    edits.email ?? sessionUser?.email ?? "superadmin@acnoo.com";
  const displayAvatar = edits.avatarUrl ?? sessionUser?.image ?? avatar;
  const registrationDate = sessionUser?.createdAt
    ? new Date(sessionUser.createdAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "25 Oct, 2026";

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    newPass: false,
    confirm: false,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setEdits((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setEdits((prev) => ({
      ...prev,
      avatarUrl: previewUrl,
      fileName: file.name,
    }));
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: "", text: "" });

    if (edits.newPassword || edits.confirmPassword || edits.currentPassword) {
      if (!edits.currentPassword) {
        setStatusMsg({
          type: "error",
          text: "Please enter your current password to change password.",
        });
        return;
      }
      if (edits.newPassword.length < 6) {
        setStatusMsg({
          type: "error",
          text: "New password must be at least 6 characters long.",
        });
        return;
      }
      if (edits.newPassword !== edits.confirmPassword) {
        setStatusMsg({
          type: "error",
          text: "New password and confirm password do not match.",
        });
        return;
      }
    }

    setIsSaving(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 650));

      setEdits((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));

      setStatusMsg({
        type: "success",
        text: "Profile changes saved successfully!",
      });
    } catch {
      setStatusMsg({
        type: "error",
        text: "Failed to save profile changes. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      style={{
        background:
          "radial-gradient(circle at top right, var(--light) 0%, #F8FAFC 50%, #EEF2FF 100%)",
      }}
      className="min-h-screen p-4 sm:p-6 lg:p-8"
    >
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <motion.div
          variants={itemVariants}
          style={{ borderColor: "var(--light)" }}
          className="lg:col-span-4 bg-white rounded-2xl border shadow-sm overflow-hidden"
        >
          <div className="relative h-36 w-full overflow-hidden">
            <Image
              src={Banner}
              alt="Profile Banner"
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover"
            />
            <div
              style={{
                background:
                  "linear-gradient(180deg, rgba(37,99,235,0.12) 0%, rgba(79,70,229,0.28) 100%)",
              }}
              className="absolute inset-0"
            />
          </div>

          <div className="flex justify-center -mt-12 relative z-10 px-4">
            <motion.div
              whileHover={{ scale: 1.05 }}
              style={{
                borderColor: "#FFFFFF",
                boxShadow: "0 0 0 3px var(--primary)",
              }}
              className="w-24 h-24 rounded-full border-4 overflow-hidden bg-white shadow-md relative"
            >
              <Image
                src={displayAvatar}
                alt={displayName}
                fill
                sizes="96px"
                unoptimized={typeof displayAvatar === "string"}
                className="object-cover"
              />
            </motion.div>
          </div>

          <div className="p-5 pt-4 space-y-2.5 text-xs sm:text-sm">
            <div
              style={{ borderColor: "var(--light)" }}
              className="px-3.5 py-2.5 rounded-xl border bg-slate-50/50 flex items-center justify-between gap-2"
            >
              <span className="text-slate-600 font-medium truncate">
                <strong className="text-slate-800">Name:</strong> {displayName}
              </span>
              <FiUser
                style={{ color: "var(--primary)" }}
                className="w-4 h-4 shrink-0"
              />
            </div>

            <div
              style={{ borderColor: "var(--light)" }}
              className="px-3.5 py-2.5 rounded-xl border bg-slate-50/50 flex items-center justify-between gap-2"
            >
              <span className="text-slate-600 font-medium truncate">
                <strong className="text-slate-800">Email:</strong> {displayEmail}
              </span>
              <FiMail
                style={{ color: "var(--secondary)" }}
                className="w-4 h-4 shrink-0"
              />
            </div>

            <div
              style={{ borderColor: "var(--light)" }}
              className="px-3.5 py-2.5 rounded-xl border bg-slate-50/50 flex items-center justify-between gap-2"
            >
              <span className="text-slate-600 font-medium truncate">
                <strong className="text-slate-800">Registration Date:</strong>{" "}
                {registrationDate}
              </span>
              <FiCalendar
                style={{ color: "var(--primary)" }}
                className="w-4 h-4 shrink-0"
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          style={{ borderColor: "var(--light)" }}
          className="lg:col-span-8 bg-white rounded-2xl border shadow-sm overflow-hidden"
        >
          <div
            style={{ borderBottomColor: "var(--light)" }}
            className="px-6 py-4 border-b flex items-center justify-between"
          >
            <h1 className="text-base sm:text-lg font-bold text-slate-900">
              User Profile
            </h1>
            <span
              style={{
                backgroundColor: "var(--light)",
                color: "var(--primary)",
              }}
              className="badge badge-sm border-0 font-semibold px-3 py-2"
            >
              Account Settings
            </span>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <AnimatePresence mode="wait">
              {statusMsg.text && (
                <motion.div
                  key={statusMsg.type}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  style={
                    statusMsg.type === "success"
                      ? {
                          backgroundColor: "var(--light)",
                          borderColor: "var(--primary)",
                          color: "var(--primary)",
                        }
                      : undefined
                  }
                  className={`alert border text-xs sm:text-sm font-medium rounded-xl py-2.5 px-4 flex items-center gap-2 ${
                    statusMsg.type === "error"
                      ? "bg-red-50 border-red-200 text-red-700"
                      : ""
                  }`}
                >
                  <FiCheckCircle className="w-4 h-4 shrink-0" />
                  <span>{statusMsg.text}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center"
            >
              <label
                htmlFor="name"
                className="sm:col-span-4 text-xs sm:text-sm font-medium text-slate-700"
              >
                Name
              </label>
              <div className="sm:col-span-8">
                <input
                  id="name"
                  type="text"
                  name="name"
                  required
                  value={displayName}
                  onChange={handleFieldChange}
                  style={{ borderColor: "var(--light)" }}
                  className="input input-bordered w-full rounded-xl bg-white text-sm text-slate-800 focus:outline-none focus:border-primary focus:ring-2 focus:ring-light transition-all"
                />
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center"
            >
              <label
                htmlFor="email"
                className="sm:col-span-4 text-xs sm:text-sm font-medium text-slate-700"
              >
                Email
              </label>
              <div className="sm:col-span-8">
                <input
                  id="email"
                  type="email"
                  name="email"
                  required
                  value={displayEmail}
                  onChange={handleFieldChange}
                  style={{ borderColor: "var(--light)" }}
                  className="input input-bordered w-full rounded-xl bg-white text-sm text-slate-800 focus:outline-none focus:border-primary focus:ring-2 focus:ring-light transition-all"
                />
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center"
            >
              <label className="sm:col-span-4 text-xs sm:text-sm font-medium text-slate-700">
                Profile Picture
              </label>
              <div className="sm:col-span-8">
                <label
                  style={{ borderColor: "var(--light)" }}
                  className="flex items-center rounded-xl border bg-white overflow-hidden cursor-pointer focus-within:ring-2 focus-within:ring-light"
                >
                  <span
                    style={{
                      backgroundColor: "#F1F5F9",
                      borderRightColor: "var(--light)",
                    }}
                    className="px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-700 border-r hover:bg-light/50 transition-colors shrink-0 flex items-center gap-1.5"
                  >
                    <FiImage
                      style={{ color: "var(--primary)" }}
                      className="w-3.5 h-3.5"
                    />
                    <span>Choose file</span>
                  </span>
                  <span className="px-3.5 py-2.5 text-xs sm:text-sm text-slate-500 truncate">
                    {edits.fileName}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center"
            >
              <label
                htmlFor="currentPassword"
                className="sm:col-span-4 text-xs sm:text-sm font-medium text-slate-700"
              >
                Current Password
              </label>
              <div className="sm:col-span-8 relative">
                <input
                  id="currentPassword"
                  type={showPasswords.current ? "text" : "password"}
                  name="currentPassword"
                  value={edits.currentPassword}
                  onChange={handleFieldChange}
                  placeholder="Enter Your Current Password"
                  style={{ borderColor: "var(--light)" }}
                  className="input input-bordered w-full pr-10 rounded-xl bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-light transition-all"
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("current")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Toggle current password"
                >
                  {showPasswords.current ? (
                    <FiEyeOff className="w-4 h-4" />
                  ) : (
                    <FiEye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center"
            >
              <label
                htmlFor="newPassword"
                className="sm:col-span-4 text-xs sm:text-sm font-medium text-slate-700"
              >
                New Password
              </label>
              <div className="sm:col-span-8 relative">
                <input
                  id="newPassword"
                  type={showPasswords.newPass ? "text" : "password"}
                  name="newPassword"
                  value={edits.newPassword}
                  onChange={handleFieldChange}
                  placeholder="Enter New Password"
                  style={{ borderColor: "var(--light)" }}
                  className="input input-bordered w-full pr-10 rounded-xl bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-light transition-all"
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("newPass")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Toggle new password"
                >
                  {showPasswords.newPass ? (
                    <FiEyeOff className="w-4 h-4" />
                  ) : (
                    <FiEye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center"
            >
              <label
                htmlFor="confirmPassword"
                className="sm:col-span-4 text-xs sm:text-sm font-medium text-slate-700"
              >
                Confirm password
              </label>
              <div className="sm:col-span-8 relative">
                <input
                  id="confirmPassword"
                  type={showPasswords.confirm ? "text" : "password"}
                  name="confirmPassword"
                  value={edits.confirmPassword}
                  onChange={handleFieldChange}
                  placeholder="Enter Confirm password"
                  style={{ borderColor: "var(--light)" }}
                  className="input input-bordered w-full pr-10 rounded-xl bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-light transition-all"
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("confirm")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Toggle confirm password"
                >
                  {showPasswords.confirm ? (
                    <FiEyeOff className="w-4 h-4" />
                  ) : (
                    <FiEye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="pt-3 flex justify-start"
            >
              <motion.button
                type="submit"
                disabled={isSaving}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  background:
                    "linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)",
                }}
                className="btn text-white rounded-xl px-6 font-semibold text-sm shadow-md border-0 flex items-center gap-2"
              >
                {isSaving ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <>
                    <FiSave className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </motion.button>
            </motion.div>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
}