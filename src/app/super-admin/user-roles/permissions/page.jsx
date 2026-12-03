"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { staffApi, rolesApi } from "@/lib/api";

const fieldStyle = {
  backgroundColor: "rgba(219, 234, 254, 0.25)",
  borderColor: "var(--light)",
};

export default function PermissionsPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [staffData, rolesData] = await Promise.all([
        staffApi.list({ page: 1, limit: 1000 }),
        rolesApi.list(),
      ]);
      setUsers(staffData.staff || []);
      setRoles(rolesData.roles || []);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUserChange = (e) => {
    const userId = e.target.value;
    setSelectedUserId(userId);
    setFeedback({ type: "", message: "" });

    const matchedUser = users.find((u) => u._id === userId);
    if (matchedUser?.role) {
      setSelectedRole(matchedUser.role);
    }
  };

  const handleCancel = () => {
    setSelectedUserId("");
    setSelectedRole("");
    setFeedback({ type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });

    if (!selectedUserId || !selectedRole) {
      setFeedback({
        type: "error",
        message: "Please select both User and Role.",
      });
      return;
    }

    setSaving(true);
    try {
      await staffApi.update(selectedUserId, { role: selectedRole });
      
      setFeedback({
        type: "success",
        message: "User role permission saved successfully.",
      });

      setTimeout(() => {
        fetchData(); // Refresh data
      }, 500);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to update permission.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        style={{ borderColor: "var(--light)" }}
        className="bg-white rounded-2xl border shadow-xs p-4 sm:p-6"
      >
        <div className="flex items-center justify-center py-10">
          <span className="loading loading-spinner loading-lg text-[var(--primary)]" />
        </div>
      </motion.div>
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
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
          Permissions
        </h1>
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

      {/* Permissions Form */}
      <form onSubmit={handleSubmit} className="pt-5 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          {/* User * */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                User <span className="text-error font-bold">*</span>
              </span>
            </label>
            <select
              required
              value={selectedUserId}
              onChange={handleUserChange}
              style={fieldStyle}
              className="select select-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--light)] focus:outline-none transition-all"
            >
              <option value="">-Select User-</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>

          {/* Role * */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Role <span className="text-error font-bold">*</span>
              </span>
            </label>
            <select
              required
              value={selectedRole}
              onChange={(e) => {
                setSelectedRole(e.target.value);
                setFeedback({ type: "", message: "" });
              }}
              style={fieldStyle}
              className="select select-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--light)] focus:outline-none transition-all"
            >
              <option value="">-Select Role-</option>
              {roles.map((role) => (
                <option key={role._id} value={role.name}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Footer Buttons: Cancel & Save */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleCancel}
            style={{
              borderColor: "var(--secondary)",
              color: "var(--secondary)",
            }}
            className="btn btn-sm bg-white border rounded-lg px-6 font-semibold hover:bg-indigo-50"
          >
            Cancel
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
              "Save"
            )}
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}