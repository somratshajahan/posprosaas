"use client";

import React from "react";
import { usePathname } from "next/navigation";
import logo from "../../assets/logo.png";
import { LuLogIn } from "react-icons/lu";
import { motion } from "motion/react";
import Link from "next/link";
import Image from "next/image";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Who are we", href: "/about-us" },
  { label: "Pricing", href: "/pricing" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact-us", href: "/contact-us" },
];

const Navbar = () => {
  const pathname = usePathname();

  const isActiveLink = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="navbar sticky top-0 z-30 bg-base-100/95 backdrop-blur-xs border-b border-base-200 shadow-xs px-4 sm:px-8 lg:px-20"
    >
      {/* Left: Mobile Dropdown + Brand Logo */}
      <div className="navbar-start">
        <div className="dropdown">
          <motion.div
            whileTap={{ scale: 0.92 }}
            tabIndex={0}
            role="button"
            aria-label="Menu"
            className="btn btn-ghost lg:hidden text-primary"
          >
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h8m-8 6h16"
              />
            </svg>
          </motion.div>

          <ul
            tabIndex={-1}
            className="menu menu-sm dropdown-content bg-base-100 rounded-2xl z-40 mt-3 w-56 p-2.5 shadow-lg border border-base-200 space-y-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActiveLink(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`rounded-xl px-3.5 py-2 text-base font-semibold transition-colors ${
                      active
                        ? "bg-primary/10 text-primary font-bold"
                        : "text-base-content/80 hover:bg-primary/5 hover:text-primary"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <Link href="/" aria-label="Home" className="flex items-center">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Image
              src={logo}
              alt="PharmaPOS logo"
              width={4000}
              height={200}
              priority
              className="h-12 sm:h-14 lg:h-16 w-auto object-contain"
            />
          </motion.div>
        </Link>
      </div>

      {/* Center: Desktop Navigation Links */}
      <nav aria-label="Primary Navigation" className="navbar-center hidden lg:flex">
        <ul className="flex items-center gap-2 xl:gap-4 px-1">
          {NAV_ITEMS.map((item) => {
            const active = isActiveLink(item.href);
            return (
              <li key={item.href} className="relative">
                <motion.div
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 420, damping: 26 }}
                >
                  <Link
                    href={item.href}
                    className={`relative inline-flex items-center px-3.5 py-2 rounded-xl text-base xl:text-lg font-semibold transition-colors ${
                      active
                        ? "text-primary"
                        : "text-base-content/80 hover:text-primary hover:bg-primary/5"
                    }`}
                  >
                    <span>{item.label}</span>

                    {active && (
                      <motion.span
                        layoutId="navbarActiveIndicator"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute left-3 right-3 -bottom-0.5 h-0.5 rounded-full bg-primary"
                      />
                    )}
                  </Link>
                </motion.div>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Right: Login CTA */}
      <div className="navbar-end">
        <motion.div
          whileHover={{ scale: 1.05, y: -1 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: "spring", stiffness: 400, damping: 24 }}
        >
          <Link
            href="/login"
            className="inline-flex justify-center items-center gap-2 rounded-xl bg-primary hover:bg-primary/90 text-[#DBEAFE] px-4 sm:px-5 py-2 sm:py-2.5 text-base sm:text-lg font-semibold shadow-xs transition-colors"
          >
            <LuLogIn className="text-xl sm:text-2xl shrink-0" />
            <span>Login</span>
          </Link>
        </motion.div>
      </div>
    </motion.header>
  );
};

export default Navbar;