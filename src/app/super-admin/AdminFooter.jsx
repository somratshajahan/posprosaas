"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function AdminFooter() {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="footer sm:footer-horizontal items-center justify-between border-t border-base-300 bg-base-100 px-6 py-4 text-sm text-base-content/75"
    >
      {/* Left: Copyright */}
      <aside className="items-center">
        <p>
          © {new Date().getFullYear()}{" "}
          <span className="font-medium text-base-content">Smart Pos</span>, all
          rights reserved.
        </p>
      </aside>

      {/* Right: Development By Credit */}
      <nav className="flex items-center gap-1">
        <span>Development By:</span>
        <Link
          href="/"
          className="link link-hover font-medium text-primary transition-colors"
        >
          smart pos
        </Link>
      </nav>
    </motion.footer>
  );
}