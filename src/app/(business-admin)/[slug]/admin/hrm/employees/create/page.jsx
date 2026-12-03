"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FiList, FiUploadCloud } from "react-icons/fi";

const DESIGNATION_OPTIONS = [
  "Store Manager",
  "Senior Pharmacist",
  "Accountant",
  "Sales Executive",
];

const DEPARTMENT_OPTIONS = [
  "Sales & Marketing",
  "Inventory & Pharmacy",
  "Accounts & Finance",
  "Operations",
];

const SHIFT_OPTIONS = [
  "Morning Shift",
  "Day Shift",
  "Evening Shift",
  "Night Shift",
];

const GENDER_OPTIONS = ["Male", "Female", "Other"];

const STATUS_OPTIONS = ["Active", "Inactive"];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

const INITIAL_FORM = {
  name: "",
  designation: "",
  department: "",
  shift: "",
  gender: "",
  birthDate: "2026-12-01",
  email: "",
  country: "",
  phone: "",
  salary: "",
  joinDate: "2026-12-01",
  status: "",
  imageName: "",
  imagePreview: "",
};

export default function AddNewEmployeePage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug;
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [notice, setNotice] = useState("");

  const listHref = slug ? `/${slug}/admin/hrm/employees` : "/admin/hrm/employees";

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (notice) setNotice("");
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setFormData((prev) => ({
      ...prev,
      imageName: file.name,
      imagePreview: previewUrl,
    }));
    setNotice("");
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setNotice("Form fields reset.");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setNotice("Please enter employee name.");
      return;
    }
    setNotice(`Employee "${formData.name.trim()}" saved successfully.`);
    router.push(listHref);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-white border-b border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <h1 className="text-sm sm:text-base font-bold text-slate-900">
          Add New Employee
        </h1>

        <Link
          href={listHref}
          style={{
            backgroundColor: "var(--primary)",
            borderColor: "var(--primary)",
          }}
          className="btn btn-sm h-9 px-3.5 border text-white rounded-md gap-1.5 w-full sm:w-auto font-semibold"
        >
          <FiList className="text-sm stroke-[2.2]" />
          <span>Employee List</span>
        </Link>
      </div>

      {notice && (
        <div
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
            borderColor: "var(--secondary)",
          }}
          className="mx-4 sm:mx-5 mt-4 px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="btn btn-ghost btn-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 text-slate-700">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          {/* Name */}
          <div>
            <label
              htmlFor="emp-name"
              className="block text-xs font-medium text-slate-800 mb-1.5"
            >
              Name
            </label>
            <input
              id="emp-name"
              type="text"
              value={formData.name}
              onChange={handleChange("name")}
              placeholder="Enter Employee Name"
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
          </div>

          {/* Designation */}
          <div>
            <label
              htmlFor="emp-designation"
              className="block text-xs font-medium text-slate-800 mb-1.5"
            >
              Designation
            </label>
            <select
              id="emp-designation"
              value={formData.designation}
              onChange={handleChange("designation")}
              className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
            >
              <option value="">Select one</option>
              {DESIGNATION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Department */}
          <div>
            <label
              htmlFor="emp-department"
              className="block text-xs font-medium text-slate-800 mb-1.5"
            >
              Department
            </label>
            <select
              id="emp-department"
              value={formData.department}
              onChange={handleChange("department")}
              className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
            >
              <option value="">Select one</option>
              {DEPARTMENT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Shift */}
          <div>
            <label
              htmlFor="emp-shift"
              className="block text-xs font-medium text-slate-800 mb-1.5"
            >
              Shift
            </label>
            <select
              id="emp-shift"
              value={formData.shift}
              onChange={handleChange("shift")}
              className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
            >
              <option value="">Select one</option>
              {SHIFT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Gender */}
          <div>
            <label
              htmlFor="emp-gender"
              className="block text-xs font-medium text-slate-800 mb-1.5"
            >
              Gender
            </label>
            <select
              id="emp-gender"
              value={formData.gender}
              onChange={handleChange("gender")}
              className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
            >
              <option value="">Select one</option>
              {GENDER_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Birth Date */}
          <div>
            <label
              htmlFor="emp-birth-date"
              className="block text-xs font-medium text-slate-800 mb-1.5"
            >
              Birth Date
            </label>
            <input
              id="emp-birth-date"
              type="date"
              value={formData.birthDate}
              onChange={handleChange("birthDate")}
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
            />
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="emp-email"
              className="block text-xs font-medium text-slate-800 mb-1.5"
            >
              Email
            </label>
            <input
              id="emp-email"
              type="email"
              value={formData.email}
              onChange={handleChange("email")}
              placeholder="Enter email address"
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
          </div>

          {/* Country */}
          <div>
            <label
              htmlFor="emp-country"
              className="block text-xs font-medium text-slate-800 mb-1.5"
            >
              Country
            </label>
            <input
              id="emp-country"
              type="text"
              value={formData.country}
              onChange={handleChange("country")}
              placeholder="Enter Country"
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
          </div>

          {/* Phone */}
          <div>
            <label
              htmlFor="emp-phone"
              className="block text-xs font-medium text-slate-800 mb-1.5"
            >
              Phone
            </label>
            <input
              id="emp-phone"
              type="text"
              value={formData.phone}
              onChange={handleChange("phone")}
              placeholder="Enter phone number"
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
          </div>

          {/* Salary */}
          <div>
            <label
              htmlFor="emp-salary"
              className="block text-xs font-medium text-slate-800 mb-1.5"
            >
              Salary
            </label>
            <input
              id="emp-salary"
              type="number"
              min="0"
              step="any"
              value={formData.salary}
              onChange={handleChange("salary")}
              placeholder="Enter Salary Amount"
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 tabular-nums ${INPUT_BORDER}`}
            />
          </div>

          {/* Join Date */}
          <div>
            <label
              htmlFor="emp-join-date"
              className="block text-xs font-medium text-slate-800 mb-1.5"
            >
              Join Date
            </label>
            <input
              id="emp-join-date"
              type="date"
              value={formData.joinDate}
              onChange={handleChange("joinDate")}
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
            />
          </div>

          {/* Status */}
          <div>
            <label
              htmlFor="emp-status"
              className="block text-xs font-medium text-slate-800 mb-1.5"
            >
              Status
            </label>
            <select
              id="emp-status"
              value={formData.status}
              onChange={handleChange("status")}
              className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
            >
              <option value="">Select one</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Image Uploader Row */}
        <div className="pt-0.5">
          <span className="block text-xs font-medium text-slate-800 mb-1.5">
            Image
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-stretch rounded-md border border-slate-300 bg-white overflow-hidden cursor-pointer w-full sm:w-80 focus-within:border-[var(--primary)]">
              <span className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border-r border-slate-300 text-slate-800 font-medium text-xs shrink-0 transition">
                Choose file
              </span>
              <span className="px-3 py-2 text-slate-500 text-xs truncate flex-1">
                {formData.imageName || "No file chosen"}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <button
              type="button"
              aria-label="Upload employee image"
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 rounded-md text-slate-800 hover:bg-slate-100 transition cursor-pointer shrink-0"
            >
              <FiUploadCloud className="text-xl" />
            </button>

            {formData.imagePreview && (
              <Image
                src={formData.imagePreview}
                alt="Selected employee"
                width={38}
                height={38}
                unoptimized
                className="w-9 h-9 rounded-full object-cover border border-slate-300 shrink-0"
              />
            )}
          </div>
        </div>

        {/* Bottom Reset & Save Buttons */}
        <div className="pt-3 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="btn btn-sm h-9 px-5 rounded-md border border-rose-400 bg-white hover:bg-rose-50 text-rose-600 font-medium"
          >
            Reset
          </button>

          <button
            type="submit"
            style={{
              backgroundColor: "var(--primary)",
              borderColor: "var(--primary)",
            }}
            className="btn btn-sm h-9 px-6 rounded-md border text-white font-semibold"
          >
            Save
          </button>
        </div>
      </form>
    </motion.div>
  );
}