"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  FiSearch,
  FiPlus,
  FiMoreVertical,
  FiEdit2,
  FiTrash2,
} from "react-icons/fi";

const FEATURE_OPTIONS = [
  "Dashboard",
  "Sales",
  "Sales Return",
  "Purchases",
  "Purchase Return",
  "Products",
  "Stock List",
  "Customers",
  "Suppliers",
  "Incomes",
  "Expenses",
  "Due Collection",
  "HRM",
  "Reports",
  "Notifications",
  "Settings",
];

const INITIAL_ROLES = [
  {
    id: 1,
    name: "Foysal Ahmed Sagor",
    features: FEATURE_OPTIONS.slice(0, 16),
  },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function RoleAndPermissionPage() {
  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [notice, setNotice] = useState("");

  // Inline Add / Edit Form State (No Modal)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [roleName, setRoleName] = useState("");
  const [selectedFeatures, setSelectedFeatures] = useState(
    FEATURE_OPTIONS.slice(0, 16)
  );

  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        String(item.features.length).includes(q)
    );
  }, [roles, searchText]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const allVisibleSelected = useMemo(() => {
    if (visibleRows.length === 0) return false;
    return visibleRows.every((row) => selectedIds.includes(row.id));
  }, [visibleRows, selectedIds]);

  const handleToggleSelectAll = (checked) => {
    if (checked) {
      const merged = new Set([
        ...selectedIds,
        ...visibleRows.map((row) => row.id),
      ]);
      setSelectedIds(Array.from(merged));
    } else {
      const visibleSet = new Set(visibleRows.map((row) => row.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    }
  };

  const handleToggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleOpenAddForm = () => {
    setEditingRoleId(null);
    setRoleName("");
    setSelectedFeatures(FEATURE_OPTIONS.slice(0, 8));
    setIsFormOpen(true);
    setOpenMenuId(null);
    setNotice("");
  };

  const handleOpenEditForm = (role) => {
    setEditingRoleId(role.id);
    setRoleName(role.name);
    setSelectedFeatures(role.features || []);
    setIsFormOpen(true);
    setOpenMenuId(null);
    setNotice("");
  };

  const handleToggleFeature = (feature) => {
    setSelectedFeatures((prev) =>
      prev.includes(feature)
        ? prev.filter((item) => item !== feature)
        : [...prev, feature]
    );
  };

  const handleSaveRole = (e) => {
    e.preventDefault();
    const trimmedName = roleName.trim();
    if (!trimmedName) {
      setNotice("Please enter a role or user name.");
      return;
    }

    if (editingRoleId !== null) {
      setRoles((prev) =>
        prev.map((item) =>
          item.id === editingRoleId
            ? { ...item, name: trimmedName, features: selectedFeatures }
            : item
        )
      );
      setNotice(`Role "${trimmedName}" updated.`);
    } else {
      const nextId =
        roles.length > 0 ? Math.max(...roles.map((r) => r.id)) + 1 : 1;
      setRoles((prev) => [
        ...prev,
        { id: nextId, name: trimmedName, features: selectedFeatures },
      ]);
      setNotice(`Role "${trimmedName}" added.`);
    }

    setIsFormOpen(false);
    setEditingRoleId(null);
    setRoleName("");
  };

  const handleDeleteRole = (id) => {
    setRoles((prev) => prev.filter((item) => item.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setOpenMenuId(null);
    setNotice("Role deleted.");
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    setRoles((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
    setSelectedIds([]);
    setNotice("Selected roles deleted.");
  };

  return (
    <motion.div
      ref={menuRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-white border-b border-slate-300 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <h1 className="text-sm sm:text-base font-bold text-slate-900">
            Role & Permission
          </h1>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleDeleteSelected}
              className="btn btn-xs h-7 min-h-7 px-2.5 rounded-md border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-600 gap-1"
            >
              <FiTrash2 className="text-xs" />
              <span>Delete ({selectedIds.length})</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleOpenAddForm}
          style={{
            backgroundColor: "var(--primary)",
            borderColor: "var(--primary)",
          }}
          className="btn btn-sm h-8 min-h-8 px-3.5 rounded-md border text-white text-xs font-semibold gap-1.5 shadow-2xs hover:opacity-95"
        >
          <FiPlus className="text-sm" />
          <span>Add Role</span>
        </button>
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

      {/* Inline Add / Edit Role Panel (No Modal) */}
      {isFormOpen && (
        <form
          onSubmit={handleSaveRole}
          className="mx-4 sm:mx-5 mt-4 p-4 sm:p-5 rounded-xl border border-slate-300 bg-slate-50/70 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
            <h2 className="text-xs sm:text-sm font-bold text-slate-900">
              {editingRoleId !== null ? "Edit Role & Features" : "Add New Role"}
            </h2>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="btn btn-ghost btn-xs text-slate-600"
            >
              Cancel
            </button>
          </div>

          <div className="max-w-md">
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Role / User Name
            </label>
            <input
              type="text"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              placeholder="Enter role or user name..."
              className={`input input-bordered h-9 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">
                Features ({selectedFeatures.length}/{FEATURE_OPTIONS.length})
              </span>
              <div className="flex items-center gap-3 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSelectedFeatures(FEATURE_OPTIONS)}
                  style={{ color: "var(--primary)" }}
                  className="font-semibold hover:underline cursor-pointer"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFeatures([])}
                  className="text-slate-500 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 pt-1">
              {FEATURE_OPTIONS.map((feature) => {
                const checked = selectedFeatures.includes(feature);
                return (
                  <label
                    key={feature}
                    className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none bg-white border border-slate-200 rounded-md px-2.5 py-1.5"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleFeature(feature)}
                      className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                    />
                    <span className="truncate">{feature}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="pt-1 flex items-center gap-2">
            <button
              type="submit"
              style={{
                backgroundColor: "var(--primary)",
                borderColor: "var(--primary)",
              }}
              className="btn btn-sm h-8 min-h-8 px-4 rounded-md border text-white text-xs font-semibold"
            >
              {editingRoleId !== null ? "Update Role" : "Save Role"}
            </button>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="btn btn-sm h-8 min-h-8 px-3.5 rounded-md border border-slate-300 bg-white text-slate-700 text-xs font-medium"
            >
              Close
            </button>
          </div>
        </form>
      )}

      {/* Filter Toolbar */}
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-600">Show</span>
            <select
              aria-label="Show entries"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className={`select select-bordered select-sm h-9 min-h-9 w-20 rounded-md bg-white text-xs text-slate-700 font-medium ${INPUT_BORDER}`}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="flex items-stretch flex-1 sm:w-64 min-w-0">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search..."
              aria-label="Search roles"
              className={`input input-bordered h-9 flex-1 min-w-0 rounded-l-md rounded-r-none border-r-0 bg-white text-xs text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
            <button
              type="button"
              aria-label="Search"
              style={{ backgroundColor: "var(--primary)" }}
              className="w-9 h-9 rounded-r-md flex items-center justify-center text-white hover:opacity-95 transition cursor-pointer shrink-0"
            >
              <FiSearch className="text-sm" />
            </button>
          </div>
        </div>
      </div>

      {/* Tablet & Desktop Table View */}
      <div className="hidden md:block overflow-x-auto border-t border-slate-300">
        <table className="table table-sm w-full border-collapse">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-300 text-xs font-semibold">
              <th className="py-3 pl-4 w-12 text-center border-r border-slate-200">
                <input
                  type="checkbox"
                  aria-label="Select all visible roles"
                  checked={allVisibleSelected}
                  onChange={(e) => handleToggleSelectAll(e.target.checked)}
                  className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                />
              </th>
              <th className="py-3 w-16 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Name
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Features
              </th>
              <th className="py-3 pr-4 w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No roles found.
                </td>
              </tr>
            ) : (
              visibleRows.map((item, index) => {
                const isChecked = selectedIds.includes(item.id);
                const isMenuOpen = openMenuId === item.id;
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 pl-4 text-center border-r border-slate-200">
                      <input
                        type="checkbox"
                        aria-label={`Select ${item.name}`}
                        checked={isChecked}
                        onChange={() => handleToggleRowSelect(item.id)}
                        className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                      />
                    </td>
                    <td className="py-3.5 text-center font-medium text-slate-700 tabular-nums border-r border-slate-200">
                      {index + 1}
                    </td>
                    <td className="py-3.5 text-center font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                      {item.name}
                    </td>
                    <td className="py-3.5 text-center font-medium text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {item.features.length}
                    </td>
                    <td className="py-3.5 pr-4 text-center relative">
                      <button
                        type="button"
                        aria-label={`Actions for ${item.name}`}
                        onClick={() =>
                          setOpenMenuId((prev) =>
                            prev === item.id ? null : item.id
                          )
                        }
                        className="btn btn-ghost btn-xs btn-square text-slate-700 hover:bg-slate-100"
                      >
                        <FiMoreVertical className="text-sm" />
                      </button>

                      {isMenuOpen && (
                        <div className="absolute right-6 top-10 z-30 w-32 rounded-lg border border-slate-300 bg-white shadow-lg py-1 text-left">
                          <button
                            type="button"
                            onClick={() => handleOpenEditForm(item)}
                            className="w-full px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                          >
                            <FiEdit2 className="text-xs text-slate-500" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRole(item.id)}
                            className="w-full px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                          >
                            <FiTrash2 className="text-xs" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (< md) */}
      <div className="md:hidden divide-y divide-slate-200 border-t border-slate-300">
        {visibleRows.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            No roles found.
          </div>
        ) : (
          visibleRows.map((item, index) => {
            const isChecked = selectedIds.includes(item.id);
            return (
              <div key={item.id} className="p-4 bg-white space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      aria-label={`Select ${item.name}`}
                      checked={isChecked}
                      onChange={() => handleToggleRowSelect(item.id)}
                      className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white] mt-0.5 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-800 truncate">
                        #{index + 1} • {item.name}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        Features: {item.features.length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-1.5 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEditForm(item)}
                    className="btn btn-xs border border-slate-300 bg-white rounded-md gap-1"
                  >
                    <FiEdit2 className="text-xs" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRole(item.id)}
                    className="btn btn-xs border border-rose-300 bg-rose-50 text-rose-600 rounded-md gap-1"
                  >
                    <FiTrash2 className="text-xs" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Summary Footer */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50/80 border-t border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Showing{" "}
          <strong className="text-slate-800">{visibleRows.length}</strong> of{" "}
          <strong className="text-slate-800">{filteredRows.length}</strong>{" "}
          entries
        </span>
        <span className="font-semibold text-slate-800 tabular-nums">
          Total Roles:{" "}
          <span style={{ color: "var(--primary)" }}>
            {filteredRows.length}
          </span>
        </span>
      </div>
    </motion.div>
  );
}