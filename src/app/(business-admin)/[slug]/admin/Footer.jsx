"use client";

import { motion } from "framer-motion";

export default function Footer({ settings }) {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      style={{ backgroundColor: "var(--light)" }}
      className="shrink-0 border-t border-slate-200/80 px-4 sm:px-6 py-3.5 text-xs sm:text-sm text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-2 select-none"
    >
      <p className="text-center sm:text-left">{settings.copyright}</p>

      <div className="flex items-center gap-1 text-center sm:text-right">
        <span>{settings.dynamicText}:</span>
        {settings.dynamicLink ? (
          <a
            href={settings.dynamicLink}
            target="_blank"
            rel="noreferrer"
            style={{ color: "var(--secondary)" }}
            className="font-semibold transition-opacity hover:opacity-85 hover:underline"
          >
            {settings.dynamicLinkText}
          </a>
        ) : (
          <span style={{ color: "var(--secondary)" }} className="font-semibold">
            {settings.dynamicLinkText}
          </span>
        )}
      </div>
    </motion.footer>
  );
}