"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { FiList, FiCheck, FiX } from "react-icons/fi";
import { subscriptionsApi } from "@/lib/api";

const fieldStyle = {
  backgroundColor: "rgba(219, 234, 254, 0.25)",
  borderColor: "var(--light)",
};

const initialFormState = {
  packageName: "",
  durationInDays: "",
  offerPrice: "",
  subscriptionPrice: "",
  status: true,
  priceEnabled: true,
  featureInput: "",
  features: [],
};

export default function AddNewPackagePage() {
  const router = useRouter();
  const [formData, setFormData] = useState(initialFormState);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddFeature = () => {
    const trimmed = formData.featureInput.trim();
    if (!trimmed) return;

    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, trimmed],
      featureInput: "",
    }));
  };

  const handleFeatureKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddFeature();
    }
  };

  const handleRemoveFeature = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleReset = () => {
    setFormData(initialFormState);
    setFeedback({ type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.packageName.trim()) {
      setFeedback({
        type: "error",
        message: "Package Name is required.",
      });
      return;
    }
    if (!Number.isInteger(Number(formData.durationInDays)) || Number(formData.durationInDays) < 1) {
      setFeedback({ type: "error", message: "Duration must be at least one day." });
      return;
    }
    if (formData.subscriptionPrice === "" || Number(formData.subscriptionPrice) < 0) {
      setFeedback({ type: "error", message: "Enter a valid subscription price." });
      return;
    }

    const pendingFeatures = formData.featureInput.trim()
      ? [...formData.features, formData.featureInput.trim()]
      : formData.features;

    const payload = {
      packageName: formData.packageName.trim(),
      durationInDays: Number(formData.durationInDays),
      offerPrice: formData.offerPrice === "" ? null : Number(formData.offerPrice),
      subscriptionPrice: Number(formData.subscriptionPrice),
      priceEnabled: formData.priceEnabled,
      status: formData.status,
      features: pendingFeatures,
    };

    setSubmitting(true);
    setFeedback({ type: "", message: "" });

    try {
      await subscriptionsApi.createPlan(payload);

      setFeedback({
        type: "success",
        message: "Package saved successfully.",
      });

      setTimeout(() => {
        router.push("/super-admin/subscription/manage-plans");
        router.refresh();
      }, 600);
    } catch (error) {
      setFeedback({ type: "error", message: error.message || "Failed to save package." });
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
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
          Add New Package
        </h1>

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}>
          <Link
            href="/super-admin/subscription/manage-plans"
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm border-0 text-white rounded-lg px-4 font-semibold gap-1.5 shadow-sm hover:opacity-95"
          >
            <FiList className="text-base" />
            <span>Package List</span>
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

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="pt-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          {/* Package Name */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Package Name
              </span>
            </label>
            <input
              type="text"
              name="packageName"
              required
              value={formData.packageName}
              onChange={handleChange}
              placeholder="Enter Package Name"
              style={fieldStyle}
              className="input input-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
            />
          </div>

          {/* Duration in Days */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Duration in Days
              </span>
            </label>
            <input
              type="number"
              min="1"
              name="durationInDays"
              required
              value={formData.durationInDays}
              onChange={handleChange}
              placeholder="Enter number"
              style={fieldStyle}
              className="input input-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
            />
          </div>

          {/* Offer Price */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Offer Price
              </span>
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              name="offerPrice"
              value={formData.offerPrice}
              onChange={handleChange}
              placeholder="Enter Plan Price"
              style={fieldStyle}
              className="input input-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
            />
          </div>

          {/* Subscription Price */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Subscription Price
              </span>
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              name="subscriptionPrice"
              value={formData.subscriptionPrice}
              onChange={handleChange}
              placeholder="Enter Subscription Price"
              style={fieldStyle}
              className="input input-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
            />
          </div>

          {/* Status Toggle Box */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Status
              </span>
            </label>

            <div
              style={{
                backgroundColor: formData.status
                  ? "rgba(219, 234, 254, 0.3)"
                  : "#F8FAFC",
                borderColor: formData.status ? "var(--primary)" : "var(--light)",
              }}
              className="h-11 px-4 rounded-lg border flex items-center justify-between transition-colors"
            >
              <span
                style={{
                  color: formData.status ? "var(--primary)" : "#64748B",
                }}
                className="text-xs sm:text-sm font-semibold"
              >
                {formData.status ? "Active" : "Inactive"}
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={formData.status}
                aria-label="Toggle package status"
                onClick={() =>
                  setFormData((prev) => ({ ...prev, status: !prev.status }))
                }
                style={{
                  backgroundColor: formData.status
                    ? "var(--primary)"
                    : "#CBD5E1",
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
                    formData.status ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                  Plan Price
                </span>
              </label>
              <div
                style={{
                  backgroundColor: formData.priceEnabled ? "rgba(219, 234, 254, 0.3)" : "#F8FAFC",
                  borderColor: formData.priceEnabled ? "var(--primary)" : "var(--light)",
                }}
                className="h-11 px-4 rounded-lg border flex items-center justify-between"
              >
                <span className="text-xs sm:text-sm font-semibold text-slate-700">
                  {formData.priceEnabled ? "Paid plan" : "Free activation"}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={formData.priceEnabled}
                  aria-label="Toggle plan price"
                  onClick={() => setFormData((prev) => ({ ...prev, priceEnabled: !prev.priceEnabled }))}
                  style={{ backgroundColor: formData.priceEnabled ? "var(--primary)" : "#CBD5E1" }}
                  className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5"
                >
                  <motion.span
                    layout
                    className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm ${
                      formData.priceEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Add New Features Input + Save Button */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Add New Features
              </span>
            </label>

            <div className="flex items-stretch h-11 rounded-lg overflow-hidden">
              <input
                type="text"
                name="featureInput"
                value={formData.featureInput}
                onChange={handleChange}
                onKeyDown={handleFeatureKeyDown}
                placeholder="Enter features"
                style={fieldStyle}
                className="input input-bordered flex-1 h-full rounded-r-none rounded-l-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:outline-none transition-all"
              />

              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={handleAddFeature}
                style={{
                  background:
                    "linear-gradient(90deg, var(--primary), var(--secondary))",
                }}
                className="btn h-full min-h-0 border-0 text-white rounded-l-none rounded-r-lg px-4 text-xs sm:text-sm font-semibold shrink-0 hover:opacity-95"
              >
                Save
              </motion.button>
            </div>

            {/* Added Features Chips */}
            <AnimatePresence>
              {formData.features.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="flex flex-wrap gap-1.5 pt-2.5"
                >
                  {formData.features.map((feat, idx) => (
                    <span
                      key={`${feat}-${idx}`}
                      style={{
                        backgroundColor: "var(--light)",
                        color: "var(--primary)",
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                    >
                      <FiCheck className="text-xs shrink-0" />
                      <span>{feat}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        aria-label={`Remove ${feat}`}
                        className="hover:text-error transition-colors"
                      >
                        <FiX className="text-xs" />
                      </button>
                    </span>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer Buttons: Reset & Save */}
        <div className="flex items-center justify-center gap-3 pt-4">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleReset}
            style={{
              borderColor: "var(--secondary)",
              color: "var(--secondary)",
            }}
            className="btn btn-sm bg-white border rounded-lg px-6 font-semibold hover:bg-indigo-50"
          >
            Reset
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type="submit"
            disabled={submitting}
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm border-0 text-white rounded-lg px-6 font-semibold shadow-sm hover:opacity-95"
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