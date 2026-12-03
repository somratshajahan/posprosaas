"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FiList, FiUploadCloud, FiX } from "react-icons/fi";

const INITIAL_SUPPLIER_FORM = {
  name: "",
  phone: "",
  email: "",
  address: "",
  due: "",
  imageName: "",
  imagePreview: "",
};

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function AddNewSupplierPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug;

  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState(INITIAL_SUPPLIER_FORM);
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const listHref = slug ? `/${slug}/admin/suppliers/all` : "/admin/suppliers";

  const handleFieldChange = (field) => (e) => {
    setFormData((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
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
  };

  const handleClearImage = () => {
    setFormData((prev) => ({
      ...prev,
      imageName: "",
      imagePreview: "",
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_SUPPLIER_FORM);
    setNotice("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      setNotice("Please enter both Name and Phone number.");
      return;
    }

    setSubmitting(true);
    setNotice(`Supplier "${formData.name.trim()}" saved successfully.`);

    setTimeout(() => {
      setSubmitting(false);
      router.push(listHref);
    }, 350);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Add New Supplier
        </h1>

        <Link
          href={listHref}
          style={{
            backgroundColor: "var(--primary)",
            borderColor: "var(--primary)",
          }}
          className="btn btn-sm border text-white rounded-md gap-1.5 w-full sm:w-auto font-semibold"
        >
          <FiList className="text-sm" />
          <span>Supplier List</span>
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

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
          {/* Name */}
          <div>
            <label
              htmlFor="supplier-name"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Name
            </label>
            <input
              id="supplier-name"
              type="text"
              value={formData.name}
              onChange={handleFieldChange("name")}
              placeholder="Enter Name"
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
          </div>

          {/* Phone */}
          <div>
            <label
              htmlFor="supplier-phone"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Phone
            </label>
            <input
              id="supplier-phone"
              type="text"
              value={formData.phone}
              onChange={handleFieldChange("phone")}
              placeholder="Enter phone number"
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="supplier-email"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Email
            </label>
            <input
              id="supplier-email"
              type="email"
              value={formData.email}
              onChange={handleFieldChange("email")}
              placeholder="Enter Email"
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
          </div>

          {/* Address */}
          <div>
            <label
              htmlFor="supplier-address"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Address
            </label>
            <input
              id="supplier-address"
              type="text"
              value={formData.address}
              onChange={handleFieldChange("address")}
              placeholder="Enter Address"
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
          </div>

          {/* Due */}
          <div>
            <label
              htmlFor="supplier-due"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Due
            </label>
            <input
              id="supplier-due"
              type="number"
              min="0"
              step="any"
              value={formData.due}
              onChange={handleFieldChange("due")}
              placeholder="Enter Due"
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
          </div>

          {/* Image Picker & Upload Trigger */}
          <div>
            <label
              htmlFor="supplier-image"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Image
            </label>

            <div className="flex items-center gap-3">
              <div className="flex items-center flex-1 min-w-0 rounded-md border border-slate-300 bg-white overflow-hidden h-9">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-full px-3 bg-slate-100 hover:bg-slate-200/80 border-r border-slate-300 text-xs text-slate-800 font-medium shrink-0 transition cursor-pointer"
                >
                  Choose file
                </button>
                <span className="px-3 text-xs text-slate-500 truncate flex-1">
                  {formData.imageName || "No file chosen"}
                </span>
                {formData.imageName && (
                  <button
                    type="button"
                    aria-label="Remove image"
                    onClick={handleClearImage}
                    className="px-2 text-slate-500 hover:text-rose-600 transition cursor-pointer"
                  >
                    <FiX className="text-sm" />
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                id="supplier-image"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                type="button"
                title="Upload image"
                aria-label="Upload image"
                onClick={() => fileInputRef.current?.click()}
                style={{ color: "var(--primary)" }}
                className="p-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer shrink-0"
              >
                <FiUploadCloud className="text-xl" />
              </button>

              {formData.imagePreview && (
                <Image
                  src={formData.imagePreview}
                  alt="Supplier preview"
                  width={36}
                  height={36}
                  unoptimized
                  className="w-9 h-9 rounded-md object-cover border border-slate-300 shrink-0"
                />
              )}
            </div>
          </div>
        </div>

        {/* Bottom Action Buttons */}
        <div className="pt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="btn btn-sm h-9 px-5 rounded-md border border-rose-400 bg-white hover:bg-rose-50 text-rose-600 font-medium"
          >
            Reset
          </button>

          <button
            type="submit"
            disabled={submitting}
            style={{
              backgroundColor: "var(--primary)",
              borderColor: "var(--primary)",
            }}
            className="btn btn-sm h-9 px-6 rounded-md border text-white font-semibold"
          >
            {submitting ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}