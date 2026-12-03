"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiPlusCircle, FiX, FiPackage } from "react-icons/fi";

const initialAddons = [
  {
    id: 1,
    name: "Business",
    version: "2.2",
    status: true,
  },
  {
    id: 2,
    name: "HrmAddon",
    version: "1.3",
    status: true,
  },
];

const modalFieldStyle = {
  backgroundColor: "rgba(219, 234, 254, 0.25)",
  borderColor: "#94A3B8",
};

const extractAddonNameFromZip = (fileName = "") => {
  const baseName = fileName.replace(/\.zip$/i, "").trim();
  if (!baseName) return "";
  const versionMatch = baseName.match(/[-_ ]?v?(\d+(?:\.\d+)+)$/i);
  if (versionMatch) {
    return baseName.slice(0, versionMatch.index).trim() || baseName;
  }
  return baseName;
};

const extractVersionFromZip = (fileName = "") => {
  const match = fileName.match(/v?(\d+(?:\.\d+)+)(?=\.zip$)/i);
  return match ? match[1] : "1.0";
};

export default function AddonsListPage() {
  const [addons, setAddons] = useState(initialAddons);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [purchaseCode, setPurchaseCode] = useState("");
  const [zipFile, setZipFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleStatusToggle = (id) => {
    setAddons((prev) =>
      prev.map((addon) =>
        addon.id === id ? { ...addon, status: !addon.status } : addon
      )
    );
  };

  const resetModal = () => {
    setPurchaseCode("");
    setZipFile(null);
    setErrorMsg("");
  };

  const handleCloseModal = () => {
    resetModal();
    setIsModalOpen(false);
  };

  const handleInstallAddon = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!purchaseCode.trim()) {
      setErrorMsg("Please enter an addon purchase code.");
      return;
    }

    if (!zipFile) {
      setErrorMsg("Please choose an addons zip file.");
      return;
    }

    setSaving(true);
    try {
      const addonName = extractAddonNameFromZip(zipFile.name) || "NewAddon";
      const addonVersion = extractVersionFromZip(zipFile.name);

      setAddons((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.name.toLowerCase() === addonName.toLowerCase()
        );
        if (existingIndex > -1) {
          return prev.map((item, idx) =>
            idx === existingIndex
              ? { ...item, version: addonVersion, status: true }
              : item
          );
        }
        return [
          ...prev,
          {
            id: Date.now(),
            name: addonName,
            version: addonVersion,
            status: true,
          },
        ];
      });

      handleCloseModal();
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
      className="bg-white rounded-2xl border shadow-xs p-4 sm:p-6"
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
          Addons List
        </h1>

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
          <FiPlusCircle className="text-base" />
          <span>Install / Update Addon</span>
        </motion.button>
      </div>

      {/* Addons Table (Horizontal Dividers Removed) */}
      <div className="overflow-x-auto rounded-xl border border-slate-100 mt-1">
        <table className="table w-full text-center [&_tr]:border-b-0 [&_th]:border-b-0 [&_td]:border-b-0">
          <thead>
            <tr
              style={{ backgroundColor: "var(--light)" }}
              className="text-slate-800 text-xs font-bold"
            >
              <th className="w-16 py-3.5">SL</th>
              <th className="py-3.5">Name</th>
              <th className="py-3.5">Version</th>
              <th className="w-28 py-3.5">Status</th>
            </tr>
          </thead>

          <tbody className="text-xs sm:text-sm text-slate-700">
            {addons.length > 0 ? (
              addons.map((addon, idx) => (
                <motion.tr
                  key={addon.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2, delay: idx * 0.03 }}
                  className="hover:bg-light/30 transition-colors"
                >
                  <td className="font-medium text-slate-600 py-3.5">
                    {idx + 1}
                  </td>

                  <td className="font-medium text-slate-800 whitespace-nowrap py-3.5">
                    {addon.name}
                  </td>

                  <td className="text-slate-700 whitespace-nowrap py-3.5">
                    {addon.version}
                  </td>

                  <td className="py-3.5">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={addon.status}
                      aria-label={`Toggle status for ${addon.name}`}
                      onClick={() => handleStatusToggle(addon.id)}
                      style={{
                        backgroundColor: addon.status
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
                          addon.status ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </td>
                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="py-10 text-xs text-slate-400">
                  No addons found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Install / Update Addon Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-addon-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={handleCloseModal}
              className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
            />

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
                <div className="flex items-center gap-2">
                  <FiPackage
                    style={{ color: "var(--primary)" }}
                    className="text-lg"
                  />
                  <h2
                    id="install-addon-title"
                    className="text-base sm:text-lg font-extrabold text-slate-900"
                  >
                    Install / Update Addon
                  </h2>
                </div>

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
              <form onSubmit={handleInstallAddon} className="p-5 space-y-4">
                {errorMsg && (
                  <div className="alert alert-error py-2 text-xs rounded-lg">
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Enter Purchase Code */}
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                      Enter Purchase Code
                    </span>
                  </label>
                  <input
                    type="text"
                    required
                    value={purchaseCode}
                    onChange={(e) => setPurchaseCode(e.target.value)}
                    placeholder="Enter Addon Purchase Code"
                    style={modalFieldStyle}
                    className="input input-bordered border w-full h-11 rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
                  />
                </div>

                {/* Upload addons zip file */}
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                      Upload addons zip file
                    </span>
                  </label>
                  <label
                    style={{
                      borderColor: "#94A3B8",
                      backgroundColor: "rgba(219, 234, 254, 0.2)",
                    }}
                    className="h-11 rounded-lg border flex items-center overflow-hidden cursor-pointer hover:border-primary transition-colors"
                  >
                    <span
                      style={{
                        backgroundColor: "var(--light)",
                        color: "var(--primary)",
                      }}
                      className="h-full px-3.5 flex items-center text-xs font-semibold shrink-0 border-r border-light"
                    >
                      Choose file
                    </span>
                    <span className="px-3 text-xs text-slate-500 truncate">
                      {zipFile ? zipFile.name : "No file chosen"}
                    </span>
                    <input
                      type="file"
                      accept=".zip,application/zip,application/x-zip-compressed"
                      onChange={(e) => {
                        setZipFile(e.target.files?.[0] || null);
                        setErrorMsg("");
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Modal Action Buttons: Cancel & Install */}
                <div className="flex items-center justify-center gap-3 pt-2">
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
                    Cancel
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
                      "Install"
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