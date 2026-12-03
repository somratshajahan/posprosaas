"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiDownload, FiFile, FiUploadCloud } from "react-icons/fi";
import { productsApi } from "@/lib/api";

const HEADERS = [
  "Type",
  "Name",
  "MG",
  "Generic Name",
  "Company Name",
  "Price",
  "Image Link",
];
const REQUIRED_HEADERS = ["Name", "Generic Name", "Company Name", "Price"];

const FIELD_GUIDE = [
  ["Type", "Optional", "Product form/type, for example Tablet or Capsule."],
  ["Name", "Required", "Product brand/name."],
  ["MG", "Optional", "Strength or dosage, for example 500 mg."],
  ["Generic Name", "Required", "Active ingredient or generic medicine name."],
  ["Company Name", "Required", "Manufacturer/company name."],
  ["Price", "Required", "Positive number; currency symbols and labels are allowed."],
  ["Image Link", "Optional", "Direct public image URL, including an imgbb image URL."],
];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"' && cell.length === 0) {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  if (quoted) throw new Error("CSV contains an unclosed quoted field.");
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function cleanPrice(value) {
  const cleaned = String(value).trim().replace(/,/g, "").replace(/[^\d.-]/g, "");
  const price = Number(cleaned);
  return Number.isFinite(price) && price > 0 ? price : null;
}

function csvCell(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export default function BulkProductUpload({ listHref }) {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const downloadTemplate = () => {
    const sample = [
      "Tablet",
      "Napa 500 mg",
      "500 mg",
      "Paracetamol",
      "Beximco Pharmaceuticals Ltd.",
      "12.00",
      "",
    ];
    const csv = `\uFEFF${HEADERS.join(",")}\r\n${sample.map(csvCell).join(",")}\r\n`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "product-bulk-upload-template.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!file) {
      setFeedback({ type: "error", message: "Please choose a CSV or JSON file first." });
      return;
    }
    setUploading(true);
    setFeedback({ type: "", message: "" });
    let inserted = 0;
    let uploadedStores = 0;
    let skippedRows = [];

    try {
      const fileText = (await file.text()).replace(/^\uFEFF/, "");
      let rawProducts;
      if (file.name.toLowerCase().endsWith(".json")) {
        const parsed = JSON.parse(fileText);
        const records = Array.isArray(parsed)
          ? parsed
          : parsed && typeof parsed === "object"
            ? Object.values(parsed)
            : [];
        rawProducts = records.map((record) => ({
          type: record?.Type,
          name: record?.Name,
          strength: record?.MG,
          genericName: record?.["Generic Name"],
          companyName: record?.["Company Name"],
          price: record?.Price,
          imageUrl: record?.["Image Link"],
          sourceLink: record?.Link,
        }));
      } else {
        const rows = parseCsv(fileText);
        const header = rows.shift()?.map((value) => value.trim().toLowerCase()) || [];
        const columnIndex = new Map(header.map((value, index) => [value, index]));
        const missingHeaders = REQUIRED_HEADERS.filter(
          (name) => !columnIndex.has(name.toLowerCase())
        );
        if (missingHeaders.length) {
          throw new Error(`Missing required columns: ${missingHeaders.join(", ")}.`);
        }

        const getCell = (row, name) => row[columnIndex.get(name.toLowerCase())] || "";
        rawProducts = rows
          .filter((row) => row.some((value) => String(value).trim()))
          .map((row) => ({
            type: getCell(row, "Type"),
            name: getCell(row, "Name"),
            strength: getCell(row, "MG"),
            genericName: getCell(row, "Generic Name"),
            companyName: getCell(row, "Company Name"),
            price: getCell(row, "Price"),
            imageUrl: getCell(row, "Image Link"),
            sourceLink: "",
          }));
      }

      const products = [];
      const rowErrors = [];

      rawProducts.forEach((row, index) => {
        const product = {
          type: String(row.type || "").trim(),
          name: String(row.name || "").trim(),
          strength: String(row.strength || "").trim(),
          genericName: String(row.genericName || "").trim(),
          companyName: String(row.companyName || "").trim(),
          price: cleanPrice(row.price),
          imageUrl: String(row.imageUrl || "").trim(),
          sourceLink: String(row.sourceLink || "").trim(),
        };
        const missing = REQUIRED_HEADERS.filter((field) => {
          if (field === "Price") return product.price === null;
          const key = field === "Generic Name" ? "genericName" : field === "Company Name" ? "companyName" : "name";
          return !product[key];
        });

        if (missing.length) {
          rowErrors.push(`Row ${index + 2}: ${missing.join(", ")}`);
        } else {
          products.push(product);
        }
      });

      skippedRows = rowErrors;
      if (!products.length) {
        const details = rowErrors.slice(0, 5).join("; ");
        throw new Error(`No complete product rows found. ${details}`);
      }

      for (let start = 0; start < products.length; start += 500) {
        const result = await productsApi.bulkImport(
          products.slice(start, start + 500)
        );
        inserted += result.inserted;
        uploadedStores = result.stores;
      }

      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setFeedback({
        type: skippedRows.length ? "warning" : "success",
        message: `${inserted} product(s) saved to ${uploadedStores} store(s).${
          skippedRows.length
            ? ` ${skippedRows.length} incomplete row(s) were skipped: ${skippedRows.slice(0, 5).join("; ")}${skippedRows.length > 5 ? ` (+${skippedRows.length - 5} more)` : ""}`
            : ""
        }`,
      });
    } catch (error) {
      const progress = inserted ? ` ${inserted} product(s) were saved before the error.` : "";
      setFeedback({ type: "error", message: `${error.message}${progress}` });
    } finally {
      setUploading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Bulk Upload Products</h1>
          <p className="mt-1 text-xs text-slate-500">
            Upload a CSV template or medicine JSON file using the required fields.
          </p>
        </div>
        <button
          type="button"
          onClick={downloadTemplate}
          className="btn btn-sm gap-2 border-0 text-white"
          style={{ backgroundColor: "var(--primary)" }}
        >
          <FiDownload />
          Download Template
        </button>
      </div>

      <form onSubmit={handleUpload} className="space-y-4 rounded-xl bg-slate-50 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex h-10 max-w-full cursor-pointer items-center overflow-hidden rounded-lg border border-slate-300 bg-white">
            <span className="h-full border-r border-slate-300 bg-slate-100 px-3 text-xs font-medium leading-10 text-slate-700">
              Choose CSV/JSON
            </span>
            <span className="flex min-w-40 items-center gap-2 truncate px-3 text-xs text-slate-500">
              <FiFile />
              {file?.name || "No file selected"}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.json,text/csv,application/json"
              disabled={uploading}
              onChange={(event) => {
                setFile(event.target.files?.[0] || null);
                setFeedback({ type: "", message: "" });
              }}
              className="hidden"
            />
          </label>
          <button
            type="submit"
            disabled={uploading}
            className="btn btn-sm border-0 text-white"
            style={{ backgroundColor: "var(--primary)" }}
          >
            {uploading ? <span className="loading loading-spinner loading-xs" /> : <FiUploadCloud />}
            {uploading ? "Uploading..." : "Upload Products"}
          </button>
          <Link href={listHref} className="btn btn-sm btn-outline">
            View Products
          </Link>
        </div>
      </form>

      {feedback.message && (
        <div
          role="status"
          className={`rounded-lg border px-3 py-2 text-sm ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : feedback.type === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <section className="space-y-3">
        <div>
          <h2 className="font-bold text-slate-900">Upload instructions</h2>
          <p className="mt-1 text-xs text-slate-600">
            Download the CSV template and keep its column names unchanged. You can edit it in Excel and save it as CSV UTF-8, or upload a medicine JSON file with the same fields.
          </p>
        </div>
        <ol className="list-inside list-decimal space-y-1 text-xs text-slate-600">
          <li>Name, Generic Name, Company Name, and Price are mandatory for every product row.</li>
          <li>Rows missing a mandatory value or containing an invalid/non-positive Price are skipped; no incomplete products are saved.</li>
          <li>Type, MG, and Image Link are optional. Price can include a currency label, for example “Unit Price: 12.00”. JSON files can use the source dataset keys: Type, Name, MG, Generic Name, Company Name, Price, and Link.</li>
          <li>Super Admin and Admin uploads are added to every store. Business owner uploads are saved only to their own store.</li>
          <li>Business owners can see only their own store’s products; Super Admin and Admin can view products from all stores.</li>
        </ol>
      </section>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="table table-sm w-full">
          <thead>
            <tr className="bg-slate-100 text-left text-xs text-slate-800">
              <th>Column</th>
              <th>Required</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {FIELD_GUIDE.map(([field, required, description]) => (
              <tr key={field}>
                <td className="font-semibold">{field}</td>
                <td className={required === "Required" ? "font-semibold text-rose-600" : "text-slate-500"}>
                  {required}
                </td>
                <td>{description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
