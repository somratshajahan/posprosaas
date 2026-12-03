"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  FiList,
  FiEye,
  FiEyeOff,
  FiArrowLeft,
} from "react-icons/fi";
import { HiOutlinePhotograph } from "react-icons/hi";
import { staffApi } from "@/lib/api";

const fieldStyle = {
  backgroundColor: "rgba(219, 234, 254, 0.25)",
  borderColor: "var(--light)",
};

const initialFormState = {
  fullName: "",
  phone: "",
  email: "",
  userRole: "",
  status: "Active",
  password: "",
  confirmPassword: "",
  imageFile: null,
  imagePreview: null,
};

export default function EditStaffPage() {
  const params = useParams();
  const router = useRouter();
  const staffId = params.id;

  const [formData, setFormData] = useState(initialFormState);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const previewUrl = useMemo(() => {
    if (formData.imageFile) return URL.createObjectURL(formData.imageFile);
    if (formData.imagePreview) return formData.imagePreview;
    return "";
  }, [formData.imageFile, formData.imagePreview]);

  useEffect(() => {
    if (!previewUrl || formData.imageFile) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl, formData.imageFile]);

  useEffect(() => {
const fetchStaff = async () => {
        try {
          const data = await staffApi.get(staffId);
        if (data.staff) {
          const staff = data.staff;
          setFormData({
            fullName: staff.name || "",
            phone: staff.phone || "",
            email: staff.email || "",
            userRole: staff.role || "",
            status: staff.isActive ? "Active" : "Inactive",
            password: "",
            confirmPassword: "",
            imageFile: null,
            imagePreview: staff.image || null,
          });
        }
      } catch (err) {
        console.error("Failed to fetch staff:", err);
        setFeedback({
          type: "error",
          message: "Failed to load staff member.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStaff();
  }, [staffId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    setFormData((prev) => ({ ...prev, imageFile: file }));
  };

  const handleReset = () => {
    setFormData(initialFormState);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFeedback({ type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });

    if (!formData.fullName.trim() || !formData.email.trim()) {
      setFeedback({
        type: "error",
        message: "Full Name and Email are required.",
      });
      return;
    }

    if (formData.password && formData.password !== formData.confirmPassword) {
      setFeedback({
        type: "error",
        message: "Password and Confirm Password do not match.",
      });
      return;
    }

    setSubmitting(true);

    try {
      const payload = new FormData();
      payload.append("name", formData.fullName.trim());
      payload.append("phone", formData.phone.trim());
      payload.append("email", formData.email.trim());
      payload.append("role", formData.userRole);
      payload.append("isActive", formData.status === "Active");
      if (formData.password) {
        payload.append("password", formData.password);
      }
      if (formData.imageFile) {
        payload.append("image", formData.imageFile);
      }

      const token = localStorage.getItem("auth_token");
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/staff/${staffId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: payload,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.message || "Failed to update staff member.",
        });
        setSubmitting(false);
        return;
      }

      setFeedback({
        type: "success",
        message: "Staff member updated successfully.",
      });

      setTimeout(() => {
        router.push("/super-admin/staff-manager/manage");
        router.refresh();
      }, 600);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to update staff member.",
      });
    } finally {
      setSubmitting(false);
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
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <Link
            href="/super-admin/staff-manager/manage"
            className="btn btn-ghost btn-sm btn-circle text-slate-600 hover:bg-light hover:text-primary"
            aria-label="Back to staff list"
          >
            <FiArrowLeft className="text-base" />
          </Link>
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Edit Staff
          </h1>
        </div>

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}>
          <Link
            href="/super-admin/staff-manager/manage"
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm border-0 text-white rounded-lg px-4 font-semibold gap-1.5 shadow-sm hover:opacity-95"
          >
            <FiList className="text-base" />
            <span>View List</span>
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

      {/* 2-Column Staff Form */}
      <form onSubmit={handleSubmit} className="pt-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          {/* Full Name */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Full Name
              </span>
            </label>
            <input
              type="text"
              name="fullName"
              required
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter Name"
              style={fieldStyle}
              className="input input-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
            />
          </div>

          {/* Phone */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Phone
              </span>
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter Phone Number"
              style={fieldStyle}
              className="input input-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
            />
          </div>

          {/* Email */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Email
              </span>
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter Email Address"
              style={fieldStyle}
              className="input input-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
            />
          </div>

          {/* User Role */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                User Role
              </span>
            </label>
            <select
              name="userRole"
              value={formData.userRole}
              onChange={handleChange}
              style={fieldStyle}
              className="select select-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
            >
              <option value="">Select a role</option>
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="Support Staff">Support Staff</option>
              <option value="Accountant">Accountant</option>
            </select>
          </div>

          {/* Status */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Status
              </span>
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              style={fieldStyle}
              className="select select-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Password (Optional for edit) */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Password <span className="text-slate-400 font-normal">(optional)</span>
              </span>
            </label>
            <div className="relative flex items-center">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Leave blank to keep current"
                style={fieldStyle}
                className="input input-bordered w-full pr-10 rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 text-slate-500 hover:text-primary transition-colors"
              >
                {showPassword ? (
                  <FiEyeOff className="text-base" />
                ) : (
                  <FiEye className="text-base" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Confirm Password
              </span>
            </label>
            <div className="relative flex items-center">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Enter Confirm password"
                style={fieldStyle}
                className="input input-bordered w-full pr-10 rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:ring-2 focus:ring-light focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="absolute right-3 text-slate-500 hover:text-primary transition-colors"
              >
                {showConfirmPassword ? (
                  <FiEyeOff className="text-base" />
                ) : (
                  <FiEye className="text-base" />
                )}
              </button>
            </div>
          </div>

          {/* Image Input + Preview Box */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                Image
              </span>
            </label>

            <div className="flex items-center gap-2.5">
              <label
                style={{
                  borderColor: "var(--light)",
                  backgroundColor: "rgba(219, 234, 254, 0.2)",
                }}
                className="flex-1 h-11 rounded-lg border flex items-center overflow-hidden cursor-pointer hover:border-primary transition-colors"
              >
                <span
                  style={{
                    backgroundColor: "var(--light)",
                    color: "var(--primary)",
                  }}
                  className="h-full px-3.5 flex items-center text-xs font-semibold shrink-0 border-r border-light"
                >
                  Choose file
                </span>
                <span className="px-3 text-xs text-slate-500 truncate">
                  {formData.imageFile
                    ? formData.imageFile.name
                    : "No file chosen"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              <div
                style={{
                  borderColor: "var(--light)",
                  backgroundColor: "rgba(219, 234, 254, 0.25)",
                }}
                className="w-12 h-11 rounded-lg border flex items-center justify-center overflow-hidden shrink-0"
              >
                {previewUrl ? (
                  <Image
                    src={previewUrl}
                    alt="Staff preview"
                    width={48}
                    height={44}
                    unoptimized
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400">
                    <HiOutlinePhotograph className="text-base" />
                    <span className="text-[7px] font-bold leading-none mt-0.5 uppercase">
                      No Image
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Buttons: Reset & Save */}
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
            disabled={submitting}
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm border-0 text-white rounded-lg px-6 font-semibold shadow-sm hover:opacity-95"
          >
            {submitting ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              "Save Changes"
            )}
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}