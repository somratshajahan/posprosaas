"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FiSettings } from "react-icons/fi";
import { productMetadataApi, productsApi } from "@/lib/api";
import Image from "next/image";

const fieldStyle = {
  backgroundColor: "rgba(219, 234, 254, 0.25)",
  borderColor: "var(--light)",
};

const selectClassName =
  "select select-bordered w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 bg-white focus:bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--light)] focus:outline-none transition-all";

const optionClassName = "bg-white text-slate-800 py-1.5";

export default function AddNewProductPage() {
  const router = useRouter();
  const bulkInputRef = useRef(null);

  const [formData, setFormData] = useState({
    productName: "",
    category: "",
    medicineType: "",
    boxSize: "",
    productUnit: "",
    manufacturer: "",
    genericName: "",
    imageUrl: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [productMetadata, setProductMetadata] = useState({
    categories: [],
    medicineTypes: [],
    boxSizes: [],
    units: [],
    manufacturers: [],
  });

  useEffect(() => {
    let active = true;
    productMetadataApi
      .options()
      .then((response) => {
        if (active) {
          setProductMetadata({
            categories: response?.options?.categories || [],
            medicineTypes: response?.options?.medicineTypes || [],
            boxSizes: response?.options?.boxSizes || [],
            units: response?.options?.units || [],
            manufacturers: response?.options?.manufacturers || [],
          });
        }
      })
      .catch((error) => {
        if (active) {
          setFeedback({
            type: "error",
            message: error.message || "Could not load product options.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBulkFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFeedback({
      type: "success",
      message: `Selected bulk file: ${file.name}`,
    });
    e.target.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.productName.trim()) {
      setFeedback({
        type: "error",
        message: "Product Name is required.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: "", message: "" });

    try {
      await productsApi.create({
        productName: formData.productName.trim(),
        category: formData.category,
        medicineType: formData.medicineType,
        boxSize: formData.boxSize,
        unit: formData.productUnit || "pcs",
        manufacturer: formData.manufacturer,
        genericName: formData.genericName.trim(),
        imageUrl: formData.imageUrl.trim(),
      });

      setFeedback({
        type: "success",
        message: "Product saved and published successfully.",
      });

      setTimeout(() => {
        router.push("/super-admin/products/all-products");
        router.refresh();
      }, 600);
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message || "Failed to save product.",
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
      className="bg-white rounded-2xl border shadow-xs p-4 sm:p-6 overflow-visible"
    >
      {/* Hidden Bulk Upload Input */}
      <input
        ref={bulkInputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleBulkFileChange}
        className="hidden"
      />

      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
          Add New Product
        </h1>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type="submit"
            form="add-new-product-form"
            disabled={submitting}
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm border-0 text-white rounded-lg px-4 font-semibold shadow-sm hover:opacity-95"
          >
            {submitting ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              "Save & Publish"
            )}
          </motion.button>

          <motion.button
            whileTap={{ rotate: 45 }}
            type="button"
            onClick={() => router.push("/super-admin/settings")}
            title="Product Field Settings"
            className="btn btn-sm btn-square btn-ghost text-slate-500 hover:text-primary hover:bg-light/60 rounded-lg"
          >
            <FiSettings className="text-lg" />
          </motion.button>
        </div>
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

      {/* 3-Column Form Grid */}
      <form
        id="add-new-product-form"
        onSubmit={handleSubmit}
        className="pt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4 overflow-visible"
      >
        {/* Product Name */}
        <div className="form-control">
          <label className="label py-1">
            <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
              Product Name
            </span>
          </label>
          <input
            type="text"
            name="productName"
            required
            value={formData.productName}
            onChange={handleChange}
            placeholder="Enter Product Name"
            style={fieldStyle}
            className="input input-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
          />
        </div>

        {/* Category */}
        <div className="form-control">
          <label className="label py-1">
            <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
              Category
            </span>
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            style={fieldStyle}
            className={selectClassName}
          >
            <option value="" className={optionClassName}>
              Select Category
            </option>
            {productMetadata.categories.map((category) => (
              <option key={category} value={category} className={optionClassName}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Medicine Type */}
        <div className="form-control relative z-20">
          <label className="label py-1">
            <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
              Medicine Type
            </span>
          </label>
          <select
            name="medicineType"
            value={formData.medicineType}
            onChange={handleChange}
            style={fieldStyle}
            className={selectClassName}
          >
            <option value="" className={optionClassName}>
              Select one
            </option>
            {productMetadata.medicineTypes.map((type) => (
              <option key={type} value={type} className={optionClassName}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Box Size */}
        <div className="form-control">
          <label className="label py-1">
            <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
              Box Size
            </span>
          </label>
          <select
            name="boxSize"
            value={formData.boxSize}
            onChange={handleChange}
            style={fieldStyle}
            className={selectClassName}
          >
            <option value="" className={optionClassName}>
              Select one
            </option>
            {productMetadata.boxSizes.map((size) => (
              <option key={size} value={size} className={optionClassName}>
                {size}
              </option>
            ))}
          </select>
        </div>

        {/* Product Unit */}
        <div className="form-control">
          <label className="label py-1">
            <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
              Product Unit
            </span>
          </label>
          <select
            name="productUnit"
            value={formData.productUnit}
            onChange={handleChange}
            style={fieldStyle}
            className={selectClassName}
          >
            <option value="" className={optionClassName}>
              Select one
            </option>
            {productMetadata.units.map((unit) => (
              <option key={unit} value={unit} className={optionClassName}>
                {unit}
              </option>
            ))}
          </select>
        </div>

        {/* Manufacturer */}
        <div className="form-control">
          <label className="label py-1">
            <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
              Manufacturer
            </span>
          </label>
          <select
            name="manufacturer"
            value={formData.manufacturer}
            onChange={handleChange}
            style={fieldStyle}
            className={selectClassName}
          >
            <option value="" className={optionClassName}>
              Select one
            </option>
            {productMetadata.manufacturers.map((manufacturer) => (
              <option
                key={manufacturer}
                value={manufacturer}
                className={optionClassName}
              >
                {manufacturer}
              </option>
            ))}
          </select>
        </div>

        {/* Generic Name */}
        <div className="form-control">
          <label className="label py-1">
            <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
              Generic Name
            </span>
          </label>
          <input
            type="text"
            name="genericName"
            value={formData.genericName}
            onChange={handleChange}
            placeholder="Enter Generic Name"
            style={fieldStyle}
            className="input input-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--light)] focus:outline-none transition-all"
          />
        </div>

        {/* ImageBB image URL */}
        <div className="form-control md:col-span-2 lg:col-span-3">
          <label className="label py-1">
            <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
              Image Link
            </span>
          </label>
          <input
            type="url"
            name="imageUrl"
            value={formData.imageUrl}
            onChange={handleChange}
            placeholder="Paste the direct ImageBB image URL (https://i.ibb.co/...)"
            style={fieldStyle}
            className="input input-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--light)] focus:outline-none transition-all"
          />
          <a
            href="https://imgbb.com/upload"
            target="_blank"
            rel="noreferrer"
            className="mt-1 text-xs text-primary underline"
          >
            Upload to ImageBB
          </a>
          {/^https?:\/\/\S+$/i.test(formData.imageUrl.trim()) && (
            <div className="mt-3 flex items-center gap-3">
              <Image
                src={formData.imageUrl.trim()}
                alt="Product image preview"
                width={64}
                height={64}
                unoptimized
                className="h-16 w-16 rounded-lg border border-slate-200 object-cover"
              />
              <span className="text-xs text-slate-500">
                Image preview. Use a direct image URL, not an ImageBB album page.
              </span>
            </div>
          )}
        </div>
      </form>
    </motion.div>
  );
}