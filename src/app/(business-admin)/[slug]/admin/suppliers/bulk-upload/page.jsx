"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { FiDownload, FiUploadCloud, FiFile } from "react-icons/fi";

const SUPPLIER_FIELD_INSTRUCTIONS = [
  {
    sl: 1,
    fieldName: "Party Name",
    required: true,
    description: "Enter the official name of the party you are adding.",
  },
  {
    sl: 2,
    fieldName: "Party Type",
    required: true,
    description:
      "Select the type of party. (For Customers: Retailer / Wholesaler / Dealer; For Supplier: Supplier)",
  },
  {
    sl: 3,
    fieldName: "Phone",
    required: false,
    description: "Enter the party's phone number (optional).",
  },
  {
    sl: 4,
    fieldName: "Email",
    required: false,
    description: "Enter a valid email address for the party (optional).",
  },
  {
    sl: 5,
    fieldName: "Due",
    required: false,
    description: "Enter the due amount for this party (optional).",
  },
];

export default function BulkUploadSupplierPage() {
  const params = useParams();
  const slug = params?.slug;

  const [selectedFile, setSelectedFile] = useState(null);
  const [notice, setNotice] = useState("");

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
    setNotice("");
  };

  const handleDownloadSample = () => {
    const headers = SUPPLIER_FIELD_INSTRUCTIONS.map((item) =>
      item.required ? `${item.fieldName} *` : item.fieldName
    );
    const sampleRow = [
      '"Jahirul Alam"',
      '"Supplier"',
      '"01633004455"',
      '"jahirul@mail.com"',
      "12511.08",
    ];

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), sampleRow.join(",")].join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = `${slug || "store"}-supplier-bulk-sample.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setNotice("Sample supplier bulk CSV template downloaded.");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setNotice("Please choose a CSV or Excel file before submitting.");
      return;
    }
    setNotice(`File "${selectedFile.name}" queued for supplier bulk import.`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Upload & Download Bar */}
      <form
        onSubmit={handleSubmit}
        className="p-4 sm:p-5 bg-white border-b border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
            <label className="flex items-stretch rounded-md border border-slate-300 bg-white overflow-hidden cursor-pointer max-w-full sm:w-80 focus-within:border-[var(--primary)]">
              <span className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border-r border-slate-300 text-slate-800 font-medium text-xs shrink-0 transition">
                Choose file
              </span>
              <span className="px-3 py-1.5 text-slate-500 text-xs truncate flex items-center gap-1.5">
                {selectedFile ? (
                  <>
                    <FiFile className="text-slate-600 shrink-0" />
                    <span className="text-slate-800 font-medium truncate">
                      {selectedFile.name}
                    </span>
                  </>
                ) : (
                  <span>No file chosen</span>
                )}
              </span>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <button
              type="submit"
              style={{
                backgroundColor: "var(--primary)",
                borderColor: "var(--primary)",
              }}
              className="btn btn-sm border text-white rounded-md px-4 font-semibold gap-1.5"
            >
              <FiUploadCloud className="text-sm" />
              <span>Submit</span>
            </button>
          </div>
        </div>

        <div className="flex items-center sm:self-start shrink-0">
          <button
            type="button"
            onClick={handleDownloadSample}
            style={{
              backgroundColor: "var(--primary)",
              borderColor: "var(--primary)",
            }}
            className="btn btn-sm border text-white rounded-md px-3.5 font-semibold gap-1.5 w-full sm:w-auto"
          >
            <FiDownload className="text-sm" />
            <span>Download File</span>
          </button>
        </div>
      </form>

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

      {/* Instructions Block */}
      <div className="px-4 sm:px-5 pt-4 pb-3.5 border-b border-slate-300 space-y-1.5 text-slate-700 bg-slate-50/40">
        <h1 className="text-xs sm:text-sm font-bold text-slate-900">
          Instructions
        </h1>
        <p className="text-xs font-semibold text-slate-800">
          Note: Please follow the instructions below to upload your file.
        </p>
        <ol className="list-decimal list-inside space-y-1 text-xs text-slate-700">
          <li>
            Download the sample file first and add all your products to it.
          </li>
          <li>
            <span className="text-rose-600 font-bold">*</span> Indicates a
            required field. If you do not provide the required fields, the
            system will ignore the product.
          </li>
          <li>
            After adding all your parties, save the file and then upload the
            updated version.
          </li>
        </ol>
      </div>

      {/* Field Reference Table (Tablet & Desktop) */}
      <div className="hidden md:block p-4 sm:p-5">
        <div className="overflow-x-auto border border-slate-300 rounded-md">
          <table className="table table-sm w-full border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-800 border-b border-slate-300 text-xs font-semibold">
                <th className="py-2.5 pl-4 w-14 border-r border-slate-300">
                  SL.
                </th>
                <th className="py-2.5 w-48 border-r border-slate-300">
                  Field Name
                </th>
                <th className="py-2.5">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300 text-xs text-slate-700">
              {SUPPLIER_FIELD_INSTRUCTIONS.map((row) => (
                <tr
                  key={row.sl}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <td className="py-2.5 pl-4 font-medium text-slate-700 border-r border-slate-300 tabular-nums">
                    {row.sl}
                  </td>
                  <td className="py-2.5 font-medium text-slate-800 border-r border-slate-300">
                    <span>{row.fieldName}</span>
                    {row.required && (
                      <span className="text-rose-600 font-bold ml-1">*</span>
                    )}
                  </td>
                  <td className="py-2.5 text-slate-700 leading-relaxed">
                    {row.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Field Reference Cards (Mobile) */}
      <div className="md:hidden p-4 space-y-2.5">
        {SUPPLIER_FIELD_INSTRUCTIONS.map((row) => (
          <div
            key={row.sl}
            className="rounded-xl border border-slate-300 bg-slate-50/60 p-3 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200">
              <span className="font-bold text-slate-800">
                #{row.sl} • {row.fieldName}
                {row.required && (
                  <span className="text-rose-600 font-bold ml-1">*</span>
                )}
              </span>
              {row.required ? (
                <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-600 border border-rose-300 text-[10px] font-bold">
                  Required
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded bg-white text-slate-600 border border-slate-300 text-[10px] font-medium">
                  Optional
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {row.description}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}