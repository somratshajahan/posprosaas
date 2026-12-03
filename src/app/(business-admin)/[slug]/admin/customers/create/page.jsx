"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FiList, FiUploadCloud, FiX } from "react-icons/fi";
import Image from "next/image";
import { customersApi } from "@/lib/api";

const INITIAL_FORM = {
  name: "",
  phone: "",
  partyType: "",
  email: "",
  address: "",
  due: "0",
  imageName: "",
  imagePreview: "",
  imageData: "",
};

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function AddNewCustomerPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug;

  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const listHref = slug
    ? `/${slug}/admin/customers/all-customers`
    : "/admin/customers/all-customers";

  const handleFieldChange = (field) => (e) => {
    setFormData((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setNotice("Customer images must be smaller than 1 MB.");
      e.target.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({
        ...prev,
        imageName: file.name,
        imagePreview: previewUrl,
        imageData: String(reader.result || ""),
      }));
    };
    reader.onerror = () => {
      URL.revokeObjectURL(previewUrl);
      setNotice("Could not read the selected customer image.");
    };
    reader.readAsDataURL(file);
  };

  const handleClearImage = () => {
    setFormData((prev) => ({
      ...prev,
      imageName: "",
      imagePreview: "",
      imageData: "",
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setNotice("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      setNotice("Please enter both Name and Phone number.");
      return;
    }

    setSubmitting(true);
    setNotice("");
    try {
      await customersApi.create({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        type: formData.partyType || "Retailer",
        email: formData.email.trim(),
        address: formData.address.trim(),
        image: formData.imageData,
      });
      setNotice(`Customer "${formData.name.trim()}" saved successfully.`);
      setSubmitting(false);
      router.push(listHref);
    } catch (error) {
      setNotice(`Could not save customer: ${error.message}`);
      setSubmitting(false);
    }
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
          Add New Customer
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
          <span>Customer List</span>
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
              htmlFor="customer-name"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Name
            </label>
            <input
              id="customer-name"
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
              htmlFor="customer-phone"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Phone
            </label>
            <input
              id="customer-phone"
              type="text"
              value={formData.phone}
              onChange={handleFieldChange("phone")}
              placeholder="Enter phone number"
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
          </div>

          {/* Party Type */}
          <div>
            <label
              htmlFor="customer-party-type"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Party Type
            </label>
            <select
              id="customer-party-type"
              value={formData.partyType}
              onChange={handleFieldChange("partyType")}
              className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs ${
                formData.partyType ? "text-slate-800" : "text-slate-600"
              } ${INPUT_BORDER}`}
            >
              <option value="">Select one</option>
              <option value="Retailer">Retailer</option>
              <option value="Wholesaler">Wholesaler</option>
              <option value="Dealer">Dealer</option>
            </select>
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="customer-email"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Email
            </label>
            <input
              id="customer-email"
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
              htmlFor="customer-address"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Address
            </label>
            <input
              id="customer-address"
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
              htmlFor="customer-due"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Due
            </label>
            <input
              id="customer-due"
              type="number"
              min="0"
              step="any"
              readOnly
              value={formData.due}
              placeholder="Enter Due"
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
          </div>

          {/* Image Picker & Upload Trigger */}
          <div className="md:col-span-2">
            <label
              htmlFor="customer-image"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Image
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center w-full max-w-md rounded-md border border-slate-300 bg-white overflow-hidden h-9">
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
                id="customer-image"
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
                  alt="Preview"
                  className="w-10 h-10 rounded-md object-cover border border-slate-300"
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