"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { advertisingApi, getPublicAssetUrl } from "@/lib/api";
import {
  FiPlus,
  FiSearch,
  FiPrinter,
  FiMoreVertical,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { FaFileCsv, FaFileExcel } from "react-icons/fa";
import { HiOutlinePhotograph } from "react-icons/hi";

const modalFieldStyle = {
  backgroundColor: "rgba(219, 234, 254, 0.25)",
  borderColor: "var(--light)",
};

export default function AdvertisingListPage() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [perPage, setPerPage] = useState(20);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);

  // Add Advertising Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [adName, setAdName] = useState("");
  const [adStatus, setAdStatus] = useState(true);
  const [adFile, setAdFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    let active = true;
    advertisingApi
      .list({ limit: "1000" })
      .then((response) => {
        if (active) {
          setAds(
            (response.data || []).map((ad) => ({
              ...ad,
              id: String(ad._id || ad.id),
            }))
          );
        }
      })
      .catch((error) => {
        if (active) setPageError(error.message || "Could not load advertisements.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Derive preview URL cleanly without synchronous setState inside useEffect
  const previewUrl = useMemo(() => {
    if (!adFile) return "";
    return URL.createObjectURL(adFile);
  }, [adFile]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const resetModalForm = () => {
    setAdName("");
    setAdStatus(true);
    setAdFile(null);
  };

  const handleCloseModal = () => {
    resetModalForm();
    setFormError("");
    setIsModalOpen(false);
  };

  const handleCreateAd = async (e) => {
    e.preventDefault();
    if (!adName.trim()) return;
    if (!adFile) {
      setFormError("Please choose an advertising image.");
      return;
    }

    setSaving(true);
    setFormError("");
    try {
      const formData = new FormData();
      formData.append("name", adName.trim());
      formData.append("status", String(adStatus));
      formData.append("image", adFile);
      const response = await advertisingApi.create(formData);
      const newAd = {
        ...response.data,
        id: String(response.data._id || response.data.id),
      };
      setAds((prev) => [newAd, ...prev]);
      setCurrentPage(1);
      handleCloseModal();
      setPageError("");
    } catch (error) {
      setFormError(error.message || "Could not save this advertisement.");
    } finally {
      setSaving(false);
    }
  };

  const filteredAds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ads;
    return ads.filter((ad) => ad.name.toLowerCase().includes(q));
  }, [ads, searchQuery]);

  const totalResults = filteredAds.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * perPage;
  const paginatedAds = filteredAds.slice(startIndex, startIndex + perPage);

  const allCurrentSelected =
    paginatedAds.length > 0 &&
    paginatedAds.every((item) => selectedIds.includes(item.id));

  const toggleSelectAll = () => {
    if (allCurrentSelected) {
      const pageIds = new Set(paginatedAds.map((a) => a.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const merged = new Set([
        ...selectedIds,
        ...paginatedAds.map((a) => a.id),
      ]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleStatusToggle = async (id) => {
    const ad = ads.find((item) => item.id === id);
    if (!ad) return;

    try {
      setPageError("");
      const response = await advertisingApi.updateStatus(id, !ad.status);
      setAds((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: response.data.status } : item
        )
      );
    } catch (error) {
      setPageError(error.message || "Could not update advertising status.");
    }
  };

  const handleDelete = async (id) => {
    try {
      setPageError("");
      await advertisingApi.delete(id);
      setAds((prev) => prev.filter((ad) => ad.id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    } catch (error) {
      setPageError(error.message || "Could not delete this advertisement.");
    }
  };

  const handleExportCSV = () => {
    const headers = ["SL", "Advertising Name", "Status", "Image"];
    const rows = filteredAds.map((ad, idx) => {
      const imageSrc =
        typeof ad.image === "object" ? ad.image?.src || "" : ad.image;
      return [
        idx + 1,
        `"${ad.name}"`,
        ad.status ? "Active" : "Inactive",
        `"${imageSrc}"`,
      ];
    });

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "advertising_list.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Advertising List
          </h1>
          {selectedIds.length > 0 && (
            <span
              style={{
                backgroundColor: "var(--light)",
                color: "var(--primary)",
              }}
              className="badge border-0 text-xs font-semibold"
            >
              {selectedIds.length} selected
            </span>
          )}
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={() => setIsModalOpen(true)}
          style={{
            background:
              "linear-gradient(90deg, var(--primary), var(--secondary))",
          }}
          className="btn btn-sm border-0 text-white rounded-lg px-4 font-semibold gap-1.5 shadow-sm hover:opacity-95"
        >
          <FiPlus className="text-base" />
          <span>Add Advertising</span>
        </motion.button>
      </div>

      {pageError && (
        <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {pageError}
        </p>
      )}

      {/* Controls Bar: Show & Search Flexed Side-by-Side */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="flex items-center gap-2.5 flex-1 min-w-65">
          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            style={{ borderColor: "var(--light)" }}
            className="select select-bordered select-sm w-28 shrink-0 rounded-lg bg-white text-slate-700 text-xs font-medium focus:outline-none focus:border-primary"
          >
            <option value={10}>Show 10</option>
            <option value={20}>Show 20</option>
            <option value={50}>Show 50</option>
            <option value={100}>Show 100</option>
          </select>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center flex-1 max-w-xs"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search..."
              style={{ borderColor: "var(--light)" }}
              className="input input-bordered input-sm w-full rounded-r-none rounded-l-lg bg-white text-xs focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              style={{ backgroundColor: "var(--primary)" }}
              className="btn btn-sm rounded-l-none rounded-r-lg border-0 text-white px-3 shrink-0 hover:opacity-90"
              aria-label="Search advertising"
            >
              <FiSearch className="text-sm" />
            </button>
          </form>
        </div>

        {/* Export Action Icons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={handleExportCSV}
            title="Export CSV"
            style={{
              backgroundColor: "var(--light)",
              color: "var(--primary)",
            }}
            className="btn btn-sm btn-square border-0 rounded-lg hover:opacity-85"
          >
            <FaFileCsv className="text-base" />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={handleExportCSV}
            title="Export Excel"
            className="btn btn-sm btn-square border-0 rounded-lg bg-indigo-50 text-secondary hover:bg-indigo-100"
          >
            <FaFileExcel className="text-base" />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => window.print()}
            title="Print Advertising List"
            className="btn btn-sm btn-square border-0 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <FiPrinter className="text-base" />
          </motion.button>
        </div>
      </div>

      {/* Advertising Data Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="table w-full text-center">
          <thead>
            <tr
              style={{ backgroundColor: "var(--light)" }}
              className="text-slate-800 text-xs font-bold border-b border-slate-200/60"
            >
              <th className="w-12 py-3.5">
                <input
                  type="checkbox"
                  checked={allCurrentSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-400 checked:bg-primary"
                  aria-label="Select all advertisements"
                />
              </th>
              <th className="w-16 py-3.5">SL</th>
              <th className="w-28 py-3.5">Image</th>
              <th className="py-3.5">Advertising Name</th>
              <th className="w-28 py-3.5">Status</th>
              <th className="w-24 py-3.5">Action</th>
            </tr>
          </thead>

          <tbody className="text-xs sm:text-sm text-slate-700 divide-y divide-slate-100">
            {paginatedAds.length > 0 ? (
              paginatedAds.map((ad, idx) => {
                const isSelected = selectedIds.includes(ad.id);

                return (
                  <motion.tr
                    key={ad.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, delay: idx * 0.03 }}
                    className={`transition-colors ${
                      isSelected ? "bg-light/50" : "hover:bg-light/30"
                    }`}
                  >
                    <td>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRowSelect(ad.id)}
                        className="checkbox checkbox-xs rounded border-slate-300 checked:bg-primary"
                        aria-label={`Select ${ad.name}`}
                      />
                    </td>

                    <td className="font-medium text-slate-600">
                      {startIndex + idx + 1}
                    </td>

                    <td>
                      <div className="flex items-center justify-center">
                        <div
                          style={{ borderColor: "var(--light)" }}
                          className="w-14 h-11 rounded-lg overflow-hidden border bg-slate-50 shadow-2xs"
                        >
                          <Image
                            src={getPublicAssetUrl(ad.image)}
                            alt={ad.name}
                            width={56}
                            height={44}
                            unoptimized
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    </td>

                    <td className="font-semibold text-slate-800">{ad.name}</td>

                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={ad.status}
                        aria-label={`Toggle status for ${ad.name}`}
                        onClick={() => handleStatusToggle(ad.id)}
                        style={{
                          backgroundColor: ad.status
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
                            ad.status ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </td>

                    <td>
                      <div className="dropdown dropdown-end">
                        <div
                          tabIndex={0}
                          role="button"
                          className="btn btn-ghost btn-xs btn-circle text-slate-600 hover:bg-light hover:text-primary"
                        >
                          <FiMoreVertical className="text-base" />
                        </div>

                        <ul
                          tabIndex={0}
                          style={{ borderColor: "var(--light)" }}
                          className="dropdown-content menu menu-xs z-30 w-36 p-1.5 shadow-lg bg-white rounded-xl border text-left"
                        >
                          <li>
                            <Link
                              href={`/super-admin/advertising/${ad.id}`}
                              className="hover:bg-light/60 hover:text-primary rounded-lg"
                            >
                              <FiEye /> View
                            </Link>
                          </li>
                          <li>
                            <Link
                              href={`/super-admin/advertising/edit/${ad.id}`}
                              className="hover:bg-light/60 hover:text-primary rounded-lg"
                            >
                              <FiEdit2 /> Edit
                            </Link>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => handleDelete(ad.id)}
                              className="text-error hover:bg-error/10 rounded-lg"
                            >
                              <FiTrash2 /> Delete
                            </button>
                          </li>
                        </ul>
                      </div>
                    </td>
                  </motion.tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="py-10 text-xs text-slate-400">
                  {loading ? "Loading advertisements..." : "No advertisements found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Results Info & Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-2 text-xs text-slate-600">
        <div>
          Showing{" "}
          <strong className="text-slate-900">
            {totalResults === 0 ? 0 : startIndex + 1}
          </strong>{" "}
          to{" "}
          <strong className="text-slate-900">
            {Math.min(startIndex + perPage, totalResults)}
          </strong>{" "}
          of <strong className="text-slate-900">{totalResults}</strong> results
        </div>

        <div className="join">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            style={{ borderColor: "var(--light)" }}
            className="join-item btn btn-xs sm:btn-sm bg-white text-slate-700 hover:bg-light/50 disabled:bg-slate-50"
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
            const isCurrent = page === safePage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                style={
                  isCurrent
                    ? {
                        backgroundColor: "var(--primary)",
                        borderColor: "var(--primary)",
                        color: "#FFFFFF",
                      }
                    : { borderColor: "var(--light)" }
                }
                className={`join-item btn btn-xs sm:btn-sm ${
                  isCurrent
                    ? "font-bold"
                    : "bg-white text-slate-700 hover:bg-light/50"
                }`}
              >
                {page}
              </button>
            );
          })}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            style={{ borderColor: "var(--light)" }}
            className="join-item btn btn-xs sm:btn-sm bg-white text-slate-700 hover:bg-light/50 disabled:bg-slate-50"
          >
            Next
          </button>
        </div>
      </div>

      {/* Add New Advertising Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-advertising-title"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={handleCloseModal}
              className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
            />

            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 14 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              style={{ borderColor: "var(--light)" }}
              className="relative z-10 w-full max-w-md bg-white rounded-2xl border shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <h2
                  id="add-advertising-title"
                  className="text-base sm:text-lg font-extrabold text-slate-900"
                >
                  Add New Advertising
                </h2>

                <button
                  type="button"
                  onClick={handleCloseModal}
                  aria-label="Close modal"
                  className="btn btn-ghost btn-xs btn-circle text-slate-500 hover:text-error hover:bg-error/10"
                >
                  <FiX className="text-lg" />
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handleCreateAd} className="p-5 space-y-4">
                {formError && (
                  <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                    {formError}
                  </p>
                )}
                {/* Advertising Name */}
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                      Advertising Name
                    </span>
                  </label>
                  <input
                    type="text"
                    required
                    value={adName}
                    onChange={(e) => setAdName(e.target.value)}
                    placeholder="Enter Name"
                    style={modalFieldStyle}
                    className="input input-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
                  />
                </div>

                {/* Status */}
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                      Status
                    </span>
                  </label>

                  <div
                    style={{
                      backgroundColor: adStatus
                        ? "rgba(219, 234, 254, 0.3)"
                        : "#F8FAFC",
                      borderColor: adStatus ? "var(--primary)" : "var(--light)",
                    }}
                    className="h-11 px-4 rounded-lg border flex items-center justify-between transition-colors"
                  >
                    <span
                      style={{
                        color: adStatus ? "var(--primary)" : "#64748B",
                      }}
                      className="text-xs sm:text-sm font-semibold"
                    >
                      {adStatus ? "Active" : "Inactive"}
                    </span>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={adStatus}
                      aria-label="Toggle advertising status"
                      onClick={() => setAdStatus((prev) => !prev)}
                      style={{
                        backgroundColor: adStatus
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
                          adStatus ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Image Input & Thumbnail Box */}
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                      Image
                    </span>
                  </label>

                  <div className="flex items-center gap-2.5">
                    <label
                      style={{ borderColor: "var(--light)" }}
                      className="flex-1 h-11 rounded-lg border bg-white flex items-center overflow-hidden cursor-pointer hover:border-primary transition-colors"
                    >
                      <span
                        style={{
                          backgroundColor: "var(--light)",
                          color: "var(--primary)",
                        }}
                        className="h-full px-3.5 flex items-center text-xs font-bold shrink-0 border-r border-light"
                      >
                        Choose file
                      </span>
                      <span className="px-3 text-xs text-slate-500 truncate">
                        {adFile ? adFile.name : "No file chosen"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={(e) =>
                          setAdFile(e.target.files?.[0] || null)
                        }
                        className="hidden"
                      />
                    </label>

                    <div
                      style={{
                        borderColor: "var(--light)",
                        backgroundColor: "rgba(219, 234, 254, 0.25)",
                      }}
                      className="w-12 h-11 rounded-lg border flex items-center justify-center overflow-hidden shrink-0"
                    >
                      {previewUrl ? (
                        <Image
                          src={previewUrl}
                          alt="Advertising preview"
                          width={48}
                          height={44}
                          className="w-full h-full object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-slate-400">
                          <HiOutlinePhotograph className="text-base" />
                          <span className="text-[7px] font-bold leading-none mt-0.5 uppercase">
                            No Image
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons: Close & Save */}
                <div className="flex items-center justify-center gap-3 pt-3">
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={handleCloseModal}
                    style={{
                      borderColor: "var(--secondary)",
                      color: "var(--secondary)",
                    }}
                    className="btn btn-sm bg-white border rounded-lg px-6 font-semibold hover:bg-indigo-50"
                  >
                    Close
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="submit"
                    disabled={saving}
                    style={{
                      background:
                        "linear-gradient(90deg, var(--primary), var(--secondary))",
                    }}
                    className="btn btn-sm border-0 text-white rounded-lg px-6 font-semibold shadow-sm hover:opacity-95"
                  >
                    {saving ? (
                      <span className="loading loading-spinner loading-xs" />
                    ) : (
                      "Save"
                    )}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}