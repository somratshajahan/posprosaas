"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiList, FiCheck, FiRotateCcw, FiSave } from "react-icons/fi";
import { toast } from "sonner";
import { settingsApi } from "@/lib/api";
import { useLocalePreferences } from "@/lib/locale-context";

const fieldStyle = {
  backgroundColor: "var(--light)",
  borderColor: "var(--secondary)",
};

const INITIAL_FORM = {
  name: "",
  code: "",
  symbol: "",
  rate: "",
  position: "",
  country: "",
  status: "Active",
};

const COUNTRY_OPTIONS = [
  "Bangladesh",
  "United States of America",
  "United Kingdom",
  "India",
  "Saudi Arabia",
  "United Arab Emirates",
  "Malaysia",
  "Australia",
  "Canada",
  "Germany",
  "Japan",
  "Morocco",
  "Nigeria",
];

export default function AddCurrencyPage() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");
  const { refresh: refreshLocale } = useLocalePreferences();

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setSavedNotice("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsApi.createCurrency({
        ...formData,
        countryName: formData.country,
        rate: Number(formData.rate),
      });
      await refreshLocale();
      setSavedNotice("Currency saved");
      setTimeout(() => {
        setSavedNotice("");
      }, 2600);
    } catch (error) {
      toast.error(error.message || "Could not save currency.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{ borderColor: "var(--light)" }}
      className="bg-white rounded-2xl border shadow-xs p-4 sm:p-6 space-y-5"
    >
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          
          <h1
            style={{ color: "var(--primary)" }}
            className="text-base sm:text-lg font-bold"
          >
            Add Currency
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

        <Link href="/super-admin/settings/currencies">
          <motion.span
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm h-9 border-0 text-white rounded-lg px-3.5 gap-1.5 font-semibold shadow-sm hover:opacity-95 inline-flex items-center"
          >
            <FiList className="text-sm" />
            <span>View List</span>
          </motion.span>
        </Link>
      </div>

      {/* Add Currency Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          {/* Left Column: Name */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-semibold text-slate-800">
                Name
              </span>
            </label>
            <input
              type="text"
              required
              placeholder="Enter Name"
              value={formData.name}
              onChange={handleChange("name")}
              style={fieldStyle}
              className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Right Column: Code */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-semibold text-slate-800">
                Code
              </span>
            </label>
            <input
              type="text"
              required
              placeholder="Enter Code"
              value={formData.code}
              onChange={handleChange("code")}
              style={fieldStyle}
              className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Left Column: Symbol */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-semibold text-slate-800">
                Symbol
              </span>
            </label>
            <input
              type="text"
              required
              placeholder="Enter Symbol"
              value={formData.symbol}
              onChange={handleChange("symbol")}
              style={fieldStyle}
              className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Right Column: Rate */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-semibold text-slate-800">
                Rate
              </span>
            </label>
            <input
              type="number"
              step="any"
              required
              placeholder="Enter Rate"
              value={formData.rate}
              onChange={handleChange("rate")}
              style={fieldStyle}
              className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Left Column: Position */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-semibold text-slate-800">
                Position
              </span>
            </label>
            <select
              required
              value={formData.position}
              onChange={handleChange("position")}
              style={fieldStyle}
              className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="">Select a position</option>
              <option value="left">Left ($100)</option>
              <option value="right">Right (100$)</option>
              <option value="left_with_space">Left with space ($ 100)</option>
              <option value="right_with_space">Right with space (100 $)</option>
            </select>
          </div>

          {/* Right Column: Country */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-semibold text-slate-800">
                Country
              </span>
            </label>
            <select
              required
              value={formData.country}
              onChange={handleChange("country")}
              style={fieldStyle}
              className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="">Select a Country</option>
              {COUNTRY_OPTIONS.map((countryName) => (
                <option key={countryName} value={countryName}>
                  {countryName}
                </option>
              ))}
            </select>
          </div>

          {/* Left Column: Status */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-semibold text-slate-800">
                Status
              </span>
            </label>
            <select
              value={formData.status}
              onChange={handleChange("status")}
              style={fieldStyle}
              className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Centered Reset & Save Buttons */}
        <div className="flex items-center justify-center gap-3 pt-4">
          <button
            type="button"
            onClick={handleReset}
            style={{
              borderColor: "var(--secondary)",
              color: "var(--primary)",
            }}
            className="btn btn-sm h-10 bg-white border rounded-lg px-6 gap-1.5 font-semibold hover:bg-[var(--light)]/60"
          >
            <FiRotateCcw className="text-sm" />
            <span>Reset</span>
          </button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type="submit"
            disabled={saving}
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm h-10 border-0 text-white rounded-lg px-7 gap-1.5 font-semibold shadow-sm hover:opacity-95"
          >
            <FiSave className="text-sm" />
            <span>{saving ? "Saving..." : "Save"}</span>
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}