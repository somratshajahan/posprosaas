"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { FiList, FiEye, FiEyeOff } from "react-icons/fi";

const PERMISSION_MODULES = [
  { sl: 1, feature: "Dashboard", actions: ["View"] },
  { sl: 2, feature: "Sales", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 3, feature: "Sales return", actions: ["View", "Create"] },
  { sl: 4, feature: "Purchases", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 5, feature: "Purchase return", actions: ["View", "Create"] },
  { sl: 6, feature: "Products", actions: ["View", "Create"] },
  { sl: 7, feature: "Expired products", actions: ["View"] },
  { sl: 8, feature: "Brands", actions: ["View", "Create"] },
  { sl: 9, feature: "Bulk upload", actions: ["View", "Create"] },
  { sl: 10, feature: "Medicine bulk upload", actions: ["View", "Create"] },
  { sl: 11, feature: "Categories", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 12, feature: "Units", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 13, feature: "Medicine types", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 14, feature: "Manufacturers", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 15, feature: "Box sizes", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 16, feature: "Stocks", actions: ["View"] },
  { sl: 17, feature: "Parties", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 18, feature: "Incomes", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 19, feature: "Income categories", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 20, feature: "Expenses", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 21, feature: "Expense categories", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 22, feature: "HRM", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 23, feature: "Due", actions: ["View", "Create"] },
  { sl: 24, feature: "Subscriptions", actions: ["View"] },
  { sl: 25, feature: "Profit and loss", actions: ["View"] },
  { sl: 26, feature: "Manage settings", actions: ["View", "Update"] },
  { sl: 27, feature: "Settings", actions: ["View", "Update"] },
  { sl: 28, feature: "Notifications", actions: ["View"] },
  { sl: 29, feature: "Currencies", actions: ["View", "Update"] },
  { sl: 30, feature: "Roles", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 31, feature: "Payment types", actions: ["View", "Create", "Update", "Delete"] },
  { sl: 32, feature: "Download APK", actions: ["View"] },
  { sl: 33, feature: "Sales reports", actions: ["View"] },
  { sl: 34, feature: "Sales return reports", actions: ["View"] },
  { sl: 35, feature: "Purchase reports", actions: ["View"] },
  { sl: 36, feature: "Purchase return reports", actions: ["View"] },
  { sl: 37, feature: "Income reports", actions: ["View"] },
  { sl: 38, feature: "Expense reports", actions: ["View"] },
  { sl: 39, feature: "Stock reports", actions: ["View"] },
  { sl: 40, feature: "Due reports", actions: ["View"] },
  { sl: 41, feature: "Supplier due reports", actions: ["View"] },
  { sl: 42, feature: "Customer ledger", actions: ["View"] },
  { sl: 43, feature: "Supplier ledger", actions: ["View"] },
  { sl: 44, feature: "Profit and loss reports", actions: ["View"] },
  { sl: 45, feature: "Transaction history reports", actions: ["View"] },
  { sl: 46, feature: "Subscription reports", actions: ["View"] },
  { sl: 47, feature: "Expired product reports", actions: ["View"] },
  { sl: 48, feature: "Profile", actions: ["Update"] },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

const buildInitialPermissions = () => {
  const map = {};
  PERMISSION_MODULES.forEach((mod) => {
    map[mod.sl] = {};
    mod.actions.forEach((act) => {
      map[mod.sl][act] = false;
    });
  });
  return map;
};

export default function AddNewRolePage() {
  const params = useParams();
  const slug = params?.slug || "workspace";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [permissions, setPermissions] = useState(buildInitialPermissions);
  const [notice, setNotice] = useState("");

  const allSelected = useMemo(() => {
    return PERMISSION_MODULES.every((mod) =>
      mod.actions.every((act) => Boolean(permissions[mod.sl]?.[act]))
    );
  }, [permissions]);

  const selectedCount = useMemo(() => {
    let count = 0;
    PERMISSION_MODULES.forEach((mod) => {
      mod.actions.forEach((act) => {
        if (permissions[mod.sl]?.[act]) count += 1;
      });
    });
    return count;
  }, [permissions]);

  const handleToggleSelectAll = (checked) => {
    const updated = {};
    PERMISSION_MODULES.forEach((mod) => {
      updated[mod.sl] = {};
      mod.actions.forEach((act) => {
        updated[mod.sl][act] = checked;
      });
    });
    setPermissions(updated);
  };

  const handleTogglePermission = (sl, action) => {
    setPermissions((prev) => ({
      ...prev,
      [sl]: {
        ...(prev[sl] || {}),
        [action]: !prev[sl]?.[action],
      },
    }));
  };

  const handleReset = () => {
    setFormData({ name: "", email: "", password: "" });
    setPermissions(buildInitialPermissions());
    setNotice("Form and permissions reset.");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.password.trim()) {
      setNotice("Please fill out Name, Email, and Password.");
      return;
    }
    setNotice(
      `Role "${formData.name.trim()}" saved with ${selectedCount} selected permissions.`
    );
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-6 py-3.5 bg-white border-b border-slate-300 flex items-center justify-between gap-3">
        <h1 className="text-sm sm:text-base font-bold text-slate-900">
          Add New Role
        </h1>

        <Link
          href={`/${slug}/admin/settings/roles`}
          style={{
            backgroundColor: "var(--primary)",
            borderColor: "var(--primary)",
          }}
          className="btn btn-sm h-8 min-h-8 px-3.5 rounded-md border text-white text-xs font-semibold gap-1.5 shadow-2xs hover:opacity-95"
        >
          <FiList className="text-sm" />
          <span>View List</span>
        </Link>
      </div>

      {notice && (
        <div
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
            borderColor: "var(--secondary)",
          }}
          className="mx-4 sm:mx-6 mt-4 px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2"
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

      {/* Name, Email, Password Grid */}
      <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <div>
          <label className="block text-xs font-semibold text-slate-800 mb-1.5">
            Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder="Enter Name"
            className={`input input-bordered h-9 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-800 mb-1.5">
            Email <span className="text-rose-500">*</span>
          </label>
          <input
            type="email"
            required
            value={formData.email}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, email: e.target.value }))
            }
            placeholder="Enter Email"
            className={`input input-bordered h-9 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-800 mb-1.5">
            Password <span className="text-rose-500">*</span>
          </label>
          <div className="relative flex items-center">
            <input
              type={showPassword ? "text" : "password"}
              required
              value={formData.password}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, password: e.target.value }))
              }
              placeholder="******"
              className={`input input-bordered h-9 w-full pr-9 rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              {showPassword ? (
                <FiEyeOff className="text-sm" />
              ) : (
                <FiEye className="text-sm" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Tablet & Desktop Permissions Table */}
      <div className="hidden md:block overflow-x-auto border-t border-slate-300">
        <table className="table table-sm w-full border-collapse">
          <thead>
            <tr className="bg-white text-slate-800 border-b border-slate-300 text-xs font-bold">
              <th className="py-3 pl-6 w-20 text-left border-r border-slate-200">
                SL
              </th>
              <th className="py-3 px-4 w-64 text-left border-r border-slate-200">
                Features
              </th>
              <th className="py-3 px-4 text-left">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) => handleToggleSelectAll(e.target.checked)}
                    className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                  />
                  <span>Select All</span>
                </label>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {PERMISSION_MODULES.map((mod) => (
              <tr
                key={mod.sl}
                className="hover:bg-slate-50/70 transition-colors"
              >
                <td className="py-2.5 pl-6 text-left font-medium text-slate-700 tabular-nums border-r border-slate-200">
                  {mod.sl}
                </td>
                <td className="py-2.5 px-4 text-left font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                  {mod.feature}
                </td>
                <td className="py-2.5 px-4 text-left">
                  <div className="flex flex-wrap items-center gap-5">
                    {mod.actions.map((action) => {
                      const checked = Boolean(permissions[mod.sl]?.[action]);
                      return (
                        <label
                          key={action}
                          className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              handleTogglePermission(mod.sl, action)
                            }
                            className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                          />
                          <span>{action}</span>
                        </label>
                      );
                    })}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Permissions Card List (< md) */}
      <div className="md:hidden border-t border-slate-300 divide-y divide-slate-200">
        <div className="px-4 py-3 bg-slate-50/80 flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-800">
            Permissions ({selectedCount})
          </span>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={(e) => handleToggleSelectAll(e.target.checked)}
              className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
            />
            <span>Select All</span>
          </label>
        </div>

        {PERMISSION_MODULES.map((mod) => (
          <div key={mod.sl} className="p-4 bg-white space-y-2">
            <p className="text-xs font-bold text-slate-800 tabular-nums">
              #{mod.sl} • {mod.feature}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              {mod.actions.map((action) => {
                const checked = Boolean(permissions[mod.sl]?.[action]);
                return (
                  <label
                    key={action}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleTogglePermission(mod.sl, action)}
                      className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                    />
                    <span>{action}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Reset & Save Buttons */}
      <div className="px-4 sm:px-6 py-5 bg-white border-t border-slate-300 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="btn btn-sm h-8 min-h-8 px-6 rounded-md border border-rose-500 bg-white hover:bg-rose-50 text-rose-600 text-xs font-medium"
        >
          Reset
        </button>

        <button
          type="submit"
          style={{
            backgroundColor: "var(--primary)",
            borderColor: "var(--primary)",
          }}
          className="btn btn-sm h-8 min-h-8 px-6 rounded-md border text-white text-xs font-semibold shadow-2xs hover:opacity-95"
        >
          Save
        </button>
      </div>
    </motion.form>
  );
}