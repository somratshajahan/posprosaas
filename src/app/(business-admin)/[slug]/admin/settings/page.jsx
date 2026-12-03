"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiSettings,
  FiBell,
  FiDollarSign,
  FiUserCheck,
  FiCreditCard,
  FiUploadCloud,
  FiInfo,
} from "react-icons/fi";
import Link from "next/link";
import { useParams } from "next/navigation";
import { settingsApi } from "@/lib/api";

const TABS = [
  "All Settings",
  "General",
  "Product",
  "Role & Permission",
  "Currencies",
  "Payment Type",
];

const ALL_SETTINGS_CARDS = [
  {
    id: "general-settings",
    title: "General Settings",
    description: "Configure the basic information of the site.",
    targetTab: "General",
    icon: FiSettings,
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Control and configure the overall notification systems",
    targetTab: "Notifications",
    icon: FiBell,
  },
  {
    id: "currencies",
    title: "Currencies",
    description: "View and update currency settings",
    targetTab: "Currencies",
    icon: FiDollarSign,
  },
  {
    id: "user-role",
    title: "User Role",
    description: "Add new users, assign roles and permissions",
    targetTab: "Role & Permission",
    icon: FiUserCheck,
  },
  {
    id: "payment-type",
    title: "Payment Type",
    description: "Manage payment methods for purchases.",
    targetTab: "Payment Type",
    icon: FiCreditCard,
  },
];

const ADD_PRODUCT_FIELDS = [
  "Product Price",
  "Product Code",
  "Product Stock",
  "Product Unit",
  "Product Brand",
  "Model No",
  "Product Category",
  "Medicine Type",
  "Medicine Details",
  "Box Size",
  "Product Manufacturer",
  "Strength",
  "Generic Name",
  "Product Shelf",
  "Product Image",
  "Low Stock Alert",
  "TAX ID",
  "TAX Type",
  "Exclusive Price",
  "Inclusive Price",
  "Profit Percent",
  "Action",
];

const PURCHASE_SETTINGS_FIELDS = ["Batch No", "Expire Date"];
const SALE_SETTINGS_FIELDS = ["Product-wise Discount"];

const INPUT_CLASS =
  "input input-bordered h-9 w-full rounded-md border border-slate-300 focus:border-[var(--primary)] focus:outline-none bg-white text-xs text-slate-800 placeholder:text-slate-400";

const SELECT_CLASS =
  "select select-bordered select-sm h-9 min-h-9 w-full rounded-md border border-slate-300 focus:border-[var(--primary)] focus:outline-none bg-white text-xs text-slate-800 font-normal";

export default function SettingsPage() {
  const params = useParams();
  const slug = params?.slug;
  const settingsBaseHref = slug
    ? `/${slug}/admin/settings`
    : "/admin/settings";
  const [activeTab, setActiveTab] = useState("All Settings");
  const [notice, setNotice] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    const syncTabFromHash = () => {
      const hash = window.location.hash.slice(1);
      const hashTabs = {
        "all-settings": "All Settings",
        general: "General",
        product: "Product",
      };

      if (hashTabs[hash]) {
        setActiveTab(hashTabs[hash]);
        setNotice("");
      }
    };

    syncTabFromHash();
    window.addEventListener("hashchange", syncTabFromHash);
    return () => window.removeEventListener("hashchange", syncTabFromHash);
  }, []);

  // General Settings State
  const [generalForm, setGeneralForm] = useState({
    businessCategory: "Pharmacy Store",
    companyName: "Acnoo Pharmacy",
    phoneNumber: "01712022529",
    email: "acnoo@gmail.com",
    address: "Dhaka, Bangladesh",
    taxTitle: "GST",
    taxNumber: "1234",
    saleRounding: "None",
    invoiceNote: "",
    invoiceLogoName: "",
    invoiceLogo: "",
  });

  useEffect(() => {
    let active = true;
    settingsApi
      .get()
      .then(({ settings }) => {
        if (!active || !settings) return;
        setGeneralForm((current) => ({
          ...current,
          businessCategory: settings.businessCategory ?? current.businessCategory,
          companyName: settings.companyName ?? current.companyName,
          phoneNumber: settings.phoneNumber ?? current.phoneNumber,
          email: settings.email ?? current.email,
          address: settings.address ?? current.address,
          taxTitle: settings.taxTitle ?? current.taxTitle,
          taxNumber: settings.taxNumber ?? current.taxNumber,
          saleRounding: settings.saleRounding ?? current.saleRounding,
          invoiceNote: settings.invoiceNote ?? current.invoiceNote,
          invoiceLogo: settings.invoiceLogo || "",
          invoiceLogoName: settings.invoiceLogo
            ? settings.invoiceLogo.split("/").pop()
            : "",
        }));
      })
      .catch((error) => {
        if (active) setNotice(`Could not load business settings: ${error.message}`);
      });

    return () => {
      active = false;
    };
  }, []);

  // Product Settings State
  const [checkedAddProduct, setCheckedAddProduct] = useState(() =>
    ADD_PRODUCT_FIELDS.reduce((acc, label) => {
      acc[label] = true;
      return acc;
    }, {})
  );

  const [additionalFieldState, setAdditionalFieldState] = useState({
    mrpEnabled: true,
    mrpValue: "",
    wholesaleEnabled: true,
    wholesaleValue: "",
    dealerEnabled: true,
    dealerValue: "",
    batchNoEnabled: true,
    batchNoValue: "",
    expiryDateEnabled: true,
    expiryDateValue: "",
    mfgDateEnabled: true,
    mfgDateValue: "",
    singleEnabled: true,
    batchEnabled: true,
  });

  const [purchaseChecks, setPurchaseChecks] = useState({
    "Batch No": true,
    "Expire Date": true,
  });

  const [saleChecks, setSaleChecks] = useState({
    "Product-wise Discount": false,
  });

  // Inline Settings States for Notifications, Role, Currency, Payment Type
  const [notificationPrefs, setNotificationPrefs] = useState({
    lowStockAlert: true,
    expiryAlert: true,
    duePaymentAlert: true,
    thresholdStock: "150",
  });

  const [roleConfig, setRoleConfig] = useState({
    selectedRole: "Manager",
    canViewReports: true,
    canManageInventory: true,
    canEditSettings: false,
  });

  const [paymentMethods, setPaymentMethods] = useState({
    cash: true,
    bkash: true,
    bankTransfer: true,
    creditDue: true,
  });

  const allProductSelected = useMemo(() => {
    const addAll = ADD_PRODUCT_FIELDS.every((k) => checkedAddProduct[k]);
    const purAll = PURCHASE_SETTINGS_FIELDS.every((k) => purchaseChecks[k]);
    const saleAll = SALE_SETTINGS_FIELDS.every((k) => saleChecks[k]);
    const addlAll =
      additionalFieldState.mrpEnabled &&
      additionalFieldState.wholesaleEnabled &&
      additionalFieldState.dealerEnabled &&
      additionalFieldState.batchNoEnabled &&
      additionalFieldState.expiryDateEnabled &&
      additionalFieldState.mfgDateEnabled &&
      additionalFieldState.singleEnabled &&
      additionalFieldState.batchEnabled;
    return addAll && purAll && saleAll && addlAll;
  }, [
    checkedAddProduct,
    purchaseChecks,
    saleChecks,
    additionalFieldState,
  ]);

  const handleToggleSelectAllProducts = (checked) => {
    setCheckedAddProduct(
      ADD_PRODUCT_FIELDS.reduce((acc, label) => {
        acc[label] = checked;
        return acc;
      }, {})
    );
    setPurchaseChecks(
      PURCHASE_SETTINGS_FIELDS.reduce((acc, label) => {
        acc[label] = checked;
        return acc;
      }, {})
    );
    setSaleChecks(
      SALE_SETTINGS_FIELDS.reduce((acc, label) => {
        acc[label] = checked;
        return acc;
      }, {})
    );
    setAdditionalFieldState((prev) => ({
      ...prev,
      mrpEnabled: checked,
      wholesaleEnabled: checked,
      dealerEnabled: checked,
      batchNoEnabled: checked,
      expiryDateEnabled: checked,
      mfgDateEnabled: checked,
      singleEnabled: checked,
      batchEnabled: checked,
    }));
  };

  const uploadInvoiceLogo = async (file) => {
    if (!file) return;
    setNotice("");
    try {
      const { url } = await settingsApi.uploadBusinessAsset("invoiceLogo", file);
      setGeneralForm((prev) => ({
        ...prev,
        invoiceLogo: url,
        invoiceLogoName: file.name,
      }));
      setNotice("Invoice logo uploaded successfully.");
    } catch (error) {
      setNotice(`Could not upload invoice logo: ${error.message}`);
    }
  };

  const handleLogoFileChange = async (e) => {
    await uploadInvoiceLogo(e.target.files?.[0]);
  };

  const handleDropLogo = async (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    await uploadInvoiceLogo(file);
  };

  const handleSaveGeneral = async (e) => {
    e.preventDefault();
    setNotice("");
    const settings = { ...generalForm };
    delete settings.invoiceLogoName;
    try {
      await settingsApi.update(settings);
      setNotice("General settings updated successfully.");
    } catch (error) {
      setNotice(`Could not update general settings: ${error.message}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Page Title */}
      <div className="px-4 sm:px-6 pt-4 pb-3 bg-white">
        <h1 className="text-base sm:text-lg font-bold text-slate-900">
          Settings
        </h1>
      </div>

      {/* Top Tabs Bar */}
      <div className="px-4 sm:px-6 border-b border-slate-300 bg-white overflow-x-auto">
        <div className="flex items-center gap-6 sm:gap-8 min-w-max">
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            let href;

            if (tab === "All Settings") href = `${settingsBaseHref}#all-settings`;
            if (tab === "General") href = `${settingsBaseHref}#general`;
            if (tab === "Product") href = `${settingsBaseHref}#product`;
            if (tab === "Role & Permission")
              href = `${settingsBaseHref}/roles`;
            if (tab === "Currencies")
              href = `${settingsBaseHref}/currencies`;
            if (tab === "Payment Type")
              href = `${settingsBaseHref}/payment-types`;

            return (
              <Link
                key={tab}
                href={href}
                onClick={() => {
                  setActiveTab(tab);
                  setNotice("");
                }}
                style={{
                  color: isActive ? "var(--primary)" : undefined,
                  borderBottomColor: isActive
                    ? "var(--primary)"
                    : "transparent",
                }}
                className={`py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  isActive ? "" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Feedback Banner */}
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

      {/* 1. ALL SETTINGS TAB */}
      {activeTab === "All Settings" && (
        <div
          id="all-settings"
          className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5"
        >
          {ALL_SETTINGS_CARDS.map((card) => {
            const IconComponent = card.icon;
            const cardHref =
              card.targetTab === "General"
                ? `${settingsBaseHref}#general`
                : card.targetTab === "Notifications"
                  ? `${settingsBaseHref}/notification`
                  : card.targetTab === "Currencies"
                    ? `${settingsBaseHref}/currencies`
                    : card.targetTab === "Role & Permission"
                      ? `${settingsBaseHref}/roles`
                      : `${settingsBaseHref}/payment-types`;

            return (
              <Link
                key={card.id}
                href={cardHref}
                className="w-full text-left bg-white border border-slate-300 hover:border-slate-400 rounded-xl px-4 py-3.5 flex items-center gap-3.5 transition-all hover:bg-slate-50/40 cursor-pointer group"
              >
                <div
                  style={{
                    backgroundColor: "var(--light)",
                    borderColor: "var(--secondary)",
                    color: "var(--primary)",
                  }}
                  className="w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 transition-transform group-hover:scale-[1.03]"
                >
                  <IconComponent className="text-lg" />
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {card.title}
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
                    {card.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* 2. GENERAL TAB */}
      {activeTab === "General" && (
        <form
          id="general"
          onSubmit={handleSaveGeneral}
        >
          <div className="px-4 sm:px-6 py-4 border-b border-slate-300 bg-white">
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Settings
            </h2>
          </div>

          <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Business Category
              </label>
              <select
                value={generalForm.businessCategory}
                onChange={(e) =>
                  setGeneralForm((prev) => ({
                    ...prev,
                    businessCategory: e.target.value,
                  }))
                }
                className={SELECT_CLASS}
              >
                <option value="Pharmacy Store">Pharmacy Store</option>
                <option value="Retail Shop">Retail Shop</option>
                <option value="Wholesale & Distribution">
                  Wholesale & Distribution
                </option>
                <option value="Supermarket">Supermarket</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Company / Business Name
              </label>
              <input
                type="text"
                value={generalForm.companyName}
                onChange={(e) =>
                  setGeneralForm((prev) => ({
                    ...prev,
                    companyName: e.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Phone Number
              </label>
              <input
                type="text"
                value={generalForm.phoneNumber}
                onChange={(e) =>
                  setGeneralForm((prev) => ({
                    ...prev,
                    phoneNumber: e.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={generalForm.email}
                onChange={(e) =>
                  setGeneralForm((prev) => ({
                    ...prev,
                    email: e.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Address
              </label>
              <input
                type="text"
                value={generalForm.address}
                onChange={(e) =>
                  setGeneralForm((prev) => ({
                    ...prev,
                    address: e.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                TAX/GST Title
              </label>
              <input
                type="text"
                value={generalForm.taxTitle}
                onChange={(e) =>
                  setGeneralForm((prev) => ({
                    ...prev,
                    taxTitle: e.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                TAX/GST Number
              </label>
              <input
                type="text"
                value={generalForm.taxNumber}
                onChange={(e) =>
                  setGeneralForm((prev) => ({
                    ...prev,
                    taxNumber: e.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Sale Rounding Option
              </label>
              <select
                value={generalForm.saleRounding}
                onChange={(e) =>
                  setGeneralForm((prev) => ({
                    ...prev,
                    saleRounding: e.target.value,
                  }))
                }
                className={SELECT_CLASS}
              >
                <option value="None">None</option>
                <option value="Nearest Integer">Nearest Integer</option>
                <option value="Round Up">Round Up</option>
                <option value="Round Down">Round Down</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Invoice Note
              </label>
              <textarea
                rows={3}
                value={generalForm.invoiceNote}
                onChange={(e) =>
                  setGeneralForm((prev) => ({
                    ...prev,
                    invoiceNote: e.target.value,
                  }))
                }
                placeholder="Enter invoice note"
                className="textarea textarea-bordered w-full rounded-md border border-slate-300 focus:border-primary focus:outline-none bg-white text-xs text-slate-800 placeholder:text-slate-400 resize-y min-h-19"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Invoice Logo
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoFileChange}
                className="hidden"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDropLogo}
                className="h-19 w-full rounded-md border border-dashed border-slate-300 hover:border-primary bg-white flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors px-3 text-center"
              >
                <FiUploadCloud className="text-base text-slate-500" />
                <span className="text-[11px] text-slate-500 truncate max-w-full">
                  {generalForm.invoiceLogoName || "Drag & Drop Image"}
                </span>
              </div>
            </div>
          </div>

          <div className="px-4 sm:px-6 pb-6 pt-2 flex justify-center">
            <button
              type="submit"
              style={{
                backgroundColor: "var(--primary)",
                borderColor: "var(--primary)",
              }}
              className="btn btn-sm h-9 min-h-9 px-6 rounded-md border text-white text-xs font-semibold shadow-2xs hover:opacity-95"
            >
              Update
            </button>
          </div>
        </form>
      )}

      {/* 3. PRODUCT TAB */}
      {activeTab === "Product" && (
        <form
          id="product"
          onSubmit={(e) => {
            e.preventDefault();
            setNotice("Product settings updated successfully.");
          }}
        >
          <div className="px-4 sm:px-6 py-4 border-b border-slate-300 bg-white flex items-center justify-between gap-3">
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Product Settings
            </h2>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allProductSelected}
                onChange={(e) => handleToggleSelectAllProducts(e.target.checked)}
                className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
              />
              <span>Select All</span>
            </label>
          </div>

          <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-8 items-start">
            {/* Column 1: Add Product Settings */}
            <div className="space-y-3">
              <div className="pb-2 border-b border-slate-200 flex items-center gap-1.5">
                <h3 className="text-xs font-bold text-slate-900">
                  Add Product Settings
                </h3>
                <FiInfo className="text-slate-400 text-xs shrink-0" />
              </div>

              <div className="space-y-2.5 pt-1">
                {ADD_PRODUCT_FIELDS.map((field) => (
                  <label
                    key={field}
                    className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checkedAddProduct[field])}
                      onChange={(e) =>
                        setCheckedAddProduct((prev) => ({
                          ...prev,
                          [field]: e.target.checked,
                        }))
                      }
                      className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                    />
                    <span>{field}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Column 2: Additional Product Field */}
            <div className="space-y-4">
              <div className="pb-2 border-b border-slate-200 flex items-center gap-1.5">
                <h3 className="text-xs font-bold text-slate-900">
                  Additional Product Field
                </h3>
                <FiInfo className="text-slate-400 text-xs shrink-0" />
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-800">
                  MRP/Price
                </p>

                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none shrink-0">
                    <input
                      type="checkbox"
                      checked={additionalFieldState.mrpEnabled}
                      onChange={(e) =>
                        setAdditionalFieldState((prev) => ({
                          ...prev,
                          mrpEnabled: e.target.checked,
                        }))
                      }
                      className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                    />
                    <span>MRP</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Sale Price"
                    value={additionalFieldState.mrpValue}
                    onChange={(e) =>
                      setAdditionalFieldState((prev) => ({
                        ...prev,
                        mrpValue: e.target.value,
                      }))
                    }
                    className="h-7 w-28 sm:w-32 px-2 rounded border border-slate-300 focus:border-primary focus:outline-none bg-white text-[11px] text-slate-700 placeholder:text-slate-400"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none shrink-0">
                    <input
                      type="checkbox"
                      checked={additionalFieldState.wholesaleEnabled}
                      onChange={(e) =>
                        setAdditionalFieldState((prev) => ({
                          ...prev,
                          wholesaleEnabled: e.target.checked,
                        }))
                      }
                      className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                    />
                    <span>Wholesale Price</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Wholesale Price"
                    value={additionalFieldState.wholesaleValue}
                    onChange={(e) =>
                      setAdditionalFieldState((prev) => ({
                        ...prev,
                        wholesaleValue: e.target.value,
                      }))
                    }
                    className="h-7 w-28 sm:w-32 px-2 rounded border border-slate-300 focus:border-primary focus:outline-none bg-white text-[11px] text-slate-700 placeholder:text-slate-400"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none shrink-0">
                    <input
                      type="checkbox"
                      checked={additionalFieldState.dealerEnabled}
                      onChange={(e) =>
                        setAdditionalFieldState((prev) => ({
                          ...prev,
                          dealerEnabled: e.target.checked,
                        }))
                      }
                      className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                    />
                    <span>Dealer Price</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Dealer Price"
                    value={additionalFieldState.dealerValue}
                    onChange={(e) =>
                      setAdditionalFieldState((prev) => ({
                        ...prev,
                        dealerValue: e.target.value,
                      }))
                    }
                    className="h-7 w-28 sm:w-32 px-2 rounded border border-slate-300 focus:border-primary focus:outline-none bg-white text-[11px] text-slate-700 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <p className="text-xs font-semibold text-slate-800">
                  Batch Tracking
                </p>

                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none shrink-0">
                    <input
                      type="checkbox"
                      checked={additionalFieldState.batchNoEnabled}
                      onChange={(e) =>
                        setAdditionalFieldState((prev) => ({
                          ...prev,
                          batchNoEnabled: e.target.checked,
                        }))
                      }
                      className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                    />
                    <span>Batch No</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Batch No"
                    value={additionalFieldState.batchNoValue}
                    onChange={(e) =>
                      setAdditionalFieldState((prev) => ({
                        ...prev,
                        batchNoValue: e.target.value,
                      }))
                    }
                    className="h-7 w-28 sm:w-32 px-2 rounded border border-slate-300 focus:border-primary focus:outline-none bg-white text-[11px] text-slate-700 placeholder:text-slate-400"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none shrink-0">
                    <input
                      type="checkbox"
                      checked={additionalFieldState.expiryDateEnabled}
                      onChange={(e) =>
                        setAdditionalFieldState((prev) => ({
                          ...prev,
                          expiryDateEnabled: e.target.checked,
                        }))
                      }
                      className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                    />
                    <span>Expiry Date</span>
                  </label>
                  <select
                    value={additionalFieldState.expiryDateValue}
                    onChange={(e) =>
                      setAdditionalFieldState((prev) => ({
                        ...prev,
                        expiryDateValue: e.target.value,
                      }))
                    }
                    className="h-7 w-28 sm:w-32 px-2 rounded border border-slate-300 focus:border-primary focus:outline-none bg-white text-[11px] text-slate-700"
                  >
                    <option value="">Select</option>
                    <option value="Required">Required</option>
                    <option value="Optional">Optional</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none shrink-0">
                    <input
                      type="checkbox"
                      checked={additionalFieldState.mfgDateEnabled}
                      onChange={(e) =>
                        setAdditionalFieldState((prev) => ({
                          ...prev,
                          mfgDateEnabled: e.target.checked,
                        }))
                      }
                      className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                    />
                    <span>Mfg Date</span>
                  </label>
                  <select
                    value={additionalFieldState.mfgDateValue}
                    onChange={(e) =>
                      setAdditionalFieldState((prev) => ({
                        ...prev,
                        mfgDateValue: e.target.value,
                      }))
                    }
                    className="h-7 w-28 sm:w-32 px-2 rounded border border-slate-300 focus:border-primary focus:outline-none bg-white text-[11px] text-slate-700"
                  >
                    <option value="">Select</option>
                    <option value="Required">Required</option>
                    <option value="Optional">Optional</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <p className="text-xs font-semibold text-slate-800">
                  Product Type
                </p>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={additionalFieldState.singleEnabled}
                    onChange={(e) =>
                      setAdditionalFieldState((prev) => ({
                        ...prev,
                        singleEnabled: e.target.checked,
                      }))
                    }
                    className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                  />
                  <span>Single</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={additionalFieldState.batchEnabled}
                    onChange={(e) =>
                      setAdditionalFieldState((prev) => ({
                        ...prev,
                        batchEnabled: e.target.checked,
                      }))
                    }
                    className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                  />
                  <span>Batch</span>
                </label>
              </div>
            </div>

            {/* Column 3: Purchase Settings */}
            <div className="space-y-3">
              <div className="pb-2 border-b border-slate-200 flex items-center gap-1.5">
                <h3 className="text-xs font-bold text-slate-900">
                  Purchase Settings
                </h3>
                <FiInfo className="text-slate-400 text-xs shrink-0" />
              </div>

              <div className="space-y-2.5 pt-1">
                {PURCHASE_SETTINGS_FIELDS.map((item) => (
                  <label
                    key={item}
                    className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(purchaseChecks[item])}
                      onChange={(e) =>
                        setPurchaseChecks((prev) => ({
                          ...prev,
                          [item]: e.target.checked,
                        }))
                      }
                      className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Column 4: Sale Settings */}
            <div className="space-y-3">
              <div className="pb-2 border-b border-slate-200 flex items-center gap-1.5">
                <h3 className="text-xs font-bold text-slate-900">
                  Sale Settings
                </h3>
                <FiInfo className="text-slate-400 text-xs shrink-0" />
              </div>

              <div className="space-y-2.5 pt-1">
                {SALE_SETTINGS_FIELDS.map((item) => (
                  <label
                    key={item}
                    className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(saleChecks[item])}
                      onChange={(e) =>
                        setSaleChecks((prev) => ({
                          ...prev,
                          [item]: e.target.checked,
                        }))
                      }
                      className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="px-4 sm:px-6 pb-6 pt-2 flex justify-center">
            <button
              type="submit"
              style={{
                backgroundColor: "var(--primary)",
                borderColor: "var(--primary)",
              }}
              className="btn btn-sm h-9 min-h-9 px-6 rounded-md border text-white text-xs font-semibold shadow-2xs hover:opacity-95"
            >
              Update
            </button>
          </div>
        </form>
      )}

    

      {/* 4. ROLE & PERMISSION TAB */}
      {activeTab === "Role & Permission" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setNotice("Role & permission settings updated.");
          }}
          className="p-4 sm:p-6 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            <div className="bg-white border border-slate-300 rounded-xl px-4 py-3.5 flex items-center gap-3.5">
              <div
                style={{
                  backgroundColor: "var(--light)",
                  borderColor: "var(--secondary)",
                  color: "var(--primary)",
                }}
                className="w-11 h-11 rounded-lg border flex items-center justify-center shrink-0"
              >
                <FiUserCheck className="text-lg" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  User Role
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
                  Add new users, assign roles and permissions
                </p>
              </div>
            </div>
          </div>

         
        </form>
      )}

      {/* 5. CURRENCIES TAB */}
      {activeTab === "Currencies" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setNotice("Currency settings updated.");
          }}
          className="p-4 sm:p-6 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            <div className="bg-white border border-slate-300 rounded-xl px-4 py-3.5 flex items-center gap-3.5">
              <div
                style={{
                  backgroundColor: "var(--light)",
                  borderColor: "var(--secondary)",
                  color: "var(--primary)",
                }}
                className="w-11 h-11 rounded-lg border flex items-center justify-center shrink-0"
              >
                <FiDollarSign className="text-lg" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  Currencies
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
                  View and update currency settings
                </p>
              </div>
            </div>
          </div>

          
        </form>
      )}

      {/* 6. PAYMENT TYPE TAB */}
      {activeTab === "Payment Type" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setNotice("Payment methods updated.");
          }}
          className="p-4 sm:p-6 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            <div className="bg-white border border-slate-300 rounded-xl px-4 py-3.5 flex items-center gap-3.5">
              <div
                style={{
                  backgroundColor: "var(--light)",
                  borderColor: "var(--secondary)",
                  color: "var(--primary)",
                }}
                className="w-11 h-11 rounded-lg border flex items-center justify-center shrink-0"
              >
                <FiCreditCard className="text-lg" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  Payment Type
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
                  Manage payment methods for purchases.
                </p>
              </div>
            </div>
          </div>

         
        </form>
      )}
    </motion.div>
  );
}