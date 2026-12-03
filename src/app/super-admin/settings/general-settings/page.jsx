"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { FiCheck, FiTrash2, FiUploadCloud } from "react-icons/fi";
import { getPublicAssetUrl, settingsApi } from "@/lib/api";
import { usePlatformSettings } from "@/lib/platform-settings-context";

const fieldStyle = {
  backgroundColor: "var(--light)",
  borderColor: "var(--secondary)",
};

const DEFAULT_SETTINGS = {
  title: "Smart Pos",
  copyright: "© 2026 Smart Pos. All rights reserved.",
  dynamicText: "Development By",
  dynamicLinkText: "Smart IT",
  dynamicLink: "https://smartitcorner.com/",
  appLink: "",
  adminLogo: "",
  frontendLogo: "",
  invoiceLogo: "",
  favicon: "",
};

const ASSETS = [
  { field: "adminLogo", label: "Admin Logo", height: "h-10" },
  { field: "favicon", label: "Favicon", height: "h-11" },
  { field: "frontendLogo", label: "Frontend Logo", height: "h-11" },
  { field: "invoiceLogo", label: "Invoice Logo", height: "h-11" },
];

function BrandAssetBox({ field, label, imageSrc, onFileChange, onClear, busy, height }) {
  const inputId = `asset-${field}`;

  return (
    <div
      style={{ backgroundColor: "var(--light)", borderColor: "var(--secondary)" }}
      className="group relative flex min-h-[112px] flex-col justify-between rounded-xl border border-dashed p-4 transition-colors hover:bg-[var(--light)]/80"
    >
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          style={{ color: "var(--primary)" }}
          className="cursor-pointer text-xs font-semibold"
        >
          {label}
        </label>

        <div className="flex items-center gap-1.5">
          <label
            htmlFor={inputId}
            aria-disabled={busy}
            style={{
              backgroundColor: "#FFFFFF",
              color: "var(--primary)",
              borderColor: "var(--secondary)",
            }}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-opacity ${
              busy ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:opacity-90"
            }`}
          >
            <FiUploadCloud className="text-xs" />
            <span>{busy ? "Uploading..." : "Change"}</span>
          </label>

          {imageSrc && (
            <button
              type="button"
              onClick={() => onClear(field)}
              disabled={busy}
              title={`Remove ${label}`}
              style={{
                backgroundColor: "#FFFFFF",
                color: "var(--secondary)",
                borderColor: "var(--secondary)",
              }}
              className="inline-flex cursor-pointer items-center justify-center rounded-md border p-1 text-xs transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FiTrash2 />
            </button>
          )}
        </div>
      </div>

      <input
        id={inputId}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon"
        disabled={busy}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFileChange(field, file);
          event.target.value = "";
        }}
        className="hidden"
      />

      <div className="mt-2 flex flex-1 items-center justify-center py-1">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={label}
            width={180}
            height={56}
            unoptimized
            className={`${height} w-auto max-w-[200px] object-contain`}
          />
        ) : (
          <span className="text-xs text-slate-400">No {label.toLowerCase()} selected</span>
        )}
      </div>
    </div>
  );
}

export default function GeneralSettingsPage() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const { setSettings: setPlatformSettings } = usePlatformSettings();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState("");
  const [notice, setNotice] = useState({ type: "", message: "" });

  useEffect(() => {
    let active = true;
    settingsApi
      .getGlobal()
      .then(({ data }) => {
        if (active) setSettings({ ...DEFAULT_SETTINGS, ...data });
      })
      .catch((error) => {
        if (active) setNotice({ type: "error", message: error.message });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateField = (field, value) => {
    setSettings((current) => ({ ...current, [field]: value }));
  };

  const handleAssetUpload = async (field, file) => {
    setUploadingAsset(field);
    setNotice({ type: "", message: "" });
    try {
      const { url } = await settingsApi.uploadGlobalAsset(field, file);
      updateField(field, url);
      setPlatformSettings((current) => ({ ...current, [field]: url }));
      setNotice({ type: "success", message: `${field} uploaded successfully.` });
    } catch (error) {
      setNotice({ type: "error", message: error.message });
    } finally {
      setUploadingAsset("");
    }
  };

  const handleAssetClear = async (field) => {
    setUploadingAsset(field);
    setNotice({ type: "", message: "" });
    try {
      await settingsApi.deleteGlobalAsset(field);
      updateField(field, "");
      setPlatformSettings((current) => ({ ...current, [field]: "" }));
      setNotice({ type: "success", message: "Image removed successfully." });
    } catch (error) {
      setNotice({ type: "error", message: error.message });
    } finally {
      setUploadingAsset("");
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice({ type: "", message: "" });
    try {
      const { data } = await settingsApi.updateGlobal(settings);
      setSettings((current) => ({ ...current, ...data }));
      setPlatformSettings((current) => ({ ...current, ...data }));
      setNotice({ type: "success", message: "General settings updated." });
    } catch (error) {
      setNotice({ type: "error", message: error.message });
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
      className="space-y-5 rounded-2xl border bg-white p-4 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 style={{ color: "var(--primary)" }} className="text-base font-bold sm:text-lg">
          General Settings
        </h1>
        {loading && <span className="text-xs text-slate-500">Loading settings...</span>}
      </div>

      {notice.message && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-lg border px-3 py-2 text-sm ${
            notice.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {notice.type === "success" && <FiCheck className="mr-1 inline" />}
          {notice.message}
        </div>
      )}

      <form onSubmit={handleUpdate} className="space-y-4">
        <div className="form-control">
          <label className="label py-1" htmlFor="settings-title">
            <span className="label-text text-xs font-semibold text-slate-800">Title</span>
          </label>
          <input
            id="settings-title"
            type="text"
            required
            maxLength={120}
            value={settings.title}
            onChange={(event) => updateField("title", event.target.value)}
            disabled={loading || saving}
            style={fieldStyle}
            className="input input-bordered h-10 w-full rounded-lg border text-xs text-slate-800 focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>

        <div className="form-control">
          <label className="label py-1" htmlFor="settings-copyright">
            <span className="label-text text-xs font-semibold text-slate-800">Copy Right</span>
          </label>
          <input
            id="settings-copyright"
            type="text"
            maxLength={300}
            value={settings.copyright}
            onChange={(event) => updateField("copyright", event.target.value)}
            disabled={loading || saving}
            style={fieldStyle}
            className="input input-bordered h-10 w-full rounded-lg border text-xs text-slate-800 focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>

        <div className="form-control">
          <label className="label py-1" htmlFor="settings-dynamic-text">
            <span className="label-text text-xs font-semibold text-slate-800">Dynamic Text</span>
          </label>
          <input
            id="settings-dynamic-text"
            type="text"
            maxLength={120}
            value={settings.dynamicText}
            onChange={(event) => updateField("dynamicText", event.target.value)}
            disabled={loading || saving}
            style={fieldStyle}
            className="input input-bordered h-10 w-full rounded-lg border text-xs text-slate-800 focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="form-control">
            <label className="label py-1" htmlFor="settings-dynamic-link-text">
              <span className="label-text text-xs font-semibold text-slate-800">Dynamic Link Text</span>
            </label>
            <input
              id="settings-dynamic-link-text"
              type="text"
              maxLength={120}
              value={settings.dynamicLinkText}
              onChange={(event) => updateField("dynamicLinkText", event.target.value)}
              disabled={loading || saving}
              style={fieldStyle}
              className="input input-bordered h-10 w-full rounded-lg border text-xs text-slate-800 focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>

          <div className="form-control">
            <label className="label py-1" htmlFor="settings-dynamic-link">
              <span className="label-text text-xs font-semibold text-slate-800">Dynamic Link</span>
            </label>
            <input
              id="settings-dynamic-link"
              type="url"
              value={settings.dynamicLink}
              onChange={(event) => updateField("dynamicLink", event.target.value)}
              disabled={loading || saving}
              style={fieldStyle}
              className="input input-bordered h-10 w-full rounded-lg border text-xs text-slate-800 focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
          <div className="form-control justify-center">
            <label className="label py-1" htmlFor="settings-app-link">
              <span className="label-text text-xs font-semibold text-slate-800">App Link</span>
            </label>
            <input
              id="settings-app-link"
              type="url"
              value={settings.appLink}
              onChange={(event) => updateField("appLink", event.target.value)}
              disabled={loading || saving}
              style={fieldStyle}
              className="input input-bordered h-10 w-full rounded-lg border text-xs text-slate-800 focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>
          {ASSETS.slice(0, 1).map((asset) => (
            <BrandAssetBox
              key={asset.field}
              {...asset}
              imageSrc={getPublicAssetUrl(settings[asset.field])}
              onFileChange={handleAssetUpload}
              onClear={handleAssetClear}
              busy={uploadingAsset === asset.field}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {ASSETS.slice(1, 3).map((asset) => (
            <BrandAssetBox
              key={asset.field}
              {...asset}
              imageSrc={getPublicAssetUrl(settings[asset.field])}
              onFileChange={handleAssetUpload}
              onClear={handleAssetClear}
              busy={uploadingAsset === asset.field}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {ASSETS.slice(3).map((asset) => (
            <BrandAssetBox
              key={asset.field}
              {...asset}
              imageSrc={getPublicAssetUrl(settings[asset.field])}
              onFileChange={handleAssetUpload}
              onClear={handleAssetClear}
              busy={uploadingAsset === asset.field}
            />
          ))}
        </div>

        <div className="flex items-center justify-center pt-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type="submit"
            disabled={loading || saving || Boolean(uploadingAsset)}
            style={{ background: "linear-gradient(90deg, var(--primary), var(--secondary))" }}
            className="btn h-10 rounded-lg border-0 px-8 text-white shadow-sm hover:opacity-95"
          >
            {saving ? "Updating..." : "Update"}
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}
