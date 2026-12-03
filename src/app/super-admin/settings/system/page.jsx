"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiCheck } from "react-icons/fi";
import { settingsApi } from "@/lib/api";

const fieldStyle = {
  backgroundColor: "var(--light)",
  borderColor: "var(--secondary)",
};

const SIDEBAR_SECTIONS = [
  { id: "app", label: "App" },
  { id: "drivers", label: "Drivers" },
  { id: "storage", label: "Storage Settings" },
  { id: "mail", label: "Mail Configuration" },
  { id: "others", label: "Others" },
];

export default function SystemEnvironmentSettingsPage() {
  const [activeSection, setActiveSection] = useState("app");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");
  const [storageError, setStorageError] = useState("");
  const [systemError, setSystemError] = useState("");
  const [systemLoading, setSystemLoading] = useState(true);
  const [appKeyConfigured, setAppKeyConfigured] = useState(false);
  const [mailPasswordConfigured, setMailPasswordConfigured] = useState(false);

  // 1. App state
  const [appForm, setAppForm] = useState({
    APP_NAME: "Smart SaaS",
    APP_KEY: "",
    APP_DEBUG: "False (Production)",
    APP_URL: "http://localhost:3000",
  });

  // 2. Drivers state
  const [driversForm, setDriversForm] = useState({
    CACHE_DRIVER: "File (Good Performance)",
    QUEUE_CONNECTION: "database",
    SESSION_DRIVER: "file",
    SESSION_LIFETIME: "200",
  });

  // 3. Storage Settings state
  const [storageForm, setStorageForm] = useState({
    STORAGE_METHOD: "public (uploads folder)",
    AWS_ACCESS_KEY_ID: "",
    AWS_SECRET_ACCESS_KEY: "",
    AWS_DEFAULT_REGION: "",
    AWS_BUCKET: "",
    WAS_ACCESS_KEY_ID: "",
    WAS_SECRET_ACCESS_KEY: "",
    WAS_DEFAULT_REGION: "",
    WAS_BUCKET: "",
    WAS_ENDPOINT: "",
  });
  const [storageSecretsConfigured, setStorageSecretsConfigured] = useState({
    AWS_ACCESS_KEY_ID: false,
    AWS_SECRET_ACCESS_KEY: false,
    WAS_ACCESS_KEY_ID: false,
    WAS_SECRET_ACCESS_KEY: false,
  });

  useEffect(() => {
    let active = true;
    settingsApi
      .getStorage()
      .then(({ storage }) => {
        if (!active || !storage) return;
        setStorageForm(storage);
        setStorageSecretsConfigured({
          AWS_ACCESS_KEY_ID: storage.AWS_ACCESS_KEY_ID_CONFIGURED,
          AWS_SECRET_ACCESS_KEY: storage.AWS_SECRET_ACCESS_KEY_CONFIGURED,
          WAS_ACCESS_KEY_ID: storage.WAS_ACCESS_KEY_ID_CONFIGURED,
          WAS_SECRET_ACCESS_KEY: storage.WAS_SECRET_ACCESS_KEY_CONFIGURED,
        });
      })
      .catch((error) => {
        if (active) setStorageError(`Could not load storage settings: ${error.message}`);
      });

    return () => {
      active = false;
    };
  }, []);

  // 4. Mail Configuration state
  const [mailForm, setMailForm] = useState({
    QUEUE_MAIL: "false",
    MAIL_DRIVER_TYPE: "SMTP",
    MAIL_DRIVER: "smtp",
    MAIL_HOST: "",
    MAIL_PORT: "587",
    MAIL_USERNAME: "",
    MAIL_PASSWORD: "",
    MAIL_ENCRYPTION: "tls",
    MAIL_FROM_ADDRESS: "",
    MAIL_FROM_NAME: "Smart SaaS",
  });

  // 5. Others state
  const [othersForm, setOthersForm] = useState({
    CACHE_LIFETIME: "3500",
    TIMEZONE: "Asia/Dhaka",
  });

  useEffect(() => {
    let active = true;
    settingsApi
      .getSystem()
      .then(({ system }) => {
        if (!active || !system) return;
        const { APP_KEY_CONFIGURED, ...appSettings } = system.app;
        const { MAIL_PASSWORD_CONFIGURED, ...mailSettings } = system.mail;
        setAppForm(appSettings);
        setAppKeyConfigured(APP_KEY_CONFIGURED);
        setDriversForm(system.drivers);
        setMailForm(mailSettings);
        setMailPasswordConfigured(MAIL_PASSWORD_CONFIGURED);
        setOthersForm(system.others);
      })
      .catch((error) => {
        if (active) setSystemError(`Could not load system settings: ${error.message}`);
      })
      .finally(() => {
        if (active) setSystemLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stripSpaces = (val) => val.replace(/\s+/g, "");

  const showToast = (msg) => {
    setSavedNotice(msg);
    setTimeout(() => {
      setSavedNotice((prev) => (prev === msg ? "" : prev));
    }, 2600);
  };

  const handleUpdateSystem = (section, sectionLabel, values) => async (e) => {
    e.preventDefault();
    setSaving(true);
    setSystemError("");
    try {
      const { system } = await settingsApi.updateSystem(section, values);
      if (section === "app") {
        setAppKeyConfigured(system.app.APP_KEY_CONFIGURED);
        setAppForm((current) => ({ ...current, APP_KEY: "" }));
      }
      if (section === "mail") {
        setMailPasswordConfigured(system.mail.MAIL_PASSWORD_CONFIGURED);
        setMailForm((current) => ({ ...current, MAIL_PASSWORD: "" }));
      }
      showToast(`${sectionLabel} saved; restart backend to apply`);
    } catch (error) {
      setSystemError(`Could not save ${sectionLabel.toLowerCase()}: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStorage = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStorageError("");
    try {
      await settingsApi.updateStorage(storageForm);
      const { storage } = await settingsApi.getStorage();
      setStorageForm(storage);
      setStorageSecretsConfigured({
        AWS_ACCESS_KEY_ID: storage.AWS_ACCESS_KEY_ID_CONFIGURED,
        AWS_SECRET_ACCESS_KEY: storage.AWS_SECRET_ACCESS_KEY_CONFIGURED,
        WAS_ACCESS_KEY_ID: storage.WAS_ACCESS_KEY_ID_CONFIGURED,
        WAS_SECRET_ACCESS_KEY: storage.WAS_SECRET_ACCESS_KEY_CONFIGURED,
      });
      showToast("Storage settings saved; restart backend to apply");
    } catch (error) {
      setStorageError(`Could not save storage settings: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const renderUpdateButton = () => (
    <div className="flex items-center justify-center pt-5">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.96 }}
        type="submit"
        disabled={saving || systemLoading}
        style={{
          background:
            "linear-gradient(90deg, var(--primary), var(--secondary))",
        }}
        className="btn btn-sm h-10 border-0 text-white rounded-lg px-8 font-semibold shadow-sm hover:opacity-95"
      >
        {systemLoading ? "Loading..." : saving ? "Updating..." : "Update"}
      </motion.button>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="space-y-5"
    >
      {/* Top Notice Bar */}
      <div
        style={{ borderColor: "var(--light)" }}
        className="bg-white rounded-2xl border shadow-xs px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2"
      >
        <h1
          style={{ color: "var(--primary)" }}
          className="text-sm sm:text-base font-bold"
        >
          Note : Don&apos;t Use Any Kind Of Space In The Input Fields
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

      {systemError && (
        <div role="alert" className="alert alert-error py-2 text-xs">
          {systemError}
        </div>
      )}

      {/* Main Split Layout: Left Navigation + Right Form Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Sidebar Menu */}
        <div
          style={{ borderColor: "var(--light)" }}
          className="lg:col-span-3 bg-white rounded-2xl border shadow-xs p-3 sm:p-4"
        >
          <nav aria-label="System settings sections" className="space-y-1.5">
            {SIDEBAR_SECTIONS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  style={
                    isActive
                      ? {
                          background:
                            "linear-gradient(90deg, var(--primary), var(--secondary))",
                          color: "#FFFFFF",
                        }
                      : {
                          color: "var(--primary)",
                        }
                  }
                  className={`w-full text-left px-4 py-2.5 rounded-lg text-xs sm:text-sm transition-all cursor-pointer ${
                    isActive
                      ? "font-semibold shadow-xs"
                      : "font-medium hover:bg-[var(--light)]/60"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Form Panel */}
        <div
          style={{ borderColor: "var(--light)" }}
          className="lg:col-span-9 bg-white rounded-2xl border shadow-xs p-4 sm:p-6"
        >
          {/* APP SECTION */}
          {activeSection === "app" && (
            <form
              onSubmit={handleUpdateSystem("app", "App settings", appForm)}
              className="space-y-4"
            >
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                    APP_NAME
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={appForm.APP_NAME}
                  onChange={(e) =>
                    setAppForm({
                      ...appForm,
                      APP_NAME: stripSpaces(e.target.value),
                    })
                  }
                  style={fieldStyle}
                  className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                    APP_KEY
                  </span>
                </label>
                <input
                  type="password"
                  value={appForm.APP_KEY}
                  placeholder={
                    appKeyConfigured
                      ? "Saved securely — leave blank to keep current value"
                      : ""
                  }
                  onChange={(e) =>
                    setAppForm({
                      ...appForm,
                      APP_KEY: stripSpaces(e.target.value),
                    })
                  }
                  style={fieldStyle}
                  className="input input-bordered border w-full h-10 rounded-lg font-mono text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                    APP_DEBUG
                  </span>
                </label>
                <select
                  value={appForm.APP_DEBUG}
                  onChange={(e) =>
                    setAppForm({ ...appForm, APP_DEBUG: e.target.value })
                  }
                  style={fieldStyle}
                  className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                >
                  <option value="True (Developers Only)">
                    True (Developers Only)
                  </option>
                  <option value="False (Production)">False (Production)</option>
                </select>
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                    APP_URL
                  </span>
                </label>
                <input
                  type="url"
                  required
                  value={appForm.APP_URL}
                  onChange={(e) =>
                    setAppForm({
                      ...appForm,
                      APP_URL: stripSpaces(e.target.value),
                    })
                  }
                  style={fieldStyle}
                  className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              {renderUpdateButton()}
            </form>
          )}

          {/* DRIVERS SECTION */}
          {activeSection === "drivers" && (
            <form
              onSubmit={handleUpdateSystem("drivers", "Drivers settings", driversForm)}
              className="space-y-4"
            >
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                    CACHE_DRIVER
                  </span>
                </label>
                <select
                  value={driversForm.CACHE_DRIVER}
                  onChange={(e) =>
                    setDriversForm({
                      ...driversForm,
                      CACHE_DRIVER: e.target.value,
                    })
                  }
                  style={fieldStyle}
                  className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                >
                  <option value="File (Good Performance)">
                    File (Good Performance)
                  </option>
                  <option value="Redis">Redis</option>
                  <option value="Memcached">Memcached</option>
                  <option value="Array">Array</option>
                </select>
                <p className="text-[11px] text-rose-500 mt-1">
                  Recommended{" "}
                  <strong className="font-semibold text-slate-800">
                    Memcached or Redis
                  </strong>{" "}
                  Cache driver for high performance applications and database
                  query optimization
                </p>
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                    QUEUE_CONNECTION
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={driversForm.QUEUE_CONNECTION}
                  onChange={(e) =>
                    setDriversForm({
                      ...driversForm,
                      QUEUE_CONNECTION: stripSpaces(e.target.value),
                    })
                  }
                  style={fieldStyle}
                  className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                    SESSION_DRIVER
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={driversForm.SESSION_DRIVER}
                  onChange={(e) =>
                    setDriversForm({
                      ...driversForm,
                      SESSION_DRIVER: stripSpaces(e.target.value),
                    })
                  }
                  style={fieldStyle}
                  className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                    SESSION_LIFETIME
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={driversForm.SESSION_LIFETIME}
                  onChange={(e) =>
                    setDriversForm({
                      ...driversForm,
                      SESSION_LIFETIME: stripSpaces(e.target.value),
                    })
                  }
                  style={fieldStyle}
                  className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              {renderUpdateButton()}
            </form>
          )}

          {/* STORAGE SETTINGS SECTION */}
          {activeSection === "storage" && (
            <form
              onSubmit={handleUpdateStorage}
              className="space-y-5"
            >
              {storageError && (
                <div role="alert" className="alert alert-error py-2 text-xs">
                  {storageError}
                </div>
              )}
              <div
                style={{ borderColor: "var(--light)" }}
                className="space-y-3 pb-4 border-b"
              >
                <h2
                  style={{ color: "var(--primary)" }}
                  className="text-sm font-bold"
                >
                  Storage Settings
                </h2>

                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs font-semibold text-slate-800">
                      Storage Method
                    </span>
                  </label>
                  <select
                    value={storageForm.STORAGE_METHOD}
                    onChange={(e) =>
                      setStorageForm({
                        ...storageForm,
                        STORAGE_METHOD: e.target.value,
                      })
                    }
                    style={fieldStyle}
                    className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                  >
                    <option value="public (uploads folder)">
                      Local private storage
                    </option>
                    <option value="s3">AWS S3 Bucket</option>
                    <option value="wasabi">Wasabi Storage Bucket</option>
                  </select>
                </div>
              </div>

              {/* AWS S3 Credentials */}
              <div
                style={{ borderColor: "var(--light)" }}
                className="space-y-3 pb-4 border-b"
              >
                <p className="text-xs font-semibold text-slate-700">
                  Fill up this credentials if you want to use AWS S3 Storage
                  Bucket
                </p>

                {[
                  { key: "AWS_ACCESS_KEY_ID", label: "AWS_ACCESS_KEY_ID" },
                  {
                    key: "AWS_SECRET_ACCESS_KEY",
                    label: "AWS_SECRET_ACCESS_KEY",
                  },
                  { key: "AWS_DEFAULT_REGION", label: "AWS_DEFAULT_REGION" },
                  { key: "AWS_BUCKET", label: "AWS_BUCKET" },
                ].map((item) => (
                  <div key={item.key} className="form-control">
                    <label className="label py-1">
                      <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                        {item.label}
                      </span>
                    </label>
                    <input
                      type={item.key.includes("SECRET") || item.key.includes("ACCESS_KEY") ? "password" : "text"}
                      value={storageForm[item.key]}
                      placeholder={
                        storageSecretsConfigured[item.key]
                          ? "Saved securely — leave blank to keep current value"
                          : ""
                      }
                      onChange={(e) =>
                        setStorageForm({
                          ...storageForm,
                          [item.key]: stripSpaces(e.target.value),
                        })
                      }
                      style={fieldStyle}
                      className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              {/* Wasabi Credentials */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-700">
                  Fill up this credentials if you want to use Wasabi Storage
                  Bucket
                </p>

                {[
                  { key: "WAS_ACCESS_KEY_ID", label: "WAS_ACCESS_KEY_ID" },
                  {
                    key: "WAS_SECRET_ACCESS_KEY",
                    label: "WAS_SECRET_ACCESS_KEY",
                  },
                  { key: "WAS_DEFAULT_REGION", label: "WAS_DEFAULT_REGION" },
                  { key: "WAS_BUCKET", label: "WAS_BUCKET" },
                  { key: "WAS_ENDPOINT", label: "WAS_ENDPOINT" },
                ].map((item) => (
                  <div key={item.key} className="form-control">
                    <label className="label py-1">
                      <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                        {item.label}
                      </span>
                    </label>
                    <input
                      type={item.key.includes("SECRET") || item.key.includes("ACCESS_KEY") ? "password" : "text"}
                      value={storageForm[item.key]}
                      placeholder={
                        storageSecretsConfigured[item.key]
                          ? "Saved securely — leave blank to keep current value"
                          : ""
                      }
                      onChange={(e) =>
                        setStorageForm({
                          ...storageForm,
                          [item.key]: stripSpaces(e.target.value),
                        })
                      }
                      style={fieldStyle}
                      className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              {renderUpdateButton()}
            </form>
          )}

          {/* MAIL CONFIGURATION SECTION */}
          {activeSection === "mail" && (
            <form
              onSubmit={handleUpdateSystem("mail", "Mail configuration", mailForm)}
              className="space-y-4"
            >
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                    QUEUE_MAIL <span className="text-rose-500">*</span>
                  </span>
                </label>
                <select
                  value={mailForm.QUEUE_MAIL}
                  onChange={(e) =>
                    setMailForm({ ...mailForm, QUEUE_MAIL: e.target.value })
                  }
                  style={fieldStyle}
                  className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                >
                  <option value="false">false</option>
                  <option value="true">true</option>
                </select>
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                    MAIL_DRIVER_TYPE
                  </span>
                </label>
                <select
                  value={mailForm.MAIL_DRIVER_TYPE}
                  onChange={(e) =>
                    setMailForm({
                      ...mailForm,
                      MAIL_DRIVER_TYPE: e.target.value,
                    })
                  }
                  style={fieldStyle}
                  className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                >
                  <option value="MAIL DRIVER">MAIL DRIVER</option>
                  <option value="SMTP">SMTP</option>
                  <option value="SENDMAIL">SENDMAIL</option>
                </select>
              </div>

              {[
                { key: "MAIL_DRIVER", label: "MAIL_DRIVER", type: "text" },
                { key: "MAIL_HOST", label: "MAIL_HOST", type: "text" },
                { key: "MAIL_PORT", label: "MAIL_PORT", type: "text" },
                { key: "MAIL_USERNAME", label: "MAIL_USERNAME", type: "text" },
                {
                  key: "MAIL_PASSWORD",
                  label: "MAIL_PASSWORD",
                  type: "password",
                },
                {
                  key: "MAIL_ENCRYPTION",
                  label: "MAIL_ENCRYPTION",
                  type: "text",
                },
                {
                  key: "MAIL_FROM_ADDRESS",
                  label: "MAIL_FROM_ADDRESS",
                  type: "email",
                },
                { key: "MAIL_FROM_NAME", label: "MAIL_FROM_NAME", type: "text" },
              ].map((item) => (
                <div key={item.key} className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                      {item.label}
                    </span>
                  </label>
                  <input
                    type={item.type}
                    value={mailForm[item.key]}
                    placeholder={
                      item.key === "MAIL_PASSWORD" && mailPasswordConfigured
                        ? "Saved securely — leave blank to keep current value"
                        : ""
                    }
                    onChange={(e) =>
                      setMailForm({
                        ...mailForm,
                        [item.key]: item.key === "MAIL_FROM_NAME"
                          ? e.target.value
                          : stripSpaces(e.target.value),
                      })
                    }
                    style={fieldStyle}
                    className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                  />
                </div>
              ))}

              <div className="text-[11px] text-rose-500 space-y-0.5 pt-1">
                <p>
                  Note : If you are using MAIL QUEUE after Changing The Mail
                  Settings You Need To Restart Your Supervisor From Your Server
                </p>
                <p>
                  QUEUE COMMAND Path :{" "}
                  <span className="font-mono">
                    /home/u186958312/domains/maanretail.acnoo.com/public_html/maanretail
                  </span>
                </p>
                <p>
                  QUEUE COMMAND :{" "}
                  <span className="font-mono">php artisan queue:work</span>
                </p>
              </div>

              {renderUpdateButton()}
            </form>
          )}

          {/* OTHERS SECTION */}
          {activeSection === "others" && (
            <form
              onSubmit={handleUpdateSystem("others", "Others settings", othersForm)}
              className="space-y-4"
            >
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                    CACHE_LIFETIME
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={othersForm.CACHE_LIFETIME}
                  onChange={(e) =>
                    setOthersForm({
                      ...othersForm,
                      CACHE_LIFETIME: stripSpaces(e.target.value),
                    })
                  }
                  style={fieldStyle}
                  className="input input-bordered border w-full h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-slate-800">
                    TIMEZONE
                  </span>
                </label>
                <select
                  value={othersForm.TIMEZONE}
                  onChange={(e) =>
                    setOthersForm({ ...othersForm, TIMEZONE: e.target.value })
                  }
                  style={fieldStyle}
                  className="select select-bordered border w-full h-10 min-h-10 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none"
                >
                  <option value="Asia/Dhaka">Asia/Dhaka</option>
                  <option value="UTC">UTC</option>
                  <option value="Asia/Kolkata">Asia/Kolkata</option>
                  <option value="Asia/Dubai">Asia/Dubai</option>
                  <option value="Europe/London">Europe/London</option>
                  <option value="America/New_York">America/New_York</option>
                </select>
              </div>

              {renderUpdateButton()}
            </form>
          )}
        </div>
      </div>
    </motion.div>
  );
}