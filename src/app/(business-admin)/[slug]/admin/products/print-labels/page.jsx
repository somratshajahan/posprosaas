"use client";

import { formatMoney, formatNumber } from "@/lib/locale-context";

import React, { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiTrash2, FiPrinter, FiX, FiTag } from "react-icons/fi";

const AVAILABLE_PRODUCTS = [
  {
    id: 1,
    name: "Velkin",
    code: "0015",
    stock: 1018,
    price: 427.14,
  },
  {
    id: 2,
    name: "Vitalzin",
    code: "0014",
    stock: 898,
    price: 529.5,
  },
  {
    id: 3,
    name: "Bizoran",
    code: "0013",
    stock: 799,
    price: 684000,
  },
  {
    id: 4,
    name: "Elvive",
    code: "0012",
    stock: 699,
    price: 345,
  },
  {
    id: 5,
    name: "Coralcal DX",
    code: "0011",
    stock: 592,
    price: 625.4,
  },
  {
    id: 6,
    name: "Precare",
    code: "0005",
    stock: 380,
    price: 270,
  },
  {
    id: 7,
    name: "Paracetamol",
    code: "0006",
    stock: 440,
    price: 1638.75,
  },
  {
    id: 8,
    name: "Norix",
    code: "0001",
    stock: 131,
    price: 950,
  },
];

const BARCODE_TYPES = ["C128", "CODE39", "EAN13", "UPC-A"];

const PAPER_SETTINGS = [
  '20 Labels, Sheet: 8.27" X 11.69", Label: 2" X 1.25"',
  '24 Labels, Sheet: 8.27" X 11.69", Label: 3.3" X 1"',
  '30 Labels, Sheet: 8.5" X 11", Label: 2.625" X 1"',
  'Thermal Roll: 38mm X 25mm (Single Column)',
];

const formatCurrency = (num) => {
  const safe = Number.isFinite(num) ? num : 0;
  return formatMoney(safe, {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

const formatQty = (num) => {
  const safe = Number.isFinite(num) ? num : 0;
  return formatNumber(safe);
};

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function GenerateBarcodePage() {
  const params = useParams();
  const slug = params?.slug;

  const [productQuery, setProductQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);

  const [labelConfig, setLabelConfig] = useState({
    showName: true,
    nameSize: "18",
    showPrice: true,
    priceSize: "14",
    showCode: true,
    codeSize: "14",
    showPackingDate: true,
    packingDateSize: "12",
    barcodeType: "C128",
    paperSetting: PAPER_SETTINGS[0],
  });

  const [previewOpen, setPreviewOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const searchMatches = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return AVAILABLE_PRODUCTS;
    return AVAILABLE_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)
    );
  }, [productQuery]);

  const handleAddProduct = (product) => {
    setSelectedRows((prev) => {
      const existing = prev.find((r) => r.id === product.id);
      if (existing) {
        return prev.map((r) =>
          r.id === product.id ? { ...r, labelQty: r.labelQty + 1 } : r
        );
      }
      return [
        ...prev,
        {
          ...product,
          labelQty: 1,
          packingDate: "2026-12-01",
        },
      ];
    });
    setProductQuery("");
    setDropdownOpen(false);
    setNotice(`Added "${product.name}" to barcode label list.`);
  };

  const handleRowChange = (id, field, value) => {
    setSelectedRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        if (field === "labelQty") {
          const parsed = Math.max(1, Number.parseInt(value, 10) || 1);
          return { ...row, labelQty: parsed };
        }
        return { ...row, [field]: value };
      })
    );
  };

  const handleRemoveRow = (id) => {
    setSelectedRows((prev) => prev.filter((row) => row.id !== id));
  };

  const handleOpenPreview = () => {
    if (selectedRows.length === 0) {
      setNotice("Please search and select at least one product first.");
      return;
    }
    setNotice("");
    setPreviewOpen(true);
  };

  const expandedLabels = useMemo(() => {
    const list = [];
    for (const row of selectedRows) {
      const count = Math.min(row.labelQty || 1, 60);
      for (let i = 0; i < count; i += 1) {
        list.push({
          key: `${row.id}-${i}`,
          name: row.name,
          code: row.code || "0000",
          price: row.price,
          packingDate: row.packingDate,
        });
      }
    }
    return list;
  }, [selectedRows]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between gap-2">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Generate Barcode
        </h1>
        {slug && (
          <span
            style={{
              backgroundColor: "var(--light)",
              color: "var(--primary)",
            }}
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
          >
            {selectedRows.length} Selected
          </span>
        )}
      </div>

      {notice && (
        <div
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
            borderColor: "var(--secondary)",
          }}
          className="mx-4 sm:mx-5 mt-3 px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2"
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

      <div className="p-4 sm:p-5 space-y-5">
        {/* Select Product Search Box */}
        <div className="relative">
          <label className="block font-semibold text-slate-700 mb-1.5">
            Select Product
          </label>
          <div className="relative flex items-center">
            <input
              type="text"
              value={productQuery}
              onFocus={() => setDropdownOpen(true)}
              onBlur={() => setTimeout(() => setDropdownOpen(false), 160)}
              onChange={(e) => {
                setProductQuery(e.target.value);
                setDropdownOpen(true);
              }}
              placeholder="Search..."
              aria-label="Search product by name or code"
              className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 pr-9 ${INPUT_BORDER}`}
            />
            <FiSearch className="text-slate-400 text-sm absolute right-3 pointer-events-none" />
          </div>

          {dropdownOpen && (
            <div className="absolute left-0 right-0 mt-1 rounded-xl bg-white border border-slate-200 shadow-lg max-h-56 overflow-y-auto z-30 divide-y divide-slate-100">
              {searchMatches.length === 0 ? (
                <div className="px-3.5 py-3 text-xs text-slate-400">
                  No matching products found.
                </div>
              ) : (
                searchMatches.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onMouseDown={() => handleAddProduct(prod)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition cursor-pointer"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">{prod.name}</p>
                      <p className="text-[11px] text-slate-500">
                        Code: {prod.code} • Stock: {formatQty(prod.stock)}
                      </p>
                    </div>
                    <span
                      style={{ color: "var(--primary)" }}
                      className="font-bold tabular-nums shrink-0"
                    >
                      {formatCurrency(prod.price)}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Selected Products Table (Desktop/Tablet) */}
        <div className="hidden md:block overflow-x-auto border border-slate-200 rounded-md">
          <table className="table table-sm w-full text-center">
            <thead>
              <tr className="bg-white text-slate-800 border-b border-slate-200 text-xs font-semibold">
                <th className="py-2.5 border-r border-slate-200">Items</th>
                <th className="py-2.5 border-r border-slate-200 w-36">Code</th>
                <th className="py-2.5 border-r border-slate-200 w-52">
                  Available Stock
                </th>
                <th className="py-2.5 border-r border-slate-200">
                  Quantity / Number Of Labels
                </th>
                <th className="py-2.5 border-r border-slate-200 w-52">
                  Packing Date
                </th>
                <th className="py-2.5 w-28">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
              {selectedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-5 text-center text-xs text-slate-400"
                  >
                    No products added yet. Search and select a product above.
                  </td>
                </tr>
              ) : (
                selectedRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 border-r border-slate-200 font-semibold text-slate-800">
                      {row.name}
                    </td>
                    <td className="py-2.5 border-r border-slate-200 tabular-nums">
                      {row.code}
                    </td>
                    <td className="py-2.5 border-r border-slate-200 font-semibold text-emerald-600 tabular-nums">
                      {formatQty(row.stock)}
                    </td>
                    <td className="py-2.5 border-r border-slate-200">
                      <input
                        type="number"
                        min={1}
                        value={row.labelQty}
                        onChange={(e) =>
                          handleRowChange(row.id, "labelQty", e.target.value)
                        }
                        aria-label={`Number of labels for ${row.name}`}
                        className={`input input-bordered input-xs h-8 w-28 text-center rounded bg-white tabular-nums ${INPUT_BORDER}`}
                      />
                    </td>
                    <td className="py-2.5 border-r border-slate-200">
                      <input
                        type="date"
                        value={row.packingDate}
                        onChange={(e) =>
                          handleRowChange(row.id, "packingDate", e.target.value)
                        }
                        aria-label={`Packing date for ${row.name}`}
                        className={`input input-bordered input-xs h-8 w-40 rounded bg-white ${INPUT_BORDER}`}
                      />
                    </td>
                    <td className="py-2.5">
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(row.id)}
                        aria-label={`Remove ${row.name}`}
                        className="btn btn-ghost btn-xs text-rose-600 rounded"
                      >
                        <FiTrash2 className="text-sm" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Selected Products Cards (Mobile) */}
        <div className="md:hidden space-y-2.5">
          {selectedRows.length === 0 ? (
            <div className="rounded-lg border border-slate-200 p-4 text-center text-xs text-slate-400">
              No products added yet. Search above to add items.
            </div>
          ) : (
            selectedRows.map((row) => (
              <div
                key={row.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-800">{row.name}</p>
                    <p className="text-[11px] text-slate-500">
                      Code: {row.code} • Stock: {formatQty(row.stock)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveRow(row.id)}
                    className="btn btn-ghost btn-xs text-rose-600"
                  >
                    <FiTrash2 className="text-sm" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="block text-[11px] text-slate-500 mb-1">
                      Labels Qty
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={row.labelQty}
                      onChange={(e) =>
                        handleRowChange(row.id, "labelQty", e.target.value)
                      }
                      className={`input input-bordered h-9 w-full rounded-md bg-white text-xs ${INPUT_BORDER}`}
                    />
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500 mb-1">
                      Packing Date
                    </span>
                    <input
                      type="date"
                      value={row.packingDate}
                      onChange={(e) =>
                        handleRowChange(row.id, "packingDate", e.target.value)
                      }
                      className={`input input-bordered h-9 w-full rounded-md bg-white text-xs ${INPUT_BORDER}`}
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Information To Show In Labels */}
        <div className="space-y-3.5 pt-1">
          <h2 className="text-sm font-bold text-slate-800">
            Information To Show In Labels
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            {/* Product Name */}
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={labelConfig.showName}
                  onChange={(e) =>
                    setLabelConfig((prev) => ({
                      ...prev,
                      showName: e.target.checked,
                    }))
                  }
                  className="checkbox checkbox-xs rounded border-slate-400"
                />
                <span>Product Name</span>
              </label>
              <div className="flex items-stretch h-9 rounded-md border border-slate-300 overflow-hidden bg-white focus-within:border-[var(--primary)]">
                <span className="px-2.5 bg-slate-100 border-r border-slate-300 text-slate-700 font-semibold flex items-center text-xs shrink-0">
                  Size
                </span>
                <input
                  type="number"
                  min={8}
                  max={48}
                  value={labelConfig.nameSize}
                  onChange={(e) =>
                    setLabelConfig((prev) => ({
                      ...prev,
                      nameSize: e.target.value,
                    }))
                  }
                  aria-label="Product name font size"
                  className="w-full px-2.5 text-xs text-slate-700 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Product Price */}
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={labelConfig.showPrice}
                  onChange={(e) =>
                    setLabelConfig((prev) => ({
                      ...prev,
                      showPrice: e.target.checked,
                    }))
                  }
                  className="checkbox checkbox-xs rounded border-slate-400"
                />
                <span>Product Price</span>
              </label>
              <div className="flex items-stretch h-9 rounded-md border border-slate-300 overflow-hidden bg-white focus-within:border-[var(--primary)]">
                <span className="px-2.5 bg-slate-100 border-r border-slate-300 text-slate-700 font-semibold flex items-center text-xs shrink-0">
                  Size
                </span>
                <input
                  type="number"
                  min={8}
                  max={48}
                  value={labelConfig.priceSize}
                  onChange={(e) =>
                    setLabelConfig((prev) => ({
                      ...prev,
                      priceSize: e.target.value,
                    }))
                  }
                  aria-label="Product price font size"
                  className="w-full px-2.5 text-xs text-slate-700 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Product Code */}
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={labelConfig.showCode}
                  onChange={(e) =>
                    setLabelConfig((prev) => ({
                      ...prev,
                      showCode: e.target.checked,
                    }))
                  }
                  className="checkbox checkbox-xs rounded border-slate-400"
                />
                <span>Product Code</span>
              </label>
              <div className="flex items-stretch h-9 rounded-md border border-slate-300 overflow-hidden bg-white focus-within:border-[var(--primary)]">
                <span className="px-2.5 bg-slate-100 border-r border-slate-300 text-slate-700 font-semibold flex items-center text-xs shrink-0">
                  Size
                </span>
                <input
                  type="number"
                  min={8}
                  max={48}
                  value={labelConfig.codeSize}
                  onChange={(e) =>
                    setLabelConfig((prev) => ({
                      ...prev,
                      codeSize: e.target.value,
                    }))
                  }
                  aria-label="Product code font size"
                  className="w-full px-2.5 text-xs text-slate-700 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Print Packing Date */}
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={labelConfig.showPackingDate}
                  onChange={(e) =>
                    setLabelConfig((prev) => ({
                      ...prev,
                      showPackingDate: e.target.checked,
                    }))
                  }
                  className="checkbox checkbox-xs rounded border-slate-400"
                />
                <span>Print Packing Date</span>
              </label>
              <div className="flex items-stretch h-9 rounded-md border border-slate-300 overflow-hidden bg-white focus-within:border-[var(--primary)]">
                <span className="px-2.5 bg-slate-100 border-r border-slate-300 text-slate-700 font-semibold flex items-center text-xs shrink-0">
                  Size
                </span>
                <input
                  type="number"
                  min={8}
                  max={48}
                  value={labelConfig.packingDateSize}
                  onChange={(e) =>
                    setLabelConfig((prev) => ({
                      ...prev,
                      packingDateSize: e.target.value,
                    }))
                  }
                  aria-label="Packing date font size"
                  className="w-full px-2.5 text-xs text-slate-700 focus:outline-none tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Barcode Type & Paper Setting */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 pt-1">
            <div className="md:col-span-4">
              <label className="block font-semibold text-slate-700 mb-1">
                Barcode Type <span className="text-rose-500">*</span>
              </label>
              <select
                value={labelConfig.barcodeType}
                onChange={(e) =>
                  setLabelConfig((prev) => ({
                    ...prev,
                    barcodeType: e.target.value,
                  }))
                }
                className={`select select-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 font-normal ${INPUT_BORDER}`}
              >
                {BARCODE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-8">
              <label className="block font-semibold text-slate-700 mb-1">
                Barcode Print Paper Setting
              </label>
              <select
                value={labelConfig.paperSetting}
                onChange={(e) =>
                  setLabelConfig((prev) => ({
                    ...prev,
                    paperSetting: e.target.value,
                  }))
                }
                className={`select select-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm text-slate-700 font-normal ${INPUT_BORDER}`}
              >
                {PAPER_SETTINGS.map((setting) => (
                  <option key={setting} value={setting}>
                    {setting}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Centered Preview Button */}
        <div className="pt-2 flex justify-center">
          <button
            type="button"
            onClick={handleOpenPreview}
            style={{ backgroundColor: "var(--primary)" }}
            className="btn btn-sm border-0 text-white rounded-md px-5 font-semibold"
          >
            Preview
          </button>
        </div>
      </div>

      {/* Barcode Preview Modal */}
      <AnimatePresence>
        {previewOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              <div
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="px-4 py-3 flex items-center justify-between border-b border-slate-200/70 shrink-0"
              >
                <div className="flex items-center gap-2">
                  <FiTag className="text-sm" />
                  <h3 className="text-sm font-bold">
                    Barcode Label Preview ({labelConfig.barcodeType})
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      typeof window !== "undefined" && window.print()
                    }
                    style={{ backgroundColor: "var(--primary)" }}
                    className="btn btn-xs border-0 text-white rounded-md gap-1"
                  >
                    <FiPrinter className="text-xs" />
                    <span>Print</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Close preview"
                    onClick={() => setPreviewOpen(false)}
                    className="btn btn-ghost btn-xs btn-square"
                  >
                    <FiX className="text-sm" />
                  </button>
                </div>
              </div>

              <div className="p-4 overflow-y-auto space-y-3">
                <p className="text-[11px] text-slate-500">
                  Paper: <strong>{labelConfig.paperSetting}</strong> • Total
                  Labels: <strong>{expandedLabels.length}</strong>
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {expandedLabels.map((lbl) => (
                    <div
                      key={lbl.key}
                      className="rounded-lg border border-slate-300 p-3 bg-white text-center space-y-1"
                    >
                      {labelConfig.showName && (
                        <p
                          style={{
                            fontSize: `${Math.min(
                              Number(labelConfig.nameSize) || 14,
                              22
                            )}px`,
                          }}
                          className="font-bold text-slate-900 leading-tight truncate"
                        >
                          {lbl.name}
                        </p>
                      )}
                      {labelConfig.showPrice && (
                        <p
                          style={{
                            fontSize: `${Math.min(
                              Number(labelConfig.priceSize) || 12,
                              18
                            )}px`,
                          }}
                          className="font-semibold text-slate-800 leading-tight tabular-nums"
                        >
                          {formatCurrency(lbl.price)}
                        </p>
                      )}
                      <div className="py-1.5 flex flex-col items-center justify-center">
                        <div className="h-8 w-36 bg-[repeating-linear-gradient(90deg,#0f172a_0px,#0f172a_2px,#ffffff_2px,#ffffff_4px,#0f172a_4px,#0f172a_5px,#ffffff_5px,#ffffff_8px)]" />
                        {labelConfig.showCode && (
                          <span
                            style={{
                              fontSize: `${Math.min(
                                Number(labelConfig.codeSize) || 12,
                                18
                              )}px`,
                            }}
                            className="font-mono tracking-widest text-slate-700 mt-0.5 tabular-nums"
                          >
                            {lbl.code}
                          </span>
                        )}
                      </div>
                      {labelConfig.showPackingDate && (
                        <p
                          style={{
                            fontSize: `${Math.min(
                              Number(labelConfig.packingDateSize) || 11,
                              16
                            )}px`,
                          }}
                          className="text-slate-500 leading-tight"
                        >
                          Pack: {lbl.packingDate}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
