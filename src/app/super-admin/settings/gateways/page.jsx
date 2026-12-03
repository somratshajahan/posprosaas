"use client";

import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  FiCheck,
  FiSave,
  FiBold,
  FiItalic,
  FiUnderline,
  FiAlignLeft,
  FiAlignCenter,
  FiAlignRight,
  FiList,
  FiLink,
  FiImage,
  FiCode,
  FiPlusCircle,
  FiTrash2,
} from "react-icons/fi";
import { settingsApi } from "@/lib/api";

const fieldStyle = {
  backgroundColor: "var(--light)",
  borderColor: "var(--secondary)",
};

const GATEWAYS = [
  {
    id: "stripe",
    label: "Stripe",
    name: "Stripe",
    charge: "2",
    currency: "US Dollar",
    mode: "Sandbox",
    status: "Inactive",
    isManual: "No",
    credentials: {},
    credentialFields: [
      { key: "STRIPE_KEY", label: "STRIPE KEY" },
      { key: "STRIPE_SECRET", label: "STRIPE SECRET" },
    ],
  },
  {
    id: "mollie",
    label: "Mollie",
    name: "Mollie",
    charge: "2",
    currency: "US Dollar",
    mode: "Sandbox",
    status: "Inactive",
    isManual: "No",
    credentials: {},
    credentialFields: [{ key: "API_KEY", label: "API KEY" }],
  },
  {
    id: "paystack",
    label: "Paystack",
    name: "Paystack",
    charge: "2",
    currency: "Nigeria Naira",
    mode: "Sandbox",
    status: "Inactive",
    isManual: "No",
    credentials: {},
    credentialFields: [
      { key: "PUBLIC_KEY", label: "PUBLIC KEY" },
      { key: "SECRET_KEY", label: "SECRET KEY" },
    ],
  },
  {
    id: "razorpay",
    label: "Razorpay",
    name: "Razorpay",
    charge: "2",
    currency: "Indian Rupee",
    mode: "Sandbox",
    status: "Inactive",
    isManual: "No",
    credentials: {},
    credentialFields: [
      { key: "KEY_ID", label: "KEY ID" },
      { key: "KEY_SECRET", label: "KEY SECRET" },
    ],
  },
  {
    id: "instamojo",
    label: "Instamojo",
    name: "Instamojo",
    charge: "2",
    currency: "Indian Rupee",
    mode: "Sandbox",
    status: "Inactive",
    isManual: "No",
    credentials: {},
    credentialFields: [
      { key: "X_API_KEY", label: "X API KEY" },
      { key: "X_AUTH_TOKEN", label: "X AUTH TOKEN" },
    ],
  },
  {
    id: "toyyibpay",
    label: "Toyyibpay",
    name: "Toyyibpay",
    charge: "2",
    currency: "Malaysia Ringgit",
    mode: "Sandbox",
    status: "Inactive",
    isManual: "No",
    credentials: {},
    credentialFields: [
      { key: "USER_SECRET_KEY", label: "USER SECRET KEY" },
      { key: "CATEGORY_CODE", label: "CATEGORY CODE" },
    ],
  },
  {
    id: "flutterwave",
    label: "Flutterwave",
    name: "Flutterwave",
    charge: "2",
    currency: "Nigeria Naira",
    mode: "Sandbox",
    status: "Inactive",
    isManual: "No",
    credentials: {},
    credentialFields: [
      { key: "PUBLIC_KEY", label: "PUBLIC KEY" },
      { key: "SECRET_KEY", label: "SECRET KEY" },
      { key: "ENCRYPTION_KEY", label: "ENCRYPTION KEY" },
      { key: "PAYMENT_OPTIONS", label: "PAYMENT OPTIONS" },
    ],
  },
  {
    id: "thawani",
    label: "Thawani",
    name: "Thawani",
    charge: "2",
    currency: "Oman Rial",
    mode: "Sandbox",
    status: "Inactive",
    isManual: "No",
    credentials: {},
    credentialFields: [
      { key: "SECRET_KEY", label: "SECRET KEY" },
      { key: "PUBLISHABLE_KEY", label: "PUBLISHABLE KEY" },
    ],
  },
  {
    id: "paytm",
    label: "Paytm",
    name: "Paytm",
    charge: "2",
    currency: "Indian Rupee",
    mode: "Sandbox",
    status: "Inactive",
    isManual: "No",
    credentials: {},
    credentialFields: [
      { key: "MERCHANT_ID", label: "MERCHANT ID" },
      { key: "MERCHANT_KEY", label: "MERCHANT KEY" },
      { key: "CHANNEL", label: "CHANNEL" },
      { key: "INDUSTRY_TYPE", label: "INDUSTRY TYPE" },
      { key: "WEBSITE", label: "WEBSITE" },
    ],
  },
  {
    id: "tap-payment",
    label: "Tap Payment",
    name: "Tap Payment",
    charge: "2",
    currency: "Saudi Riyal",
    mode: "Sandbox",
    status: "Inactive",
    isManual: "No",
    credentials: {},
    credentialFields: [
      { key: "SECRET_KEY", label: "SECRET KEY" },
      { key: "CURRENCY", label: "CURRENCY" },
    ],
  },
  {
    id: "sslcommerz",
    label: "Sslcommerz",
    name: "Sslcommerz",
    charge: "1",
    currency: "Bangladesh Taka",
    mode: "Sandbox",
    status: "Inactive",
    isManual: "No",
    credentials: {},
    credentialFields: [
      { key: "STORE_ID", label: "STORE ID" },
      { key: "STORE_PASSWORD", label: "STORE PASSWORD" },
    ],
  },
  {
    id: "manual",
    label: "Manual",
    name: "Manual",
    charge: "2",
    currency: "US Dollar",
    mode: "Live",
    status: "Inactive",
    isManual: "Yes",
    acceptImage: "Yes",
    customFields: [
      { id: 1, label: "Bank Name", requirement: "Required" },
      { id: 2, label: "Transaction ID", requirement: "Required" },
    ],
    credentials: {},
    credentialFields: [],
  },
];

const CURRENCY_OPTIONS = [
  "Bangladesh Taka",
  "US Dollar",
  "Indian Rupee",
  "Nigeria Naira",
  "Malaysia Ringgit",
  "Oman Rial",
  "Saudi Riyal",
  "Euro",
];

function buildInitialState() {
  const map = {};
  GATEWAYS.forEach((gw) => {
    map[gw.id] = {
      fileName: "",
      name: gw.name,
      charge: gw.charge,
      currency: gw.currency,
      mode: gw.mode,
      status: gw.status,
      isManual: gw.isManual,
      acceptImage: gw.acceptImage || "Yes",
      customFields: gw.customFields ? [...gw.customFields] : [],
      instructions: "",
      credentials: { ...gw.credentials },
      credentialsConfigured: {},
    };
  });
  return map;
}

export default function PaymentGatewaySettingsPage() {
  const [selectedId, setSelectedId] = useState("sslcommerz");
  const [gatewayStates, setGatewayStates] = useState(buildInitialState);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");
  const [loadError, setLoadError] = useState("");
  const editorRef = useRef(null);

  useEffect(() => {
    let active = true;
    settingsApi.gateways()
      .then(({ gateways }) => {
        if (!active) return;
        setGatewayStates((previous) => {
          const next = { ...previous };
          Object.entries(gateways || {}).forEach(([id, gateway]) => {
            if (!next[id]) return;
            next[id] = {
              ...next[id],
              ...gateway,
              credentials: { ...next[id].credentials },
              credentialsConfigured: gateway.credentialsConfigured || {},
            };
          });
          return next;
        });
      })
      .catch((error) => {
        if (active) setLoadError(error.message || "Could not load gateway settings.");
      });
    return () => {
      active = false;
    };
  }, []);

  const activeGatewayMeta =
    GATEWAYS.find((g) => g.id === selectedId) || GATEWAYS[0];
  const currentData = gatewayStates[selectedId];
  const isManualGateway =
    selectedId === "manual" || currentData.isManual === "Yes";

  const handleSelectGateway = (gwId) => {
    setSelectedId(gwId);
    const nextInstructions = gatewayStates[gwId]?.instructions || "";
    if (editorRef.current) {
      editorRef.current.innerHTML = nextInstructions;
    }
  };

  const updateCurrentField = (field, value) => {
    setGatewayStates((prev) => ({
      ...prev,
      [selectedId]: {
        ...prev[selectedId],
        [field]: value,
      },
    }));
  };

  const updateCredential = (credKey, value) => {
    setGatewayStates((prev) => ({
      ...prev,
      [selectedId]: {
        ...prev[selectedId],
        credentials: {
          ...prev[selectedId].credentials,
          [credKey]: value,
        },
      },
    }));
  };

  const handleAddCustomRow = () => {
    setGatewayStates((prev) => {
      const existing = prev[selectedId].customFields || [];
      const nextId =
        existing.length > 0
          ? Math.max(...existing.map((r) => r.id)) + 1
          : 1;
      return {
        ...prev,
        [selectedId]: {
          ...prev[selectedId],
          customFields: [
            ...existing,
            { id: nextId, label: "", requirement: "Required" },
          ],
        },
      };
    });
  };

  const handleUpdateCustomRow = (rowId, key, value) => {
    setGatewayStates((prev) => {
      const existing = prev[selectedId].customFields || [];
      return {
        ...prev,
        [selectedId]: {
          ...prev[selectedId],
          customFields: existing.map((row) =>
            row.id === rowId ? { ...row, [key]: value } : row
          ),
        },
      };
    });
  };

  const handleRemoveCustomRow = (rowId) => {
    setGatewayStates((prev) => {
      const existing = prev[selectedId].customFields || [];
      return {
        ...prev,
        [selectedId]: {
          ...prev[selectedId],
          customFields: existing.filter((row) => row.id !== rowId),
        },
      };
    });
  };

  const execEditorCommand = (command, value = null) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    updateCurrentField("instructions", editorRef.current.innerHTML);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setLoadError("");
    try {
      const { gateway } = await settingsApi.updateGateway(selectedId, {
        ...currentData,
        instructions: editorRef.current?.innerHTML || currentData.instructions || "",
      });
      setGatewayStates((previous) => ({
        ...previous,
        [selectedId]: {
          ...previous[selectedId],
          ...gateway,
          credentials: Object.fromEntries(
            Object.keys(previous[selectedId].credentials).map((key) => [key, ""])
          ),
          credentialsConfigured: gateway.credentialsConfigured || {},
        },
      }));
      setSaving(false);
      setSavedNotice(`${currentData.name} gateway saved; restart backend to apply`);
      setTimeout(() => {
        setSavedNotice("");
      }, 2600);
    } catch (error) {
      setLoadError(error.message || "Could not save gateway settings.");
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="space-y-4"
    >
      {/* Top Page Title Header */}
      {loadError && <p role="alert" className="rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-700">{loadError}</p>}
      <div
        style={{ borderColor: "var(--light)" }}
        className="bg-white rounded-2xl border shadow-xs px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2"
      >
        <h1
          style={{ color: "var(--primary)" }}
          className="text-base sm:text-lg font-bold"
        >
          Payment Gateway Settings
        </h1>

        {savedNotice && (
          <span
            style={{
              backgroundColor: "var(--light)",
              color: "var(--primary)",
              borderColor: "var(--secondary)",
            }}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold"
          >
            <FiCheck className="text-xs" />
            {savedNotice}
          </span>
        )}
      </div>

      {/* Main Split Layout: Gateway Sidebar + Configuration Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Gateway Selector Card */}
        <div
          style={{ borderColor: "var(--light)" }}
          className="lg:col-span-3 bg-white rounded-2xl border shadow-xs p-3 sm:p-4"
        >
          <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
            {GATEWAYS.map((gw) => {
              const isSelected = gw.id === selectedId;
              return (
                <button
                  key={gw.id}
                  type="button"
                  onClick={() => handleSelectGateway(gw.id)}
                  style={
                    isSelected
                      ? {
                          background:
                            "linear-gradient(90deg, var(--primary), var(--secondary))",
                          color: "#FFFFFF",
                        }
                      : {
                          color: "var(--primary)",
                        }
                  }
                  className={`shrink-0 lg:w-full text-left px-3.5 py-2 rounded-lg text-xs sm:text-sm transition-all cursor-pointer ${
                    isSelected
                      ? "font-semibold shadow-xs"
                      : "font-medium hover:bg-[var(--light)]/60"
                  }`}
                >
                  {gw.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Gateway Settings Form Card */}
        <div
          style={{ borderColor: "var(--light)" }}
          className="lg:col-span-9 bg-white rounded-2xl border shadow-xs p-4 sm:p-6"
        >
          <form onSubmit={handleSave} className="space-y-4">
            {/* GATEWAY IMAGE */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                  GATEWAY IMAGE
                </span>
              </label>
              <div
                style={fieldStyle}
                className="flex items-center rounded-lg border overflow-hidden h-10"
              >
                <label
                  htmlFor="gateway-image-upload"
                  className="h-full px-3.5 bg-white/90 hover:bg-white text-xs font-semibold text-slate-700 border-r border-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  Choose file
                </label>
                <span className="px-3 text-xs text-slate-600 truncate">
                  {currentData.fileName || "No file chosen"}
                </span>
                <input
                  id="gateway-image-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      updateCurrentField("fileName", file.name);
                    }
                    e.target.value = "";
                  }}
                  className="hidden"
                />
              </div>
            </div>

            {/* GATEWAY NAME */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                  GATEWAY NAME
                </span>
              </label>
              <input
                type="text"
                required
                value={currentData.name}
                onChange={(e) => updateCurrentField("name", e.target.value)}
                style={fieldStyle}
                className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Gateway Charge */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-semibold text-slate-800">
                  Gateway Charge
                </span>
              </label>
              <input
                type="text"
                value={currentData.charge}
                onChange={(e) => updateCurrentField("charge", e.target.value)}
                style={fieldStyle}
                className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Gateway Currency */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-semibold text-slate-800">
                  Gateway Currency
                </span>
              </label>
              <select
                value={currentData.currency}
                onChange={(e) => updateCurrentField("currency", e.target.value)}
                style={fieldStyle}
                className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
              >
                {CURRENCY_OPTIONS.map((curr) => (
                  <option key={curr} value={curr}>
                    {curr}
                  </option>
                ))}
              </select>
            </div>

            {/* Gateway-Specific Credential Fields (Stripe, Sslcommerz, Paytm, etc.) */}
            {activeGatewayMeta.credentialFields.map((cred) => (
              <div key={cred.key} className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                    {cred.label}
                  </span>
                </label>
                <input
                  type="text"
                  value={currentData.credentials[cred.key] || ""}
                  onChange={(e) => updateCredential(cred.key, e.target.value)}
                  placeholder={currentData.credentialsConfigured?.[cred.key] ? "Configured — leave blank to keep current value" : "Enter credential"}
                  style={fieldStyle}
                  className="input input-bordered border w-full h-10 rounded-lg font-mono text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>
            ))}

            {/* Gateway Mode (shown for non-manual gateways) */}
            {!isManualGateway && (
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold text-slate-800">
                    Gateway Mode
                  </span>
                </label>
                <select
                  value={currentData.mode}
                  onChange={(e) => updateCurrentField("mode", e.target.value)}
                  style={fieldStyle}
                  className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                >
                  <option value="Sandbox">Sandbox</option>
                  <option value="Live">Live</option>
                </select>
              </div>
            )}

            {/* Status */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-semibold text-slate-800">
                  Status
                </span>
              </label>
              <select
                value={currentData.status}
                onChange={(e) => updateCurrentField("status", e.target.value)}
                style={fieldStyle}
                className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* Is Manual */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-semibold text-slate-800">
                  Is Manual
                </span>
              </label>
              <select
                value={currentData.isManual}
                onChange={(e) => updateCurrentField("isManual", e.target.value)}
                style={fieldStyle}
                className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>

            {/* Manual Gateway Extra Fields: Accept Image + Dynamic Label/Requirement Rows */}
            {isManualGateway && (
              <div className="space-y-4 pt-1">
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs font-semibold text-slate-800">
                      Accept Image
                    </span>
                  </label>
                  <select
                    value={currentData.acceptImage || "Yes"}
                    onChange={(e) =>
                      updateCurrentField("acceptImage", e.target.value)
                    }
                    style={fieldStyle}
                    className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div className="space-y-3">
                  {(currentData.customFields || []).map((row) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                    >
                      <div className="md:col-span-6 form-control">
                        <label className="label py-1">
                          <span className="label-text text-xs font-semibold text-slate-800">
                            Label
                          </span>
                        </label>
                        <input
                          type="text"
                          value={row.label}
                          placeholder="e.g. Bank Name"
                          onChange={(e) =>
                            handleUpdateCustomRow(
                              row.id,
                              "label",
                              e.target.value
                            )
                          }
                          style={fieldStyle}
                          className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div className="md:col-span-5 form-control">
                        <label className="label py-1">
                          <span className="label-text text-xs font-semibold text-slate-800">
                            Select Required/Optionl
                          </span>
                        </label>
                        <select
                          value={row.requirement}
                          onChange={(e) =>
                            handleUpdateCustomRow(
                              row.id,
                              "requirement",
                              e.target.value
                            )
                          }
                          style={fieldStyle}
                          className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                        >
                          <option value="Required">Required</option>
                          <option value="Optional">Optional</option>
                        </select>
                      </div>

                      <div className="md:col-span-1 flex items-center justify-end md:justify-center h-10">
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomRow(row.id)}
                          title="Remove row"
                          className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <FiTrash2 className="text-sm" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div>
                    <button
                      type="button"
                      onClick={handleAddCustomRow}
                      style={{ color: "var(--primary)" }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold hover:opacity-80 cursor-pointer pt-1"
                    >
                      <FiPlusCircle className="text-sm" />
                      <span>Add new row</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* INSTRUCTIONS Rich Text Editor */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                  INSTRUCTIONS
                </span>
              </label>

              <div
                style={{ borderColor: "var(--secondary)" }}
                className="rounded-lg border overflow-hidden bg-white"
              >
                {/* Editor Toolbar */}
                <div
                  style={{
                    backgroundColor: "var(--light)",
                    borderColor: "var(--secondary)",
                  }}
                  className="flex flex-wrap items-center gap-1 px-2.5 py-1.5 border-b text-xs text-slate-700"
                >
                  <button
                    type="button"
                    onClick={() => execEditorCommand("bold")}
                    title="Bold"
                    className="p-1.5 rounded hover:bg-white/80 cursor-pointer"
                  >
                    <FiBold />
                  </button>
                  <button
                    type="button"
                    onClick={() => execEditorCommand("italic")}
                    title="Italic"
                    className="p-1.5 rounded hover:bg-white/80 cursor-pointer"
                  >
                    <FiItalic />
                  </button>
                  <button
                    type="button"
                    onClick={() => execEditorCommand("underline")}
                    title="Underline"
                    className="p-1.5 rounded hover:bg-white/80 cursor-pointer"
                  >
                    <FiUnderline />
                  </button>

                  <select
                    aria-label="Font family"
                    onChange={(e) =>
                      execEditorCommand("fontName", e.target.value)
                    }
                    defaultValue="sans-serif"
                    className="h-7 px-2 rounded border border-slate-300 bg-white text-[11px] text-slate-700 focus:outline-none cursor-pointer"
                  >
                    <option value="sans-serif">sans-serif</option>
                    <option value="serif">serif</option>
                    <option value="monospace">monospace</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => execEditorCommand("insertUnorderedList")}
                    title="Bullet list"
                    className="p-1.5 rounded hover:bg-white/80 cursor-pointer"
                  >
                    <FiList />
                  </button>
                  <button
                    type="button"
                    onClick={() => execEditorCommand("justifyLeft")}
                    title="Align left"
                    className="p-1.5 rounded hover:bg-white/80 cursor-pointer"
                  >
                    <FiAlignLeft />
                  </button>
                  <button
                    type="button"
                    onClick={() => execEditorCommand("justifyCenter")}
                    title="Align center"
                    className="p-1.5 rounded hover:bg-white/80 cursor-pointer"
                  >
                    <FiAlignCenter />
                  </button>
                  <button
                    type="button"
                    onClick={() => execEditorCommand("justifyRight")}
                    title="Align right"
                    className="p-1.5 rounded hover:bg-white/80 cursor-pointer"
                  >
                    <FiAlignRight />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const url = window.prompt("Enter link URL:");
                      if (url) execEditorCommand("createLink", url);
                    }}
                    title="Insert link"
                    className="p-1.5 rounded hover:bg-white/80 cursor-pointer"
                  >
                    <FiLink />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const imgUrl = window.prompt("Enter image URL:");
                      if (imgUrl) execEditorCommand("insertImage", imgUrl);
                    }}
                    title="Insert image"
                    className="p-1.5 rounded hover:bg-white/80 cursor-pointer"
                  >
                    <FiImage />
                  </button>
                  <button
                    type="button"
                    onClick={() => execEditorCommand("formatBlock", "PRE")}
                    title="Code block"
                    className="p-1.5 rounded hover:bg-white/80 cursor-pointer"
                  >
                    <FiCode />
                  </button>
                </div>

                {/* Editable Area */}
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={(e) =>
                    updateCurrentField("instructions", e.currentTarget.innerHTML)
                  }
                  style={{ backgroundColor: "var(--light)" }}
                  className="min-h-[130px] p-3 text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Centered Save Button */}
            <div className="flex items-center justify-center pt-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                type="submit"
                disabled={saving}
                style={{
                  background:
                    "linear-gradient(90deg, var(--primary), var(--secondary))",
                }}
                className="btn btn-sm h-10 border-0 text-white rounded-lg px-7 gap-1.5 font-semibold shadow-sm hover:opacity-95"
              >
                <FiSave className="text-sm" />
                <span>{saving ? "Saving..." : "Save"}</span>
              </motion.button>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  );
}