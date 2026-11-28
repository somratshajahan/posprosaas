"use client";

import {
  Globe,
  MessageCircle,
  Pill,
  Share2,
  Video,
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import Image from "next/image";
import logo from "../../assets/logo.png"

const emptySubscribe = () => () => {};

function useCurrentYear() {
  return useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => 2026
  );
}

const leftFeatures = [
  { label: "Sales", href: "#features" },
  { label: "Parties", href: "#features" },
  { label: "Purchase", href: "#features" },
  { label: "Products", href: "#features" },
  { label: "Due List", href: "#features" },
  { label: "Income", href: "#features" },
];

const rightFeatures = [
  { label: "Expense", href: "#features" },
  { label: "Stock", href: "#features" },
  { label: "Loss/Profit", href: "#features" },
  { label: "Report", href: "#features" },
  { label: "47+ Languages", href: "#features" },
  { label: "Dashboard", href: "#features" },
];

const quickLinks = [
  { label: "About us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Terms And Conditions", href: "/terms-conditions" },
  { label: "Privacy Policy", href: "/privacy-policy" },
];

const socialLinks = [
  { name: "Website", href: "https://example.com", Icon: Globe },
  { name: "Community", href: "https://example.com", Icon: Share2 },
  { name: "Support Chat", href: "https://example.com", Icon: MessageCircle },
  { name: "Video Guides", href: "https://example.com", Icon: Video },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function Footer() {
  const year = useCurrentYear();

  return (
    <footer className="footer-section relative overflow-hidden bg-[#07132A] text-white">
      {/* Subtle Decorative Accent Shapes using --primary & --secondary */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-secondary/20 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 pb-6 pt-14 sm:px-6 lg:px-8 lg:pt-16">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          className="grid grid-cols-1 gap-10 md:grid-cols-12 lg:gap-8"
        >
          {/* Brand & Social Column */}
          <motion.div variants={itemVariants} className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
            
              <Image height={40} width={200} src={logo} alt="logo"></Image>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-6 text-white/75">
              Smart SaaS – We Build Modern Web, POS &amp; Pharmacy Management
              Solutions.
            </p>

            {/* daisyUI Social Buttons */}
            <div className="mt-5 flex items-center gap-2.5">
              {socialLinks.map(({ name, href, Icon }) => (
                <motion.a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={name}
                  whileHover={{ y: -3, scale: 1.06 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="btn btn-circle btn-sm border-white/15 bg-white/10 text-white hover:border-primary hover:bg-primary hover:text-white"
                >
                  <Icon size={15} />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Features of our app (2 Sub-columns) */}
          <motion.div variants={itemVariants} className="md:col-span-5">
            <h3 className="text-base font-bold text-white">
              Features of our app
            </h3>

            <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2.5 text-sm">
              <ul className="space-y-2.5">
                {leftFeatures.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-white/75 transition-colors hover:text-light hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <ul className="space-y-2.5">
                {rightFeatures.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-white/75 transition-colors hover:text-light hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div variants={itemVariants} className="md:col-span-3">
            <h3 className="text-base font-bold text-white">Quick Links</h3>

            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-white/75 transition-colors hover:text-light hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 border-t border-white/15 pt-6 text-center text-xs text-white/70 sm:text-sm">
          <p>© {year} Smart Pos, all rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}