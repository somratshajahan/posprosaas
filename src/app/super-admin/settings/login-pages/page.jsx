"use client";

import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { FiUpload, FiCheck, FiX } from "react-icons/fi";

export default function LoginPageSettingsPage() {
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");
  const fileInputRef = useRef(null);

  const handleFileSelect = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(String(reader.result || ""));
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleClearImage = (e) => {
    e.stopPropagation();
    setPreviewUrl("");
    setFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSavedNotice("Login page settings updated");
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
      {/* Top Card Header */}
      <div
        style={{ borderColor: "var(--light)" }}
        className="px-5 sm:px-6 py-4 border-b flex flex-wrap items-center justify-between gap-2"
      >
        <h1
          style={{ color: "var(--primary)" }}
          className="text-base sm:text-lg font-bold"
        >
          Login Page Settings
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

      {/* Form Body */}
      <form onSubmit={handleUpdate} className="p-5 sm:p-6 space-y-8">
        <div className="max-w-lg">
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            style={{
              borderColor: isDragging ? "var(--primary)" : "var(--secondary)",
              backgroundColor: isDragging ? "var(--light)" : "#FFFFFF",
            }}
            className="relative rounded-xl border-2 border-dashed p-4 min-h-[155px] flex flex-col justify-between transition-colors cursor-pointer hover:bg-[var(--light)]/35"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-medium text-slate-800">
                Login Page Icon
              </span>

              {previewUrl && (
                <button
                  type="button"
                  onClick={handleClearImage}
                  title="Remove image"
                  className="p-1 rounded-full text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <FiX className="text-sm" />
                </button>
              )}
            </div>

            {previewUrl ? (
              <div className="flex flex-col items-center justify-center py-2 gap-1.5">
                <img
                  src={previewUrl}
                  alt="Login Page Icon Preview"
                  className="h-16 w-auto object-contain rounded"
                />
                <span className="text-[11px] text-slate-500 truncate max-w-full">
                  {fileName}
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-4 gap-2 text-slate-500">
                <FiUpload className="text-xl text-slate-500" />
                <span className="text-xs font-medium text-slate-500">
                  Drag &amp; Drop Image
                </span>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
                e.target.value = "";
              }}
              className="hidden"
            />
          </div>
        </div>

        {/* Centered Update Button */}
        <div className="flex items-center justify-center pt-2 pb-1">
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