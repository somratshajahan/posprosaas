"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function AdminFooter() {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="footer sm:footer-horizontal items-center justify-between border-t border-base-300 bg-base-100 px-6 py-4 text-sm text-base-content/75"
    >
      <aside className="items-center">
        <p>
          © {new Date().getFullYear()}{" "}
          <span className="font-medium text-base-content">Smart Pos</span>, all
          rights reserved.
        </p>
      </aside>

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

export default function SuperAdminLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex bg-base-100 text-base-content">
      {/* Left Sidebar */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Right Main Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <Topbar onOpenMobileMenu={() => setMobileOpen(true)} />

        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex-1 p-4 sm:p-6 lg:p-8 bg-base-200/40"
        >
          <div className="mx-auto max-w-7xl">{children}</div>
        </motion.main>

        {/* Admin Footer */}
        <AdminFooter />
      </div>
    </div>
  );
}