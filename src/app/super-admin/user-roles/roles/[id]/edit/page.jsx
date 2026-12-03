"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FiList } from "react-icons/fi";
import { rolesApi } from "@/lib/api";

const fieldStyle = {
  backgroundColor: "rgba(219, 234, 254, 0.25)",
  borderColor: "#94A3B8",
};

const checkboxBorderClass =
  "checkbox checkbox-xs rounded border border-slate-400 bg-white checked:border-[var(--primary)] checked:bg-[var(--primary)]";

const permissionModules = [
  { key: "dashboard", label: "Dashboard", actions: ["view"] },
  {
    key: "users",
    label: "Users",
    actions: ["view", "create", "update", "delete"],
  },
  {
    key: "banners",
    label: "Banners",
    actions: ["view", "create", "update", "delete"],
  },
  {
    key: "business",
    label: "Business",
    actions: ["view", "create", "update", "delete"],
  },
  {
    key: "business_categories",
    label: "Business categories",
    actions: ["view", "create", "update", "delete"],
  },
  {
    key: "plans",
    label: "Plans",
    actions: ["view", "create", "update", "delete"],
  },
  {
    key: "subscription_reports",
    label: "Subscription Reports",
    actions: ["view"],
  },
  {
    key: "blogs",
    label: "Blogs",
    actions: ["view", "create", "update", "delete"],
  },
  {
    key: "testimonials",
    label: "Testimonials",
    actions: ["view", "create", "update", "delete"],
  },
  {
    key: "interfaces",
    label: "Interfaces",
    actions: ["view", "create", "update", "delete"],
  },
  {
    key: "features",
    label: "Features",
    actions: ["view", "create", "update", "delete"],
  },
  {
    key: "terms_and_conditions",
    label: "Terms and conditions",
    actions: ["view", "update"],
  },
  {
    key: "privacy_policy",
    label: "Privacy Policy",
    actions: ["view", "update"],
  },
  {
    key: "messages",
    label: "Messages",
    actions: ["view", "create", "update", "delete"],
  },
  {
    key: "manual_payment_reports",
    label: "Manual payment reports",
    actions: ["view"],
  },
  {
    key: "active_store_reports",
    label: "Active store reports",
    actions: ["view"],
  },
  {
    key: "expired_store_reports",
    label: "Expired store reports",
    actions: ["view"],
  },
  {
    key: "sms_settings",
    label: "SMS settings",
    actions: ["view", "update"],
  },
  {
    key: "gateways",
    label: "Gateways",
    actions: ["view", "update"],
  },
  {
    key: "currencies",
    label: "Currencies",
    actions: ["view", "create", "update", "delete"],
  },
  {
    key: "settings",
    label: "Settings",
    actions: ["view", "update"],
  },
  {
    key: "web_settings",
    label: "Web settings",
    actions: ["view", "update"],
  },
  {
    key: "roles",
    label: "Roles",
    actions: ["view", "create", "update", "delete"],
  },
  {
    key: "permissions",
    label: "Permissions",
    actions: ["view", "create"],
  },
  {
    key: "notifications",
    label: "Notifications",
    actions: ["view", "create"],
  },
  {
    key: "addons",
    label: "Addons",
    actions: ["view", "create"],
  },
];

const actionLabels = {
  view: "View",
  create: "Create",
  update: "Update",
  delete: "Delete",
};

const buildMatrixFromPermissions = (savedPermissions = {}) => {
  const matrix = {};
  for (const mod of permissionModules) {
    const allowed = Array.isArray(savedPermissions[mod.key])
      ? savedPermissions[mod.key]
      : [];
    matrix[mod.key] = {};
    for (const act of mod.actions) {
      matrix[mod.key][act] = allowed.includes(act);
    }
  }
  return matrix;
};

export default function EditRolePage() {
  const params = useParams();
  const router = useRouter();
  const roleId = params?.id;

  const [roleName, setRoleName] = useState("");
  const [initialSaved, setInitialSaved] = useState({
    name: "",
    permissions: {},
  });
  const [permissionsMatrix, setPermissionsMatrix] = useState(() =>
    buildMatrixFromPermissions({})
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    if (!roleId) return;

    let active = true;
    setLoading(true);

    (async () => {
      try {
        const data = await rolesApi.get(roleId);
        if (active && data.role) {
          const loadedName = data.role.name || "";
          const loadedPerms = data.role.permissions || {};
          setRoleName(loadedName);
          setInitialSaved({ name: loadedName, permissions: loadedPerms });
          setPermissionsMatrix(buildMatrixFromPermissions(loadedPerms));
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to fetch role:", err);
        setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [roleId]);

  const totalPermissionSlots = useMemo(
    () => permissionModules.reduce((acc, mod) => acc + mod.actions.length, 0),
    []
  );

  const selectedCount = useMemo(() => {
    let count = 0;
    for (const mod of permissionModules) {
      for (const act of mod.actions) {
        if (permissionsMatrix[mod.key]?.[act]) count += 1;
      }
    }
    return count;
  }, [permissionsMatrix]);

  const allSelected =
    totalPermissionSlots > 0 && selectedCount === totalPermissionSlots;

  const handleToggleAll = () => {
    const nextValue = !allSelected;
    const updated = {};
    for (const mod of permissionModules) {
      updated[mod.key] = {};
      for (const act of mod.actions) {
        updated[mod.key][act] = nextValue;
      }
    }
    setPermissionsMatrix(updated);
  };

  const handleTogglePermission = (moduleKey, actionKey) => {
    setPermissionsMatrix((prev) => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        [actionKey]: !prev[moduleKey]?.[actionKey],
      },
    }));
  };

  const handleReset = () => {
    setRoleName(initialSaved.name);
    setPermissionsMatrix(buildMatrixFromPermissions(initialSaved.permissions));
    setFeedback({ type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });

    if (!roleName.trim()) {
      setFeedback({ type: "error", message: "Role Name is required." });
      return;
    }

    const formattedPermissions = {};
    for (const mod of permissionModules) {
      formattedPermissions[mod.key] = mod.actions.filter(
        (act) => permissionsMatrix[mod.key]?.[act]
      );
    }

    setSaving(true);
    try {
      const data = await rolesApi.update(roleId, {
        name: roleName.trim(),
        permissions: formattedPermissions,
      });

      setFeedback({
        type: "success",
        message: "Role and permissions updated successfully.",
      });

      setTimeout(() => {
        router.push("/super-admin/user-roles/roles");
        router.refresh();
      }, 600);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to update role & permissions.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-[var(--light)] p-10 flex items-center justify-center">
        <span className="loading loading-spinner loading-md text-[var(--primary)]" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{ borderColor: "var(--light)" }}
      className="bg-white rounded-2xl border shadow-xs p-4 sm:p-6"
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
          Edit Role & Permission
        </h1>

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}>
          <Link
            href="/super-admin/user-roles/roles"
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm border-0 text-white rounded-lg px-4 font-semibold gap-1.5 shadow-sm hover:opacity-95"
          >
            <FiList className="text-base" />
            <span>Roles List</span>
          </Link>
        </motion.div>
      </div>

      {/* Feedback Alert */}
      {feedback.message && (
        <div
          className={`alert ${
            feedback.type === "error" ? "alert-error" : "alert-success"
          } mt-4 py-2.5 text-xs sm:text-sm rounded-xl`}
        >
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="pt-5 space-y-5">
        {/* Role Name * */}
        <div className="form-control">
          <label className="label py-1">
            <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
              Role Name <span className="text-error font-bold">*</span>
            </span>
          </label>
          <input
            type="text"
            required
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            placeholder="Enter role name"
            style={fieldStyle}
            className="input input-bordered border w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--light)] focus:outline-none transition-all"
          />
        </div>

        {/* Select Permission Sub-header + Select All */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Select Permission
            </h2>
            {selectedCount > 0 && (
              <span
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="badge border-0 text-xs font-semibold"
              >
                {selectedCount} selected
              </span>
            )}
          </div>

          <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={handleToggleAll}
              className={checkboxBorderClass}
            />
            <span>Select All</span>
          </label>
        </div>

        {/* Permissions Matrix Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="table w-full text-left [&_tr]:border-b-0 [&_th]:border-b-0 [&_td]:border-b-0">
            <thead>
              <tr
                style={{ backgroundColor: "var(--light)" }}
                className="text-slate-800 text-xs font-bold"
              >
                <th className="w-16 py-3.5 text-center">SL.</th>
                <th className="w-60 py-3.5">Setup Role Permissions</th>
                <th className="py-3.5">Permissions</th>
              </tr>
            </thead>

            <tbody className="text-xs sm:text-sm text-slate-700">
              {permissionModules.map((mod, idx) => (
                <motion.tr
                  key={mod.key}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{
                    duration: 0.18,
                    delay: Math.min(idx * 0.012, 0.3),
                  }}
                  className="hover:bg-[var(--light)]/30 transition-colors"
                >
                  <td className="text-center font-medium text-slate-600 py-3">
                    {idx + 1}
                  </td>

                  <td className="font-medium text-slate-800 whitespace-nowrap py-3">
                    {mod.label}
                  </td>

                  <td className="py-3">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                      {mod.actions.map((act) => {
                        const checked = Boolean(
                          permissionsMatrix[mod.key]?.[act]
                        );
                        return (
                          <label
                            key={act}
                            className="inline-flex items-center gap-2 text-xs sm:text-[13px] text-slate-700 cursor-pointer select-none"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                handleTogglePermission(mod.key, act)
                              }
                              className={checkboxBorderClass}
                            />
                            <span>{actionLabels[act]}</span>
                          </label>
                        );
                      })}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Buttons: Reset & Update */}
        <div className="flex items-center justify-center gap-3 pt-3">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleReset}
            style={{
              borderColor: "var(--secondary)",
              color: "var(--secondary)",
            }}
            className="btn btn-sm bg-white border rounded-lg px-6 font-semibold hover:bg-indigo-50"
          >
            Reset
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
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
              "Update"
            )}
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}