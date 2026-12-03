"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiHome, FiLayout, FiShoppingBag } from "react-icons/fi";
import { useAuth } from "@/lib/auth-context";
import NavbarWrapper from "@/components/shared/NavbarWrapper";
import FooterWrapper from "@/components/shared/FooterWrapper";
import SuperAdminSidebar from "@/app/super-admin/Sidebar";
import SuperAdminTopbar from "@/app/super-admin/Topbar";
import BusinessAdminSidebar from "@/app/(business-admin)/[slug]/admin/Sidebar";
import BusinessAdminTopbar from "@/app/(business-admin)/[slug]/admin/Topbar";
import { usePathname } from "next/navigation";

const emptySubscribe = () => () => {};

function useIsMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function DisconnectedIllustration() {
  return (
    <svg
      viewBox="0 0 540 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-md lg:max-w-lg h-auto select-none"
      aria-label="Disconnected plug illustration"
    >
      <path
        d="M395 88H435C441.627 88 447 82.6274 447 76C447 69.8588 442.387 64.7959 436.437 64.0846C434.234 55.4176 426.373 49 417 49C406.564 49 398.007 56.9854 397.081 67.185C396.4 67.0631 395.708 67 395 67C389.201 67 384.5 71.701 384.5 77.5C384.5 83.299 389.201 88 395 88Z"
        fill="#F1F5F9"
      />
      <ellipse cx="275" cy="274" rx="145" ry="6" fill="#F1F5F9" />
      <g opacity="0.55">
        <rect x="206" y="168" width="10" height="104" rx="3" fill="#E2E8F0" />
        <rect x="314" y="168" width="10" height="104" rx="3" fill="#E2E8F0" />
        <rect x="192" y="178" width="146" height="18" rx="4" fill="#E2E8F0" />
        <path d="M214 178L226 178L216 196L204 196L214 178Z" fill="#CBD5E1" />
        <path d="M244 178L256 178L246 196L234 196L244 178Z" fill="#CBD5E1" />
        <path d="M274 178L286 178L276 196L264 196L274 178Z" fill="#CBD5E1" />
        <path d="M304 178L316 178L306 196L294 196L304 178Z" fill="#CBD5E1" />
        <rect x="192" y="212" width="146" height="18" rx="4" fill="#E2E8F0" />
        <path d="M214 212L226 212L216 230L204 230L214 212Z" fill="#CBD5E1" />
        <path d="M244 212L256 212L246 230L234 230L244 212Z" fill="#CBD5E1" />
        <path d="M274 212L286 212L276 230L264 230L274 212Z" fill="#CBD5E1" />
        <path d="M304 212L316 212L306 230L294 230L304 212Z" fill="#CBD5E1" />
      </g>
      <g stroke="#94A3B8" strokeWidth="2" strokeLinecap="round">
        <line x1="256" y1="74" x2="256" y2="90" />
        <line x1="274" y1="74" x2="274" y2="90" />
        <line x1="234" y1="80" x2="244" y2="92" />
        <line x1="296" y1="80" x2="286" y2="92" />
        <line x1="256" y1="154" x2="256" y2="170" />
        <line x1="274" y1="154" x2="274" y2="170" />
        <line x1="236" y1="164" x2="246" y2="152" />
        <line x1="294" y1="164" x2="284" y2="152" />
      </g>
      <path
        d="M158 122H122C102 122 94 136 94 156V266C94 286 78 292 60 286C42 280 28 286 18 298"
        stroke="#1635C8"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <g>
        <path
          d="M148 164H184L188 262H169L165 198L158 262H139L148 164Z"
          fill="#7B8BA5"
        />
        <line x1="165" y1="196" x2="165" y2="262" stroke="#5B6B85" strokeWidth="1.5" />
        <path
          d="M137 262H158V269C158 271.2 156.2 273 154 273H131C128.5 273 127 271 128 268.8L131 264C132.2 262.7 134.5 262 137 262Z"
          fill="#111827"
        />
        <path
          d="M167 262H188V269C188 271.2 186.2 273 184 273H161C158.5 273 157 271 158 268.8L161 264C162.2 262.7 164.5 262 167 262Z"
          fill="#111827"
        />
        <path
          d="M146 104C146 95 154 89 164 89H172C182 89 188 95 188 104L185 165H147L146 104Z"
          fill="#111827"
        />
        <rect x="160" y="79" width="9" height="12" rx="4" fill="#F6B89E" />
        <circle cx="165" cy="68" r="13" fill="#F6B89E" />
        <path
          d="M151 67C151 57 158 51 168 51C176 51 180 56 179 62C175 60 170 61 167 64C164 62 159 63 158 69C156 71 153 71 151 67Z"
          fill="#111827"
        />
        <circle cx="169" cy="68" r="1.4" fill="#111827" />
        <path
          d="M167 74C169 73 171 73 173 74.5"
          stroke="#111827"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
      <g>
        <rect x="158" y="110" width="18" height="24" rx="4" fill="#1D40D8" />
        <rect x="174" y="102" width="44" height="40" rx="6" fill="#1635C8" />
        <rect x="214" y="96" width="16" height="52" rx="4" fill="#254EDB" />
        <line x1="186" y1="103" x2="186" y2="141" stroke="#0F2596" strokeWidth="2" />
        <line x1="200" y1="103" x2="200" y2="141" stroke="#0F2596" strokeWidth="2" />
      </g>
      <path
        d="M178 106L194 126H209"
        stroke="#111827"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="212" cy="126" r="6.5" fill="#F6B89E" />
      <path
        d="M376 122H404C422 122 430 134 430 154V286C430 318 450 336 476 324C498 314 510 318 524 334"
        stroke="#1635C8"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <g>
        <rect x="282" y="110" width="22" height="6" rx="2" fill="#CBD5E1" />
        <rect x="282" y="128" width="22" height="6" rx="2" fill="#CBD5E1" />
        <rect x="302" y="96" width="16" height="52" rx="4" fill="#254EDB" />
        <rect x="316" y="102" width="44" height="40" rx="6" fill="#1635C8" />
        <rect x="358" y="110" width="18" height="24" rx="4" fill="#1D40D8" />
        <line x1="330" y1="103" x2="330" y2="141" stroke="#0F2596" strokeWidth="2" />
        <line x1="344" y1="103" x2="344" y2="141" stroke="#0F2596" strokeWidth="2" />
      </g>
      <g>
        <path
          d="M383 62C398 62 406 78 403 102C401 112 396 118 391 120C393 106 391 84 381 73L383 62Z"
          fill="#111827"
        />
        <path
          d="M352 162H388L408 262H386L370 198L356 262H334L352 162Z"
          fill="#111827"
        />
        <path
          d="M333 262H355V269C355 271.2 353.2 273 351 273H326C323.5 273 322 271 323 268.8L326 264C327.2 262.7 329.5 262 333 262Z"
          fill="#1E293B"
        />
        <path
          d="M385 262H407V269C407 271.2 405.2 273 403 273H378C375.5 273 374 271 375 268.8L378 264C379.2 262.7 381.5 262 385 262Z"
          fill="#1E293B"
        />
        <path
          d="M350 104C350 95 357 89 367 89H375C385 89 392 95 392 104L390 163H351L350 104Z"
          fill="#CBD5E1"
        />
        <rect x="366" y="79" width="9" height="12" rx="4" fill="#F6B89E" />
        <circle cx="371" cy="68" r="13" fill="#F6B89E" />
        <path
          d="M358 64C359 54 367 49 376 51C383 52 387 58 386 66C382 61 375 60 369 63C365 65 361 65 358 64Z"
          fill="#111827"
        />
        <circle cx="366" cy="68" r="1.4" fill="#111827" />
        <path
          d="M362 74C364 73 366 73 368 74.5"
          stroke="#111827"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M360 106L340 106L323 102"
          stroke="#F6B89E"
          strokeWidth="8.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M362 106L348 106"
          stroke="#CBD5E1"
          strokeWidth="13"
          strokeLinecap="round"
        />
        <circle cx="321" cy="102" r="6" fill="#F6B89E" />
      </g>
    </svg>
  );
}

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
          © 2026{" "}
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

function SuperAdminErrorLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="min-h-screen flex bg-base-100 text-base-content">
      <SuperAdminSidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />
      <div className="flex flex-1 flex-col min-w-0">
        <SuperAdminTopbar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex-1 p-4 sm:p-6 lg:p-8 bg-base-200/40"
        >
          <div className="mx-auto max-w-7xl">{children}</div>
        </motion.main>
        <AdminFooter />
      </div>
    </div>
  );
}

function BusinessAdminErrorLayout({ children, slug }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  return (
    <div className="min-h-screen flex bg-base-100 text-base-content">
      <BusinessAdminSidebar
        slug={slug}
        pathname={pathname}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <div className="flex flex-1 flex-col min-w-0">
        <BusinessAdminTopbar
          slug={slug}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex-1 p-4 sm:p-6 lg:p-8 bg-base-200/40"
        >
          <div className="mx-auto max-w-7xl">{children}</div>
        </motion.main>
        <AdminFooter />
      </div>
    </div>
  );
}

function PublicErrorLayout({ children }) {
  return (
    <div className="min-h-screen bg-base-200/50 flex flex-col">
      <NavbarWrapper />
      <main className="flex-1">{children}</main>
      <FooterWrapper />
    </div>
  );
}

export default function AppErrorView() {
  const { user, loading } = useAuth();
  const mounted = useIsMounted();

  if (!mounted || loading) {
    return (
      <div className="min-h-[82vh] w-full bg-white flex items-center justify-center px-6 py-12">
        <div className="flex items-center justify-center py-10">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      </div>
    );
  }

  const isSuperAdmin = user?.role === "super_admin";
  const isBusinessAdmin = user?.role === "business" || user?.role === "admin";

  const businessSlug = isBusinessAdmin ? user?.slug || user?.id || "" : "";

  const getHomeLink = () => {
    if (isSuperAdmin) return "/super-admin";
    if (isBusinessAdmin) return businessSlug ? `/${businessSlug}/admin` : "/";
    return "/";
  };

  const getHomeLabel = () => {
    if (isSuperAdmin) return "Back to Dashboard";
    if (isBusinessAdmin) return "Back to Store Dashboard";
    return "Back to Homepage";
  };

  const getHomeIcon = () => {
    if (isSuperAdmin) return <FiLayout className="text-base" />;
    if (isBusinessAdmin) return <FiShoppingBag className="text-base" />;
    return <FiHome className="text-base" />;
  };

  const ErrorContent = (
    <div className="min-h-[82vh] w-full bg-white flex items-center justify-center px-6 sm:px-12 lg:px-20 py-12">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-12">
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="space-y-4 text-center lg:text-left"
        >
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-slate-900 leading-tight tracking-tight">
            Oops!
            <br />
            Something Went Wrong!
          </h1>

          <p className="text-sm sm:text-base text-slate-400 max-w-md mx-auto lg:mx-0">
            Do not worry, return to the dashboard to get back on track!
          </p>

          <div className="pt-3">
            <Link href={getHomeLink()} className="inline-block">
              <motion.span
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2.5 bg-[#1635C8] hover:bg-[#1129A6] text-white text-sm font-semibold px-6 py-3 rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                {getHomeIcon()}
                <span>{getHomeLabel()}</span>
              </motion.span>
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="flex items-center justify-center lg:justify-end"
        >
          <DisconnectedIllustration />
        </motion.div>
      </div>
    </div>
  );

  if (isSuperAdmin) {
    return <SuperAdminErrorLayout>{ErrorContent}</SuperAdminErrorLayout>;
  }

  if (isBusinessAdmin) {
    return (
      <BusinessAdminErrorLayout slug={businessSlug}>
        {ErrorContent}
      </BusinessAdminErrorLayout>
    );
  }

  return <PublicErrorLayout>{ErrorContent}</PublicErrorLayout>;
}