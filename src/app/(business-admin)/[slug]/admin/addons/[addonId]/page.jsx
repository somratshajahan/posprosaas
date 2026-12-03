"use client";

import React from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";

export default function AddonDetailPage() {
  const params = useParams();
  const addonId = params?.addonId;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="bg-white rounded-2xl border border-[var(--light)] shadow-xs p-4 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
          Add-On Details
        </h1>
        <span className="text-sm text-slate-500">ID: {addonId}</span>
      </div>
      <div className="pt-5 text-center text-slate-500 py-10">
        <p className="text-lg">Add-On detail view coming soon...</p>
      </div>
    </motion.div>
  );
}