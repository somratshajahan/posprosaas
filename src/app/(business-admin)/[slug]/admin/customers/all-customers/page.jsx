"use client";

import { formatMoney, getCurrencySymbol } from "@/lib/locale-context";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiPlus,
  FiMoreVertical,
  FiEdit2,
  FiTrash2,
  FiX,
  FiUserPlus,
} from "react-icons/fi";
import { customersApi } from "@/lib/api";

const AVATAR_OPTIONS = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&h=120&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&h=120&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&h=120&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&h=120&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=120&h=120&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120&h=120&fit=crop&crop=faces",
];

const INITIAL_CUSTOMERS = [
  {
    id: 1,
    image: AVATAR_OPTIONS[0],
    name: "Abdul Kader",
    email: "abdul@mail.com",
    type: "Wholesaler",
    phone: "01899887766",
    due: 2300,
  },
  {
    id: 2,
    image: AVATAR_OPTIONS[1],
    name: "Samiul Haque",
    email: "samiul@mail.com",
    type: "Retailer",
    phone: "01755667788",
    due: 2000,
  },
  {
    id: 3,
    image: AVATAR_OPTIONS[2],
    name: "Fahim Rahman",
    email: "fahim@mail.com",
    type: "Dealer",
    phone: "01522223333",
    due: 0,
  },
  {
    id: 4,
    image: AVATAR_OPTIONS[3],
    name: "Nipa Islam",
    email: "nipa@mail.com",
    type: "Wholesaler",
    phone: "01911223344",
    due: 2500,
  },
  {
    id: 5,
    image: AVATAR_OPTIONS[4],
    name: "Rakib Hasan",
    email: "rakibhasan@mail.com",
    type: "Retailer",
    phone: "01333334444",
    due: 2200,
  },
  {
    id: 6,
    image: AVATAR_OPTIONS[5],
    name: "Mohammad Ali",
    email: "mohammad@mail.com",
    type: "Dealer",
    phone: "01823456789",
    due: 0,
  },
  {
    id: 7,
    image: AVATAR_OPTIONS[6],
    name: "Karim Uddin",
    email: "karim@mail.com",
    type: "Wholesaler",
    phone: "01987654321",
    due: 2000,
  },
  {
    id: 8,
    image: AVATAR_OPTIONS[7],
    name: "Aminul Hoque",
    email: "aminul@mail.com",
    type: "Retailer",
    phone: "01745612345",
    due: 0,
  },
  {
    id: 9,
    image: AVATAR_OPTIONS[8],
    name: "John Doe",
    email: "johndoe@gmail.com",
    type: "Dealer",
    phone: "01564654666",
    due: 0,
  },
];

const formatCurrency = (val) => {
  const safe = Number.isFinite(Number(val)) ? Number(val) : 0;
  return formatMoney(safe, { minimumFractionDigits: 0, maximumFractionDigits: 3 });
};

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function CustomerListPage() {
  const [customers, setCustomers] = useState(() => INITIAL_CUSTOMERS.slice(0, 0));
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [selectedIds, setSelectedIds] = useState([]);
  const [notice, setNotice] = useState("");
  const [savingCustomer, setSavingCustomer] = useState(false);

  useEffect(() => {
    let active = true;
    customersApi.list({ limit: 1000 })
      .then((result) => {
        if (active) {
          setCustomers((result.customers || []).map((customer) => ({
            ...customer,
            id: String(customer._id),
            due: Number(customer.due) || 0,
            image: customer.image || AVATAR_OPTIONS[0],
          })));
        }
      })
      .catch((error) => {
        if (active) setNotice(`Could not load customers: ${error.message}`);
      });

    return () => {
      active = false;
    };
  }, []);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    type: "Retailer",
    phone: "",
    due: "0",
    image: AVATAR_OPTIONS[0],
  });

  const filteredCustomers = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [customers, searchText]);

  const visibleCustomers = useMemo(
    () => filteredCustomers.slice(0, pageSize),
    [filteredCustomers, pageSize]
  );

  const allVisibleSelected =
    visibleCustomers.length > 0 &&
    visibleCustomers.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleCustomers.map((row) => row.id));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      name: "",
      email: "",
      type: "Retailer",
      phone: "",
      due: "0",
      image: AVATAR_OPTIONS[0],
    });
    setModalOpen(true);
  };

  const openEditModal = (customer) => {
    setEditingId(customer.id);
    setFormData({
      name: customer.name,
      email: customer.email,
      type: customer.type,
      phone: customer.phone,
      due: String(customer.due),
      image: customer.image || AVATAR_OPTIONS[0],
    });
    setModalOpen(true);
  };

  const handleSaveCustomer = async (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    if (!trimmedName || !trimmedPhone) {
      setNotice("Please provide customer name and phone number.");
      return;
    }

    const parsedDue = Number(formData.due);
    if (!Number.isFinite(parsedDue) || parsedDue < 0) {
      setNotice("Please enter a valid non-negative due amount.");
      return;
    }
    const safeDue = parsedDue;

    setSavingCustomer(true);
    const data = {
      name: trimmedName,
      email: formData.email.trim(),
      type: formData.type,
      phone: trimmedPhone,
      image: formData.image.trim() || AVATAR_OPTIONS[0],
    };
    if (editingId === null) data.due = safeDue;
    try {
      const result = editingId !== null
        ? await customersApi.update(editingId, data)
        : await customersApi.create(data);
      const customer = {
        ...result.customer,
        id: String(result.customer._id),
        due: Number(result.customer.due) || 0,
      };
      setCustomers((prev) => editingId !== null
        ? prev.map((row) => row.id === editingId ? customer : row)
        : [customer, ...prev]);
      setNotice(`Customer "${trimmedName}" ${editingId !== null ? "updated" : "added"}.`);
      setModalOpen(false);
      setEditingId(null);
    } catch (error) {
      setNotice(`Could not save customer: ${error.message}`);
    } finally {
      setSavingCustomer(false);
    }
  };

  const handleDelete = async (id, name) => {
    try {
      await customersApi.delete(id);
      setCustomers((prev) => prev.filter((customer) => customer.id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      setNotice(`Customer "${name}" removed.`);
    } catch (error) {
      setNotice(`Could not delete customer: ${error.message}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Customer List
        </h1>

        <button
          type="button"
          onClick={openAddModal}
          style={{
            backgroundColor: "var(--primary)",
            borderColor: "var(--primary)",
          }}
          className="btn btn-sm border text-white rounded-md gap-1.5 w-full sm:w-auto font-semibold"
        >
          <FiPlus className="text-sm stroke-[2.5]" />
          <span>Add new Customer</span>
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

      {/* Filter & Search Toolbar */}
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
              aria-label="Search customers"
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

        {selectedIds.length > 0 && (
          <span style={{ color: "var(--primary)" }} className="font-semibold">
            {selectedIds.length} selected
          </span>
        )}
      </div>

      {/* Tablet & Desktop Table View */}
      <div className="hidden md:block overflow-x-auto border-t border-slate-200">
        <table className="table table-sm w-full">
          <thead>
            <tr className="bg-slate-100/80 text-slate-800 border-b border-slate-200 text-xs font-semibold">
              <th className="py-3 pl-4 w-11 text-center">
                <input
                  type="checkbox"
                  aria-label="Select all customers"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-300"
                />
              </th>
              <th className="py-3 w-14 text-center">SL.</th>
              <th className="py-3 w-20 text-center">Image</th>
              <th className="py-3 text-center">Name</th>
              <th className="py-3 text-center">Email</th>
              <th className="py-3 text-center">Type</th>
              <th className="py-3 text-center">Phone</th>
              <th className="py-3 text-center">Due</th>
              <th className="py-3 pr-4 w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleCustomers.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-10 text-center text-xs text-slate-400"
                >
                  No customers found.
                </td>
              </tr>
            ) : (
              visibleCustomers.map((customer, index) => (
                <tr
                  key={customer.id}
                  className="hover:bg-slate-50/75 transition-colors"
                >
                  <td className="py-3 pl-4 text-center">
                    <input
                      type="checkbox"
                      aria-label={`Select ${customer.name}`}
                      checked={selectedIds.includes(customer.id)}
                      onChange={() => toggleRowSelect(customer.id)}
                      className="checkbox checkbox-xs rounded border-slate-300"
                    />
                  </td>
                  <td className="py-3 text-center font-medium text-slate-600 tabular-nums">
                    {index + 1}
                  </td>
                  <td className="py-3 text-center">
                    <div className="inline-flex items-center justify-center w-8 h-8 rounded-md overflow-hidden border border-slate-200 bg-slate-100 mx-auto">
                      <img
                        src={customer.image}
                        alt={customer.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </td>
                  <td className="py-3 text-center font-medium text-slate-800 whitespace-nowrap">
                    {customer.name}
                  </td>
                  <td className="py-3 text-center text-slate-600 whitespace-nowrap">
                    {customer.email}
                  </td>
                  <td className="py-3 text-center text-slate-700 whitespace-nowrap">
                    {customer.type}
                  </td>
                  <td className="py-3 text-center text-slate-700 tabular-nums whitespace-nowrap">
                    {customer.phone}
                  </td>
                  <td className="py-3 text-center font-medium text-rose-600 tabular-nums whitespace-nowrap">
                    {formatCurrency(customer.due)}
                  </td>
                  <td className="py-3 pr-4 text-center">
                    <div className="dropdown dropdown-end">
                      <button
                        type="button"
                        tabIndex={0}
                        aria-label={`Actions for ${customer.name}`}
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
                            onClick={() => openEditModal(customer)}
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
                              handleDelete(customer.id, customer.name)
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

      {/* Mobile Card List View (< md) */}
      <div className="md:hidden divide-y divide-slate-200 border-t border-slate-200">
        {visibleCustomers.length === 0 ? (
          <div className="py-10 px-4 text-center text-xs text-slate-400">
            No customers found.
          </div>
        ) : (
          visibleCustomers.map((customer, index) => (
            <div key={customer.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select ${customer.name}`}
                    checked={selectedIds.includes(customer.id)}
                    onChange={() => toggleRowSelect(customer.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 shrink-0"
                  />
                  <img
                    src={customer.image}
                    alt={customer.name}
                    className="w-9 h-9 rounded-md object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {customer.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {customer.type} • {customer.phone}
                    </p>
                  </div>
                </div>

                <span className="font-bold text-rose-600 tabular-nums shrink-0">
                  {formatCurrency(customer.due)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-slate-600">
                <span className="truncate">{customer.email}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(customer)}
                    className="btn btn-xs border border-slate-300 bg-white rounded-md"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(customer.id, customer.name)}
                    className="btn btn-xs btn-ghost text-rose-600 rounded-md"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Bottom Summary Footer */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Showing{" "}
          <strong className="text-slate-800">{visibleCustomers.length}</strong>{" "}
          of{" "}
          <strong className="text-slate-800">
            {filteredCustomers.length}
          </strong>{" "}
          entries
        </span>
      </div>

      {/* Add / Edit Customer Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />

            <motion.form
              onSubmit={handleSaveCustomer}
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
                  <FiUserPlus className="text-sm" />
                  <h2 className="text-sm font-bold">
                    {editingId !== null ? "Edit Customer" : "Add New Customer"}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-ghost btn-xs btn-square"
                >
                  <FiX className="text-sm" />
                </button>
              </div>

              <div className="p-4 space-y-3 text-slate-700">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Customer full name"
                    className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Phone <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                      placeholder="017XXXXXXXX"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Type
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          type: e.target.value,
                        }))
                      }
                      className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    >
                      <option value="Wholesaler">Wholesaler</option>
                      <option value="Retailer">Retailer</option>
                      <option value="Dealer">Dealer</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      placeholder="customer@mail.com"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Due Amount ({getCurrencySymbol()})
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      readOnly
                      value={formData.due}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          due: e.target.value,
                        }))
                      }
                      placeholder="0"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Image URL
                  </label>
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        image: e.target.value,
                      }))
                    }
                    placeholder="https://..."
                    className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="btn btn-sm border border-slate-300 bg-white rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingCustomer}
                    style={{ backgroundColor: "var(--primary)" }}
                    className="btn btn-sm border-0 text-white rounded-md px-4 font-semibold disabled:opacity-60"
                  >
                    {savingCustomer ? "Saving..." : editingId !== null ? "Update" : "Save"}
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
