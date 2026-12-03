"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiPlus,
  FiMoreVertical,
  FiEdit2,
  FiTrash2,
  FiX,
  FiPercent,
  FiLayers,
} from "react-icons/fi";

const INITIAL_TAXES = [
  { id: 1, name: "VAT 7.5%", rate: 7.5, status: true },
  { id: 2, name: "VAT 10%", rate: 10, status: true },
  { id: 3, name: "Sales Tax 12%", rate: 12, status: true },
  { id: 4, name: "Service Tax 15%", rate: 15, status: true },
  { id: 5, name: "Import Tax 18%", rate: 18, status: true },
  { id: 6, name: "Luxury Tax 25%", rate: 25, status: true },
  { id: 7, name: "VAT 5%", rate: 5, status: false },
];

const INITIAL_TAX_GROUPS = [
  {
    id: 1,
    name: "Standard Tax Group",
    rate: 20,
    subTaxes: ["VAT 5%", "Service Tax 15%"],
    status: true,
  },
  {
    id: 2,
    name: "Premium Tax Group",
    rate: 35,
    subTaxes: ["VAT 10%", "Luxury Tax 25%"],
    status: true,
  },
  {
    id: 3,
    name: "Import Duty Group",
    rate: 30,
    subTaxes: ["Sales Tax 12%", "Import Tax 18%"],
    status: true,
  },
];

const formatPercent = (val) => {
  const safe = Number.isFinite(Number(val)) ? Number(val) : 0;
  return `${safe}%`;
};

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function TaxListPage() {
  const [taxes, setTaxes] = useState(INITIAL_TAXES);
  const [taxGroups, setTaxGroups] = useState(INITIAL_TAX_GROUPS);

  const [taxSearch, setTaxSearch] = useState("");
  const [groupSearch, setGroupSearch] = useState("");
  const [selectedTaxIds, setSelectedTaxIds] = useState([]);
  const [notice, setNotice] = useState("");

  // Tax Modal State
  const [taxModalOpen, setTaxModalOpen] = useState(false);
  const [editingTaxId, setEditingTaxId] = useState(null);
  const [taxForm, setTaxForm] = useState({
    name: "",
    rate: "",
    status: true,
  });

  // Tax Group Modal State
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [groupForm, setGroupForm] = useState({
    name: "",
    selectedSubTaxes: [],
    customRate: "",
    status: true,
  });

  const filteredTaxes = useMemo(() => {
    const q = taxSearch.trim().toLowerCase();
    if (!q) return taxes;
    return taxes.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        formatPercent(t.rate).toLowerCase().includes(q)
    );
  }, [taxes, taxSearch]);

  const filteredGroups = useMemo(() => {
    const q = groupSearch.trim().toLowerCase();
    if (!q) return taxGroups;
    return taxGroups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        formatPercent(g.rate).toLowerCase().includes(q) ||
        g.subTaxes.join(", ").toLowerCase().includes(q)
    );
  }, [taxGroups, groupSearch]);

  const allTaxesSelected =
    filteredTaxes.length > 0 &&
    filteredTaxes.every((row) => selectedTaxIds.includes(row.id));

  const toggleSelectAllTaxes = () => {
    if (allTaxesSelected) {
      setSelectedTaxIds([]);
    } else {
      setSelectedTaxIds(filteredTaxes.map((row) => row.id));
    }
  };

  const toggleTaxRowSelect = (id) => {
    setSelectedTaxIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleTaxStatus = (id) => {
    setTaxes((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextStatus = !t.status;
        setNotice(
          `Tax "${t.name}" set to ${nextStatus ? "Active" : "Inactive"}.`
        );
        return { ...t, status: nextStatus };
      })
    );
  };

  const openAddTaxModal = () => {
    setEditingTaxId(null);
    setTaxForm({ name: "", rate: "", status: true });
    setTaxModalOpen(true);
  };

  const openEditTaxModal = (tax) => {
    setEditingTaxId(tax.id);
    setTaxForm({
      name: tax.name,
      rate: String(tax.rate),
      status: tax.status,
    });
    setTaxModalOpen(true);
  };

  const handleSaveTax = (e) => {
    e.preventDefault();
    const trimmedName = taxForm.name.trim();
    const numericRate = Number(taxForm.rate);

    if (!trimmedName || !Number.isFinite(numericRate) || numericRate < 0) {
      setNotice("Please enter a valid tax name and rate.");
      return;
    }

    if (editingTaxId !== null) {
      setTaxes((prev) =>
        prev.map((t) =>
          t.id === editingTaxId
            ? { ...t, name: trimmedName, rate: numericRate, status: taxForm.status }
            : t
        )
      );
      setNotice(`Tax "${trimmedName}" updated.`);
    } else {
      const nextId = taxes.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      setTaxes((prev) => [
        {
          id: nextId,
          name: trimmedName,
          rate: numericRate,
          status: taxForm.status,
        },
        ...prev,
      ]);
      setNotice(`Tax "${trimmedName}" added.`);
    }

    setTaxModalOpen(false);
    setEditingTaxId(null);
  };

  const handleDeleteTax = (id, name) => {
    setTaxes((prev) => prev.filter((t) => t.id !== id));
    setSelectedTaxIds((prev) => prev.filter((item) => item !== id));
    setNotice(`Tax "${name}" deleted.`);
  };

  // Tax Group Handlers
  const handleToggleGroupStatus = (id) => {
    setTaxGroups((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const nextStatus = !g.status;
        setNotice(
          `Tax group "${g.name}" set to ${
            nextStatus ? "Active" : "Inactive"
          }.`
        );
        return { ...g, status: nextStatus };
      })
    );
  };

  const openAddGroupModal = () => {
    setEditingGroupId(null);
    setGroupForm({
      name: "",
      selectedSubTaxes: [],
      customRate: "",
      status: true,
    });
    setGroupModalOpen(true);
  };

  const openEditGroupModal = (group) => {
    setEditingGroupId(group.id);
    setGroupForm({
      name: group.name,
      selectedSubTaxes: [...group.subTaxes],
      customRate: String(group.rate),
      status: group.status,
    });
    setGroupModalOpen(true);
  };

  const toggleSubTaxInGroup = (taxName) => {
    setGroupForm((prev) => {
      const exists = prev.selectedSubTaxes.includes(taxName);
      const nextSubTaxes = exists
        ? prev.selectedSubTaxes.filter((item) => item !== taxName)
        : [...prev.selectedSubTaxes, taxName];

      const calculatedSum = nextSubTaxes.reduce((sum, name) => {
        const found = taxes.find((t) => t.name === name);
        return sum + (found ? Number(found.rate) || 0 : 0);
      }, 0);

      return {
        ...prev,
        selectedSubTaxes: nextSubTaxes,
        customRate: nextSubTaxes.length > 0 ? String(calculatedSum) : "",
      };
    });
  };

  const handleSaveGroup = (e) => {
    e.preventDefault();
    const trimmedName = groupForm.name.trim();
    if (!trimmedName) {
      setNotice("Please enter a tax group name.");
      return;
    }

    const calculatedRate = groupForm.selectedSubTaxes.reduce((sum, name) => {
      const found = taxes.find((t) => t.name === name);
      return sum + (found ? Number(found.rate) || 0 : 0);
    }, 0);

    const finalRate =
      groupForm.customRate !== "" && Number.isFinite(Number(groupForm.customRate))
        ? Number(groupForm.customRate)
        : calculatedRate;

    const finalSubTaxes =
      groupForm.selectedSubTaxes.length > 0
        ? groupForm.selectedSubTaxes
        : ["General Tax"];

    if (editingGroupId !== null) {
      setTaxGroups((prev) =>
        prev.map((g) =>
          g.id === editingGroupId
            ? {
                ...g,
                name: trimmedName,
                rate: finalRate,
                subTaxes: finalSubTaxes,
                status: groupForm.status,
              }
            : g
        )
      );
      setNotice(`Tax group "${trimmedName}" updated.`);
    } else {
      const nextId =
        taxGroups.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      setTaxGroups((prev) => [
        {
          id: nextId,
          name: trimmedName,
          rate: finalRate,
          subTaxes: finalSubTaxes,
          status: groupForm.status,
        },
        ...prev,
      ]);
      setNotice(`Tax group "${trimmedName}" added.`);
    }

    setGroupModalOpen(false);
    setEditingGroupId(null);
  };

  const handleDeleteGroup = (id, name) => {
    setTaxGroups((prev) => prev.filter((g) => g.id !== id));
    setNotice(`Tax group "${name}" deleted.`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full space-y-4 text-xs"
    >
      {notice && (
        <div
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
            borderColor: "var(--secondary)",
          }}
          className="px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2"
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

      {/* Section 1: Tax List */}
      <section className="bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <h1 className="text-sm sm:text-base font-bold text-slate-800">
            Tax List
          </h1>

          <button
            type="button"
            onClick={openAddTaxModal}
            style={{
              backgroundColor: "var(--primary)",
              borderColor: "var(--primary)",
            }}
            className="btn btn-sm border text-white rounded-md gap-1.5 w-full sm:w-auto font-semibold"
          >
            <FiPlus className="text-sm stroke-[2.5]" />
            <span>Add New Tax</span>
          </button>
        </div>

        {/* Search Toolbar */}
        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-stretch w-full sm:w-64 min-w-0">
            <input
              type="text"
              value={taxSearch}
              onChange={(e) => setTaxSearch(e.target.value)}
              placeholder="Search..."
              aria-label="Search tax list"
              className={`input input-bordered h-9 flex-1 min-w-0 rounded-l-md rounded-r-none border-r-0 bg-white text-xs text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
            <button
              type="button"
              aria-label="Search tax"
              style={{ backgroundColor: "var(--primary)" }}
              className="w-9 h-9 rounded-r-md flex items-center justify-center text-white hover:opacity-95 transition cursor-pointer shrink-0"
            >
              <FiSearch className="text-sm" />
            </button>
          </div>

          {selectedTaxIds.length > 0 && (
            <span style={{ color: "var(--primary)" }} className="font-semibold">
              {selectedTaxIds.length} selected
            </span>
          )}
        </div>

        {/* Tax List Desktop & Tablet Table */}
        <div className="hidden md:block overflow-x-auto border-t border-slate-300">
          <table className="table table-sm w-full border-collapse">
            <thead>
              <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-300 text-xs font-semibold">
                <th className="py-3 pl-4 w-11 text-center border-r border-slate-200">
                  <input
                    type="checkbox"
                    aria-label="Select all taxes"
                    checked={allTaxesSelected}
                    onChange={toggleSelectAllTaxes}
                    className="checkbox checkbox-xs rounded border-slate-300"
                  />
                </th>
                <th className="py-3 w-16 text-center border-r border-slate-200">
                  SL.
                </th>
                <th className="py-3 text-center border-r border-slate-200">
                  Name
                </th>
                <th className="py-3 text-center border-r border-slate-200">
                  Tax Rate
                </th>
                <th className="py-3 w-36 text-center border-r border-slate-200">
                  Status
                </th>
                <th className="py-3 pr-4 w-24 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
              {filteredTaxes.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-xs text-slate-400"
                  >
                    No taxes found.
                  </td>
                </tr>
              ) : (
                filteredTaxes.map((tax, index) => (
                  <tr
                    key={tax.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 pl-4 text-center border-r border-slate-200">
                      <input
                        type="checkbox"
                        aria-label={`Select ${tax.name}`}
                        checked={selectedTaxIds.includes(tax.id)}
                        onChange={() => toggleTaxRowSelect(tax.id)}
                        className="checkbox checkbox-xs rounded border-slate-300"
                      />
                    </td>
                    <td className="py-3 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                      {index + 1}
                    </td>
                    <td className="py-3 text-center font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                      {tax.name}
                    </td>
                    <td className="py-3 text-center font-medium text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatPercent(tax.rate)}
                    </td>
                    <td className="py-3 text-center border-r border-slate-200">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={tax.status}
                        aria-label={`Toggle status for ${tax.name}`}
                        onClick={() => handleToggleTaxStatus(tax.id)}
                        style={{
                          backgroundColor: tax.status
                            ? "var(--primary)"
                            : "#CBD5E1",
                        }}
                        className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer"
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-2xs transition-transform ${
                            tax.status ? "translate-x-4.5" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </td>
                    <td className="py-3 pr-4 text-center">
                      <div className="dropdown dropdown-end">
                        <button
                          type="button"
                          tabIndex={0}
                          aria-label={`Actions for ${tax.name}`}
                          className="btn btn-ghost btn-xs btn-square text-slate-600 hover:text-slate-900"
                        >
                          <FiMoreVertical className="text-sm" />
                        </button>
                        <ul
                          tabIndex={0}
                          className="dropdown-content menu menu-xs bg-white rounded-xl shadow-lg border border-slate-200 w-32 p-1.5 z-30 text-slate-700 text-left"
                        >
                          <li>
                            <button
                              type="button"
                              onClick={() => openEditTaxModal(tax)}
                              className="rounded-lg py-1.5"
                            >
                              <FiEdit2 className="text-xs" />
                              <span>Edit</span>
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => handleDeleteTax(tax.id, tax.name)}
                              className="rounded-lg py-1.5 text-rose-600"
                            >
                              <FiTrash2 className="text-xs" />
                              <span>Delete</span>
                            </button>
                          </li>
                        </ul>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Tax List Mobile Cards (< md) */}
        <div className="md:hidden divide-y divide-slate-200 border-t border-slate-300">
          {filteredTaxes.length === 0 ? (
            <div className="py-8 px-4 text-center text-xs text-slate-400">
              No taxes found.
            </div>
          ) : (
            filteredTaxes.map((tax, index) => (
              <div
                key={tax.id}
                className="p-4 bg-white flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select ${tax.name}`}
                    checked={selectedTaxIds.includes(tax.id)}
                    onChange={() => toggleTaxRowSelect(tax.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {tax.name}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-600 tabular-nums">
                      Rate: {formatPercent(tax.rate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={tax.status}
                    aria-label={`Toggle status for ${tax.name}`}
                    onClick={() => handleToggleTaxStatus(tax.id)}
                    style={{
                      backgroundColor: tax.status ? "var(--primary)" : "#CBD5E1",
                    }}
                    className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer shrink-0"
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-2xs transition-transform ${
                        tax.status ? "translate-x-4.5" : "translate-x-1"
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditTaxModal(tax)}
                    className="btn btn-xs border border-slate-300 bg-white rounded-md"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTax(tax.id, tax.name)}
                    className="btn btn-xs btn-ghost text-rose-600 rounded-md"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Section 2: Tax Groups (Combination Of Multiple Taxes) */}
      <section className="bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <h2 className="text-sm sm:text-base font-bold text-slate-800">
            Tax Groups (Combination Of Multiple Taxes)
          </h2>

          <button
            type="button"
            onClick={openAddGroupModal}
            style={{
              backgroundColor: "var(--primary)",
              borderColor: "var(--primary)",
            }}
            className="btn btn-sm border text-white rounded-md gap-1.5 w-full sm:w-auto font-semibold"
          >
            <FiPlus className="text-sm stroke-[2.5]" />
            <span>Add New</span>
          </button>
        </div>

        {/* Group Search Toolbar */}
        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-stretch w-full sm:w-64 min-w-0">
            <input
              type="text"
              value={groupSearch}
              onChange={(e) => setGroupSearch(e.target.value)}
              placeholder="Search..."
              aria-label="Search tax groups"
              className={`input input-bordered h-9 flex-1 min-w-0 rounded-l-md rounded-r-none border-r-0 bg-white text-xs text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
            <button
              type="button"
              aria-label="Search tax group"
              style={{ backgroundColor: "var(--primary)" }}
              className="w-9 h-9 rounded-r-md flex items-center justify-center text-white hover:opacity-95 transition cursor-pointer shrink-0"
            >
              <FiSearch className="text-sm" />
            </button>
          </div>
        </div>

        {/* Tax Groups Desktop & Tablet Table */}
        <div className="hidden md:block overflow-x-auto border-t border-slate-300">
          <table className="table table-sm w-full border-collapse">
            <thead>
              <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-300 text-xs font-semibold">
                <th className="py-3 pl-4 w-16 text-center border-r border-slate-200">
                  SL.
                </th>
                <th className="py-3 text-center border-r border-slate-200">
                  Name
                </th>
                <th className="py-3 text-center border-r border-slate-200">
                  Rate
                </th>
                <th className="py-3 text-center border-r border-slate-200">
                  Sub Taxes
                </th>
                <th className="py-3 w-36 text-center border-r border-slate-200">
                  Status
                </th>
                <th className="py-3 pr-4 w-24 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
              {filteredGroups.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-xs text-slate-400"
                  >
                    No tax groups found.
                  </td>
                </tr>
              ) : (
                filteredGroups.map((group, index) => (
                  <tr
                    key={group.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 pl-4 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                      {index + 1}
                    </td>
                    <td className="py-3 text-center font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                      {group.name}
                    </td>
                    <td className="py-3 text-center font-medium text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatPercent(group.rate)}
                    </td>
                    <td className="py-3 text-center text-slate-700 border-r border-slate-200">
                      {group.subTaxes.join(", ")}
                    </td>
                    <td className="py-3 text-center border-r border-slate-200">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={group.status}
                        aria-label={`Toggle status for ${group.name}`}
                        onClick={() => handleToggleGroupStatus(group.id)}
                        style={{
                          backgroundColor: group.status
                            ? "var(--primary)"
                            : "#CBD5E1",
                        }}
                        className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer"
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-2xs transition-transform ${
                            group.status ? "translate-x-4.5" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </td>
                    <td className="py-3 pr-4 text-center">
                      <div className="dropdown dropdown-end">
                        <button
                          type="button"
                          tabIndex={0}
                          aria-label={`Actions for ${group.name}`}
                          className="btn btn-ghost btn-xs btn-square text-slate-600 hover:text-slate-900"
                        >
                          <FiMoreVertical className="text-sm" />
                        </button>
                        <ul
                          tabIndex={0}
                          className="dropdown-content menu menu-xs bg-white rounded-xl shadow-lg border border-slate-200 w-32 p-1.5 z-30 text-slate-700 text-left"
                        >
                          <li>
                            <button
                              type="button"
                              onClick={() => openEditGroupModal(group)}
                              className="rounded-lg py-1.5"
                            >
                              <FiEdit2 className="text-xs" />
                              <span>Edit</span>
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteGroup(group.id, group.name)
                              }
                              className="rounded-lg py-1.5 text-rose-600"
                            >
                              <FiTrash2 className="text-xs" />
                              <span>Delete</span>
                            </button>
                          </li>
                        </ul>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Tax Groups Mobile Cards (< md) */}
        <div className="md:hidden divide-y divide-slate-200 border-t border-slate-300">
          {filteredGroups.length === 0 ? (
            <div className="py-8 px-4 text-center text-xs text-slate-400">
              No tax groups found.
            </div>
          ) : (
            filteredGroups.map((group, index) => (
              <div key={group.id} className="p-4 bg-white space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {group.name}
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Rate:{" "}
                      <span className="font-bold tabular-nums">
                        {formatPercent(group.rate)}
                      </span>{" "}
                      • {group.subTaxes.join(", ")}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={group.status}
                    aria-label={`Toggle status for ${group.name}`}
                    onClick={() => handleToggleGroupStatus(group.id)}
                    style={{
                      backgroundColor: group.status
                        ? "var(--primary)"
                        : "#CBD5E1",
                    }}
                    className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer shrink-0"
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-2xs transition-transform ${
                        group.status ? "translate-x-4.5" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => openEditGroupModal(group)}
                    className="btn btn-xs border border-slate-300 bg-white rounded-md gap-1"
                  >
                    <FiEdit2 className="text-[11px]" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteGroup(group.id, group.name)}
                    className="btn btn-xs btn-ghost text-rose-600 rounded-md gap-1"
                  >
                    <FiTrash2 className="text-[11px]" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Add / Edit Tax Modal */}
      <AnimatePresence>
        {taxModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTaxModalOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />

            <motion.form
              onSubmit={handleSaveTax}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              <div
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="px-4 py-3 flex items-center justify-between border-b border-slate-200/70"
              >
                <div className="flex items-center gap-2">
                  <FiPercent className="text-sm" />
                  <h3 className="text-sm font-bold">
                    {editingTaxId !== null ? "Edit Tax" : "Add New Tax"}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setTaxModalOpen(false)}
                  className="btn btn-ghost btn-xs btn-square"
                >
                  <FiX className="text-sm" />
                </button>
              </div>

              <div className="p-4 space-y-3.5 text-slate-700">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tax Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={taxForm.name}
                    onChange={(e) =>
                      setTaxForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g., VAT 15%"
                    className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tax Rate (%) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={taxForm.rate}
                    onChange={(e) =>
                      setTaxForm((prev) => ({ ...prev, rate: e.target.value }))
                    }
                    placeholder="e.g., 15"
                    className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                  />
                </div>

                <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={taxForm.status}
                    onChange={(e) =>
                      setTaxForm((prev) => ({
                        ...prev,
                        status: e.target.checked,
                      }))
                    }
                    className="checkbox checkbox-xs rounded border-slate-400"
                  />
                  <span>Active Status</span>
                </label>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setTaxModalOpen(false)}
                    className="btn btn-sm border border-slate-300 bg-white rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{ backgroundColor: "var(--primary)" }}
                    className="btn btn-sm border-0 text-white rounded-md px-4 font-semibold"
                  >
                    {editingTaxId !== null ? "Update" : "Save"}
                  </button>
                </div>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Add / Edit Tax Group Modal */}
      <AnimatePresence>
        {groupModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setGroupModalOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />

            <motion.form
              onSubmit={handleSaveGroup}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              <div
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="px-4 py-3 flex items-center justify-between border-b border-slate-200/70"
              >
                <div className="flex items-center gap-2">
                  <FiLayers className="text-sm" />
                  <h3 className="text-sm font-bold">
                    {editingGroupId !== null
                      ? "Edit Tax Group"
                      : "Add New Tax Group"}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setGroupModalOpen(false)}
                  className="btn btn-ghost btn-xs btn-square"
                >
                  <FiX className="text-sm" />
                </button>
              </div>

              <div className="p-4 space-y-3.5 text-slate-700">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Group Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={groupForm.name}
                    onChange={(e) =>
                      setGroupForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g., Standard Tax Group"
                    className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Select Sub Taxes
                  </label>
                  <div className="max-h-36 overflow-y-auto rounded-md border border-slate-300 p-2.5 space-y-1.5 bg-slate-50/50">
                    {taxes.map((t) => {
                      const checked = groupForm.selectedSubTaxes.includes(t.name);
                      return (
                        <label
                          key={t.id}
                          className="flex items-center justify-between gap-2 cursor-pointer py-0.5"
                        >
                          <span className="flex items-center gap-2 text-slate-800">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleSubTaxInGroup(t.name)}
                              className="checkbox checkbox-xs rounded border-slate-400"
                            />
                            <span>{t.name}</span>
                          </span>
                          <span className="font-semibold text-slate-600 tabular-nums">
                            {formatPercent(t.rate)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Combined Rate (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={groupForm.customRate}
                    onChange={(e) =>
                      setGroupForm((prev) => ({
                        ...prev,
                        customRate: e.target.value,
                      }))
                    }
                    placeholder="Auto-calculated from sub taxes"
                    className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                  />
                </div>

                <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={groupForm.status}
                    onChange={(e) =>
                      setGroupForm((prev) => ({
                        ...prev,
                        status: e.target.checked,
                      }))
                    }
                    className="checkbox checkbox-xs rounded border-slate-400"
                  />
                  <span>Active Status</span>
                </label>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setGroupModalOpen(false)}
                    className="btn btn-sm border border-slate-300 bg-white rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{ backgroundColor: "var(--primary)" }}
                    className="btn btn-sm border-0 text-white rounded-md px-4 font-semibold"
                  >
                    {editingGroupId !== null ? "Update" : "Save"}
                  </button>
                </div>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}