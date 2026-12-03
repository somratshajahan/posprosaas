"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FiList } from "react-icons/fi";
import { superAdminApi } from "@/lib/api";

const inputStyle = {
  backgroundColor: "rgba(219, 234, 254, 0.25)",
  borderColor: "var(--light)",
};

export default function CreateCategoryPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [status, setStatus] = useState(true);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const handleReset = () => {
    setName("");
    setStatus(true);
    setDescription("");
    setFeedback({ type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    setFeedback({ type: "", message: "" });

    try {
      await superAdminApi.categories.create({
        name: name.trim(),
        isActive: status,
        description: description.trim(),
      });

      setFeedback({
        type: "success",
        message: "Category created successfully.",
      });

      setTimeout(() => {
        router.push("/super-admin/category-list");
      }, 600);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Could not save category.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{ borderColor: "var(--light)" }}
      className="bg-white rounded-2xl border shadow-xs p-4 sm:p-6"
    >
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
          Add Category
        </h1>

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}>
          <Link
            href="/super-admin/category-list"
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm border-0 text-white rounded-lg px-4 font-semibold gap-1.5 shadow-sm hover:opacity-95"
          >
            <FiList className="text-sm" />
            <span>View List</span>
          </Link>
        </motion.div>
      </div>

      {/* Feedback Alert */}
      {feedback.message && (
        <div
          className={`alert ${
            feedback.type === "error" ? "alert-error" : "alert-success"
          } mt-4 py-2.5 text-xs sm:text-sm rounded-xl`}
        >
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Form Section */}
      <form onSubmit={handleSubmit} className="pt-5 space-y-5">
        {/* Row 1: Category Name & Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Category Name */}
          <div className="form-control">
            <label className="label py-1.5">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Category Name
              </span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter Name"
              style={inputStyle}
              className="input input-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--light)] focus:outline-none transition-all"
            />
          </div>

          {/* Status Box with Pill Toggle */}
          <div className="form-control">
            <label className="label py-1.5">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Status
              </span>
            </label>

            <div
              style={{
                backgroundColor: status
                  ? "rgba(219, 234, 254, 0.35)"
                  : "#F8FAFC",
                borderColor: status ? "var(--primary)" : "var(--light)",
              }}
              className="h-12 px-4 rounded-lg border flex items-center justify-between transition-colors"
            >
              <span
                style={{
                  color: status ? "var(--primary)" : "#64748B",
                }}
                className="text-xs sm:text-sm font-semibold"
              >
                {status ? "Active" : "Inactive"}
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={status}
                aria-label="Toggle category status"
                onClick={() => setStatus((prev) => !prev)}
                style={{
                  backgroundColor: status ? "var(--primary)" : "#CBD5E1",
                }}
                className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 focus:outline-none"
              >
                <motion.span
                  layout
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 32,
                  }}
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm ${
                    status ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Description */}
        <div className="form-control">
          <label className="label py-1.5">
            <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
              Description
            </span>
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter Description"
            style={inputStyle}
            className="textarea textarea-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--light)] focus:outline-none transition-all"
          />
        </div>

        {/* Action Buttons: Reset & Save */}
        <div className="flex items-center justify-center gap-3 pt-4">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleReset}
            style={{
              borderColor: "var(--secondary)",
              color: "var(--secondary)",
            }}
            className="btn btn-sm sm:btn-md bg-white border rounded-lg px-6 font-semibold hover:bg-indigo-50"
          >
            Reset
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.96 }}
            type="submit"
            disabled={submitting}
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm sm:btn-md border-0 text-white rounded-lg px-7 font-semibold shadow-sm hover:opacity-95"
          >
            {submitting ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              "Save"
            )}
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}