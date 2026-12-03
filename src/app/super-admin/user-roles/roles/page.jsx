"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiEdit, FiUserPlus } from "react-icons/fi";
import { rolesApi } from "@/lib/api";

export default function RolesListPage() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const data = await rolesApi.list();
      setRoles(data.roles || []);
    } catch (err) {
      console.error("Failed to fetch roles:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this role?")) return;
    try {
      await rolesApi.delete(id);
      setRoles((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      console.error("Failed to delete role:", err);
      alert("Failed to delete role");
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
      <div className="flex items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
          Roles List
        </h1>
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}>
          <Link
            href="/super-admin/user-roles/roles/create"
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm border-0 text-white rounded-lg px-4 font-semibold gap-1.5 shadow-sm hover:opacity-95"
          >
            <FiUserPlus className="text-base" />
            <span>Add New Role</span>
          </Link>
        </motion.div>
      </div>

      {/* Cards Grid */}
      <div className="pt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Add New Role Banner Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          style={{
            background:
              "linear-gradient(115deg, var(--primary) 0%, var(--secondary) 100%)",
          }}
          className="relative min-h-34 rounded-xl p-4 sm:p-5 text-white overflow-hidden flex items-center justify-between gap-3 shadow-xs"
        >
          {/* Decorative Subtle Shapes */}
          <div className="pointer-events-none absolute -right-8 -bottom-10 w-36 h-36 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute right-14 -top-10 w-24 h-24 rounded-full bg-white/10" />

          {/* Left Illustration / Role Icon Badge */}
          <div className="relative z-10 flex items-end gap-2 shrink-0 self-end">
            <div className="w-16 h-20 rounded-t-2xl bg-white/15 backdrop-blur-xs border border-white/25 flex flex-col items-center justify-center p-2 shadow-xs">
              <div className="w-8 h-8 rounded-full bg-light text-primary flex items-center justify-center mb-1">
                <FiUserPlus className="text-base" />
              </div>
              <span className="text-[10px] font-bold tracking-wide text-white/95">
                ROLE
              </span>
            </div>
          </div>

          {/* Right CTA Link & Subtitle */}
          <div className="relative z-10 flex flex-col items-end justify-center text-right">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
              <Link
                href="/super-admin/user-roles/roles/create"
                className="btn btn-sm bg-white hover:bg-light text-primary border-0 rounded-md px-3.5 font-extrabold text-xs tracking-wide shadow-xs"
              >
                ADD NEW ROLE
              </Link>
            </motion.div>
            <p className="text-[11px] sm:text-xs text-white/90 mt-2 font-medium">
              Add role, if it does not exist
            </p>
          </div>
        </motion.div>

        {/* Role Cards */}
        {roles.map((role, idx) => (
          <motion.div
            key={role._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: (idx + 1) * 0.04 }}
            style={{ borderColor: "var(--light)" }}
            className="min-h-34 rounded-xl bg-white border p-4 sm:p-5 flex flex-col justify-between hover:shadow-sm transition-shadow"
          >
            {/* Top Row: Total Users + Avatar Stack */}
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs text-slate-500 font-medium">
                Total {role.usersCount || 0}{" "}
                {(role.usersCount || 0) === 1 ? "user" : "users"}
              </span>

              <div className="flex items-center -space-x-2.5 shrink-0">
                <div
                  style={{
                    backgroundColor: "var(--light)",
                    color: "var(--primary)",
                  }}
                  className="w-8 h-8 rounded-full ring-2 ring-white flex items-center justify-center text-xs font-bold"
                >
                  {role.name.charAt(0).toUpperCase()}
                </div>
              </div>
            </div>

            {/* Middle Row: Role Title */}
            <div className="py-1.5">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                {role.name}
              </h2>
            </div>

            {/* Bottom Row: Edit Role Link */}
            <div className="flex items-center justify-between">
              <Link
                href={`/super-admin/user-roles/roles/${role._id}/edit`}
                style={{ color: "var(--primary)" }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold hover:text-secondary transition-colors"
              >
                <FiEdit className="text-sm" />
                <span>Edit Role</span>
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(role._id)}
                className="text-error hover:bg-error/10 rounded-lg px-2 py-1 text-xs"
              >
                Delete
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}