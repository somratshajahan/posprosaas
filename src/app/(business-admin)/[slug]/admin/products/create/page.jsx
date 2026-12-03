"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FiSave, FiRotateCcw } from "react-icons/fi";
import Image from "next/image";
import { productMetadataApi, productsApi } from "@/lib/api";

const TAX_OPTIONS = [
  { label: "No Tax (0%)", rate: 0 },
  { label: "VAT 5%", rate: 5 },
  { label: "VAT 7.5%", rate: 7.5 },
  { label: "VAT 15%", rate: 15 },
];

const INITIAL_FORM = {
  productName: "",
  productCode: "",
  category: "",
  medicineType: "",
  boxSize: "",
  productUnit: "",
  manufacturer: "",
  strength: "",
  genericName: "",
  shelf: "",
  lowStockAlert: "",
  medicineDetails: "",
  stockMode: "Single",
  batchNo: "",
  taxType: "Exclusive",
  selectedTax: "0",
  quantity: "",
  costExclTax: "",
  costInclTax: "",
  profitPercent: "",
  mrpSalesPrice: "",
  wholesalePrice: "",
  dealerPrice: "",
  manufacturingDate: "",
  expireDate: "",
  imageUrl: "",
};

const INPUT_BORDER_CLASS =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function AddNewProductPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug;
  const baseHref = slug ? `/${slug}/admin` : "/admin";

  const [form, setForm] = useState(INITIAL_FORM);
  const [statusNotice, setStatusNotice] = useState("");
  const [statusType, setStatusType] = useState("");
  const [submitting, setSubmitting] = useState(false);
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
        if (active) setProductMetadata(response.options);
      })
      .catch((error) => {
        if (active) {
          setStatusType("error");
          setStatusNotice(error.message || "Could not load product options.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const recalculatePrices = (nextForm) => {
    const rate = parseFloat(nextForm.selectedTax) || 0;
    const excl = parseFloat(nextForm.costExclTax);
    const profit = parseFloat(nextForm.profitPercent);

    const updated = { ...nextForm };

    if (Number.isFinite(excl) && excl >= 0) {
      const calcIncl =
        nextForm.taxType === "Exclusive"
          ? (excl * (1 + rate / 100)).toFixed(2)
          : excl.toFixed(2);
      updated.costInclTax = String(Number(calcIncl));
    }

    const baseCost =
      parseFloat(updated.costInclTax) || parseFloat(updated.costExclTax);
    if (Number.isFinite(baseCost) && baseCost > 0 && Number.isFinite(profit)) {
      const calcSale = (baseCost * (1 + profit / 100)).toFixed(2);
      updated.mrpSalesPrice = String(Number(calcSale));
    }

    return updated;
  };

  const handleFieldChange = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (
        field === "taxType" ||
        field === "selectedTax" ||
        field === "costExclTax" ||
        field === "profitPercent"
      ) {
        return recalculatePrices(next);
      }
      if (field === "costInclTax") {
        const incVal = parseFloat(value);
        const profit = parseFloat(next.profitPercent);
        if (Number.isFinite(incVal) && incVal > 0 && Number.isFinite(profit)) {
          next.mrpSalesPrice = String(
            Number((incVal * (1 + profit / 100)).toFixed(2))
          );
        }
      }
      return next;
    });
  };

  const handleResetForm = () => {
    setForm(INITIAL_FORM);
    setStatusType("success");
    setStatusNotice("Form fields reset.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.productName.trim()) {
      setStatusType("error");
      setStatusNotice("Please enter a Product Name.");
      return;
    }

    setSubmitting(true);
    setStatusNotice("");
    try {
      await productsApi.create({
        productName: form.productName.trim(),
        sku: form.productCode.trim(),
        category: form.category,
        medicineType: form.medicineType,
        boxSize: form.boxSize,
        unit: form.productUnit || "pcs",
        manufacturer: form.manufacturer,
        strength: form.strength,
        genericName: form.genericName,
        stock: form.quantity,
        minStock: form.lowStockAlert,
        purchasePrice: form.costExclTax || form.costInclTax,
        salePrice: form.mrpSalesPrice,
        description: form.medicineDetails,
        expiryDate: form.expireDate || null,
        imageUrl: form.imageUrl.trim(),
      });
      setStatusType("success");
      setStatusNotice(`Product "${form.productName.trim()}" saved to your store.`);
      setTimeout(() => router.push(`${baseHref}/products`), 600);
    } catch (error) {
      setStatusType("error");
      setStatusNotice(error.message || "Could not save product.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full space-y-3.5 text-xs"
    >
      {statusNotice && (
        <div
          style={{
            backgroundColor: statusType === "error" ? "#fff1f2" : "var(--light)",
            color: statusType === "error" ? "#be123c" : "var(--primary)",
            borderColor: statusType === "error" ? "#e11d48" : "var(--secondary)",
          }}
          className="border px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 shadow-2xs"
        >
          <span>{statusNotice}</span>
          <button
            type="button"
            onClick={() => setStatusNotice("")}
            className="btn btn-ghost btn-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Section 1: Add New Product (Basic Info) */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <h1 className="text-sm sm:text-base font-bold text-slate-800">
            Add New Product
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`${baseHref}/products/bulk-upload`}
              style={{
                backgroundColor: "var(--light)",
                color: "var(--primary)",
                borderColor: "var(--secondary)",
              }}
              className="btn btn-xs sm:btn-sm border rounded-md font-semibold px-3"
            >
              Bulk Upload
            </Link>

            <button
              type="submit"
              disabled={submitting}
              style={{
                backgroundColor: "var(--primary)",
                borderColor: "var(--primary)",
              }}
              className="btn btn-xs sm:btn-sm border text-white rounded-md font-semibold px-3 gap-1.5"
            >
              {submitting ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <>
                  <FiSave className="text-xs" />
                  <span>Save &amp; Publish</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResetForm}
              title="Reset Form"
              aria-label="Reset Form"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-md border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-600 transition cursor-pointer shrink-0"
            >
              <FiRotateCcw className="text-xs sm:text-sm" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Product Name
              </label>
              <input
                type="text"
                value={form.productName}
                onChange={(e) => handleFieldChange("productName", e.target.value)}
                placeholder="Enter Product Name"
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Product Code
              </label>
              <input
                type="text"
                value={form.productCode}
                onChange={(e) => handleFieldChange("productCode", e.target.value)}
                placeholder="0021"
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => handleFieldChange("category", e.target.value)}
                className={`select select-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 font-normal ${INPUT_BORDER_CLASS}`}
              >
                <option value="">Select Category</option>
                {productMetadata.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Medicine Type
              </label>
              <select
                value={form.medicineType}
                onChange={(e) =>
                  handleFieldChange("medicineType", e.target.value)
                }
                className={`select select-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 font-normal ${INPUT_BORDER_CLASS}`}
              >
                <option value="">Select one</option>
                {productMetadata.medicineTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Box Size
              </label>
              <select
                value={form.boxSize}
                onChange={(e) => handleFieldChange("boxSize", e.target.value)}
                className={`select select-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 font-normal ${INPUT_BORDER_CLASS}`}
              >
                <option value="">Select one</option>
                {productMetadata.boxSizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Product Unit
              </label>
              <select
                value={form.productUnit}
                onChange={(e) => handleFieldChange("productUnit", e.target.value)}
                className={`select select-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 font-normal ${INPUT_BORDER_CLASS}`}
              >
                <option value="">Select one</option>
                {productMetadata.units.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Manufacturer
              </label>
              <select
                value={form.manufacturer}
                onChange={(e) =>
                  handleFieldChange("manufacturer", e.target.value)
                }
                className={`select select-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 font-normal ${INPUT_BORDER_CLASS}`}
              >
                <option value="">Select one</option>
                {productMetadata.manufacturers.map((mfg) => (
                  <option key={mfg} value={mfg}>
                    {mfg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Strength
              </label>
              <input
                type="text"
                value={form.strength}
                onChange={(e) => handleFieldChange("strength", e.target.value)}
                placeholder="Enter Strength"
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Generic Name
              </label>
              <input
                type="text"
                value={form.genericName}
                onChange={(e) => handleFieldChange("genericName", e.target.value)}
                placeholder="Enter Generic Name"
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Shelf
              </label>
              <input
                type="text"
                value={form.shelf}
                onChange={(e) => handleFieldChange("shelf", e.target.value)}
                placeholder="Enter Shelf"
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
              />
            </div>

            <div className="md:col-span-1 lg:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                Low Stock Alert
              </label>
              <input
                type="number"
                min={0}
                value={form.lowStockAlert}
                onChange={(e) =>
                  handleFieldChange("lowStockAlert", e.target.value)
                }
                placeholder="EX: 5"
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Medicine Details
            </label>
            <textarea
              rows={2}
              value={form.medicineDetails}
              onChange={(e) =>
                handleFieldChange("medicineDetails", e.target.value)
              }
              placeholder="Enter Medicine Details"
              className={`textarea textarea-bordered w-full min-h-14 rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 resize-y ${INPUT_BORDER_CLASS}`}
            />
          </div>
        </div>
      </div>

      {/* Section 2: Product Price, Stock */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold text-slate-800">
            Product Price, Stock
          </h2>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-700">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="stockMode"
                value="Single"
                checked={form.stockMode === "Single"}
                onChange={(e) => handleFieldChange("stockMode", e.target.value)}
                className="radio radio-xs border-slate-400"
              />
              <span>Single</span>
            </label>

            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="stockMode"
                value="Batch"
                checked={form.stockMode === "Batch"}
                onChange={(e) => handleFieldChange("stockMode", e.target.value)}
                className="radio radio-xs border-slate-400"
              />
              <span>Batch</span>
            </label>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Tax Type
              </label>
              <select
                value={form.taxType}
                onChange={(e) => handleFieldChange("taxType", e.target.value)}
                className={`select select-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 font-normal ${INPUT_BORDER_CLASS}`}
              >
                <option value="Exclusive">Exclusive</option>
                <option value="Inclusive">Inclusive</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Select Tax
              </label>
              <select
                value={form.selectedTax}
                onChange={(e) =>
                  handleFieldChange("selectedTax", e.target.value)
                }
                className={`select select-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 font-normal ${INPUT_BORDER_CLASS}`}
              >
                <option value="0">Select one</option>
                {TAX_OPTIONS.map((tax) => (
                  <option key={tax.label} value={String(tax.rate)}>
                    {tax.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Quantity
              </label>
              <input
                type="number"
                min={0}
                value={form.quantity}
                onChange={(e) => handleFieldChange("quantity", e.target.value)}
                placeholder="EX: 10"
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Cost excl. Tax
              </label>
              <input
                type="number"
                step="any"
                min={0}
                value={form.costExclTax}
                onChange={(e) =>
                  handleFieldChange("costExclTax", e.target.value)
                }
                placeholder="Enter Purchase Price"
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Cost incl. Tax
              </label>
              <input
                type="number"
                step="any"
                min={0}
                value={form.costInclTax}
                onChange={(e) =>
                  handleFieldChange("costInclTax", e.target.value)
                }
                placeholder="Enter Purchase Price"
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Profit (%)
              </label>
              <input
                type="number"
                step="any"
                value={form.profitPercent}
                onChange={(e) =>
                  handleFieldChange("profitPercent", e.target.value)
                }
                placeholder="Enter profit margin"
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                MRP/Sales Price
              </label>
              <input
                type="number"
                step="any"
                min={0}
                value={form.mrpSalesPrice}
                onChange={(e) =>
                  handleFieldChange("mrpSalesPrice", e.target.value)
                }
                placeholder="EX: 10"
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Wholesale Price
              </label>
              <input
                type="number"
                step="any"
                min={0}
                value={form.wholesalePrice}
                onChange={(e) =>
                  handleFieldChange("wholesalePrice", e.target.value)
                }
                placeholder="EX: 10"
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Dealer Price
              </label>
              <input
                type="number"
                step="any"
                min={0}
                value={form.dealerPrice}
                onChange={(e) =>
                  handleFieldChange("dealerPrice", e.target.value)
                }
                placeholder="EX: 10"
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Manufacturing Date
              </label>
              <input
                type="date"
                value={form.manufacturingDate}
                onChange={(e) =>
                  handleFieldChange("manufacturingDate", e.target.value)
                }
                className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 ${INPUT_BORDER_CLASS}`}
              />
            </div>

            {form.stockMode === "Batch" ? (
              <>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Batch No
                  </label>
                  <input
                    type="text"
                    value={form.batchNo}
                    onChange={(e) =>
                      handleFieldChange("batchNo", e.target.value)
                    }
                    placeholder="Enter Batch No"
                    className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Expire Date
                  </label>
                  <input
                    type="date"
                    value={form.expireDate}
                    onChange={(e) =>
                      handleFieldChange("expireDate", e.target.value)
                    }
                    className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 ${INPUT_BORDER_CLASS}`}
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Expire Date
                </label>
                <input
                  type="date"
                  value={form.expireDate}
                  onChange={(e) =>
                    handleFieldChange("expireDate", e.target.value)
                  }
                  className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 ${INPUT_BORDER_CLASS}`}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section 3: Product Image */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs p-4 sm:p-5">
        <label className="block font-semibold text-slate-700 mb-1">
          ImageBB Image URL
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => handleFieldChange("imageUrl", e.target.value)}
              placeholder="https://i.ibb.co/..."
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER_CLASS}`}
            />
            <a
              href="https://imgbb.com/"
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block text-xs text-[var(--primary)] underline"
            >
              Upload an image to ImageBB
            </a>
          </div>
          {/^https?:\/\//i.test(form.imageUrl) && (
            <Image
              src={form.imageUrl}
              alt="Product preview"
              width={80}
              height={80}
              unoptimized
              className="h-20 w-20 rounded-lg border border-slate-200 bg-slate-100 object-cover"
            />
          )}
        </div>
      </div>
    </motion.form>
  );
}