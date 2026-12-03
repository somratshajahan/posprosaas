"use client";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  ShoppingCart,
  Star,
  X,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Dashboard from "@/assets/dashboard.jpg";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import TestimonialSection from "@/components/shared/Pagination";

// features
const features = [
  { name: "Sales", icon: "🛒", color: "bg-indigo-50" },
  { name: "Parties", icon: "👨‍👩‍👧", color: "bg-pink-50" },
  { name: "Purchase", icon: "🛍️", color: "bg-emerald-50" },
  { name: "Products", icon: "📦", color: "bg-orange-50" },
  { name: "Due List", icon: "🧾", color: "bg-purple-50" },
  { name: "Purchase List", icon: "📑", color: "bg-cyan-50" },
  { name: "Sales List", icon: "💰", color: "bg-amber-50" },
  { name: "Ledger", icon: "📚", color: "bg-green-50" },
  { name: "Stock", icon: "📦", color: "bg-orange-50" },
  { name: "Loss/Profit", icon: "📊", color: "bg-purple-50" },
  { name: "Expiring", icon: "💊", color: "bg-red-50" },
  { name: "Reports", icon: "📈", color: "bg-sky-50" },
  { name: "Inventory Sales", icon: "🧮", color: "bg-sky-50" },
  { name: "100+ Languages", icon: "🌐", color: "bg-emerald-50" },
  { name: "Multi Currency", icon: "💲", color: "bg-orange-50" },
  { name: "More Features...", icon: "⊞", color: "bg-violet-50" },
];

//payment method
const paymentMethods = [
  {
    name: "Stripe",
    style: "text-[#635BFF] text-3xl font-extrabold tracking-tight",
  },
  { name: "paytm", style: "text-[#203B70] text-3xl font-extrabold" },
  { name: "toyyibPay", style: "text-[#5544C8] text-xl font-bold" },
  { name: "paystack", style: "text-[#0B2538] text-xl font-extrabold" },
  { name: "mollie", style: "text-[#FF8B32] text-3xl font-bold" },
  { name: "💸 Manual", style: "text-slate-800 text-xl font-bold" },
  { name: "mercado pago", style: "text-[#2874C8] text-lg font-bold" },
  { name: "PhonePe", style: "text-[#6739B7] text-xl font-bold" },
  { name: "instamojo", style: "text-[#35436A] text-xl font-extrabold" },
  { name: "Razorpay", style: "text-[#2861B5] text-xl font-extrabold" },
  { name: "PayPal", style: "text-[#173D75] text-2xl font-bold italic" },
  { name: "🌿 thawani pay", style: "text-[#71B95A] text-lg font-semibold" },
  { name: "SSLCOMMERZ", style: "text-[#2861A7] text-lg font-extrabold" },
  { name: "Flutterwave", style: "text-[#45405C] text-lg font-semibold" },
];

// Pricing Plans
const plans = [
  {
    name: "Free",
    slug: "free",
    price: "0 AED",
    duration: "7 days",
    features: [
      ["User & Staff Accounts: 1 administrator account", true],
      ["Product Limit: Up to 500 products", true],
      ["Reports & Analytics: Daily summaries and essential insights", true],
      ["Backup & Security: Standard security with manual backups", true],
      ["Customer Support: Self-service FAQs and community support", true],
    ],
  },
  {
    name: "Basic (Standard)",
    slug: "standard",
    price: "10 MAD",
    duration: "30 days",
    features: [
      ["User & Staff Accounts: Up to 3 users with role-based access", true],
      ["Product Limit: Up to 1,000 products", true],
      ["Reports & Analytics: Monthly reports with CSV and Excel exports", true],
      ["Backup & Security: Weekly automated backups to the configured storage", true],
      ["Customer Support: Email and ticket support within 24–48 hours", true],
    ],
  },
  {
    name: "Premium (Pro / Business)",
    slug: "premium",
    price: "60 MAD",
    duration: "180 days",
    popular: true,
    features: [
      ["User & Staff Accounts: Unlimited users with custom roles", true],
      ["Products & Storage: Unlimited products and storage", true],
      ["Reports & Analytics: Advanced dashboard, profit and loss, and PDF/Excel reports", true],
      ["Backup & Security: Daily automated backups to the configured storage and two-factor authentication (2FA)", true],
      ["Customer Support: 24/7 priority WhatsApp and phone support with dedicated onboarding", true],
    ],
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 40,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 25,
    scale: 0.9,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: "easeOut",
    },
  },
};

// blog section
const featuredPosts = [
  {
    id: 1,
    slug: "how-pharmacy-software-improves-daily-operations",
    date: "06 Feb, 2025",
    title: "How can pharmacy management software improve daily operations?",
    excerpt:
      "Streamline medicine stock tracking, barcode billing, and expiry alerts so your counter runs faster with fewer errors.",
    image:
      "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    slug: "smart-mobile-inventory-for-modern-pharmacies",
    date: "06 Feb, 2025",
    title: "How can pharmacy management software improve daily workflow?",
    excerpt:
      "Monitor live sales, reorder points, and supplier dues from anywhere using a clean mobile and web dashboard.",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80",
  },
];

const compactPosts = [
  {
    id: 3,
    slug: "reduce-medicine-wastage-with-expiry-tracking",
    date: "06 Feb, 2025",
    title: "How can pharmacy management software...",
    image:
      "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: 4,
    slug: "faster-billing-and-customer-ledger",
    date: "06 Feb, 2025",
    title: "How can pharmacy management software...",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: 5,
    slug: "daily-profit-and-loss-reports-explained",
    date: "06 Feb, 2025",
    title: "How can pharmacy management managements...",
    image:
      "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=300&q=80",
  },
];

const HomePage = () => {
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  useEffect(() => {
    if (!isVideoOpen) return;

    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setIsVideoOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isVideoOpen]);
  return (
    <div>
      <section className="px-4 py-4 sm:px-6 lg:px-8">
        <div className="relative mx-auto min-h-107 max-w-350 overflow-hidden rounded-2xl bg-linear-to-r from-[#dff3f1] via-[#f4f9f7] to-[#f8ece8] px-4 pt-12 sm:px-8 sm:pt-14 lg:min-h-[500px] lg:px-12 lg:pt-10">
          {/* Decorative Elements */}
          <div className="absolute left-10 top-5 hidden grid-cols-6 gap-3 opacity-40 sm:grid">
            {Array.from({ length: 24 }).map((_, i) => (
              <span key={i} className="h-2 w-2 rounded-full bg-white" />
            ))}
          </div>

          {/* Floating Icons */}
          <div className="absolute left-[6%] top-20 hidden h-12 w-12 items-center justify-center rounded-full bg-white shadow-md md:flex">
            💊
          </div>

          <div className="absolute right-[3%] top-12 hidden h-12 w-12 items-center justify-center rounded-full bg-white shadow-md md:flex">
            💊
          </div>

          {/* Hero Content */}
          <div className="relative z-10 mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-gray-950 sm:text-4xl md:text-5xl lg:text-[52px]">
              Modern Online Software for
              <span className="block">Pharmacy Management</span>
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-xs leading-6 text-gray-600 sm:text-sm">
              PharmaPOS is a fully featured pharmacy management software with
              powerful dashboard, inventory management, sales tracking and
              business analytics.
            </p>

            {/* Buttons */}
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
              <Link
                href="/pricing"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#008572]"
              >
                Buy Now
                <ShoppingCart size={16} />
              </Link>

                  <>
      <button
        onClick={() => setIsVideoOpen(true)}
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-800 transition hover:text-secondary"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white shadow-md">
          <Play size={16} fill="currentColor" />
        </span>
        Watch Video
      </button>

      <AnimatePresence>
        {isVideoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsVideoOpen(false)}
            className="fixed inset-0 z-9999 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl rounded-xl bg-white p-3 shadow-2xl sm:p-4"
            >
              <button
                onClick={() => setIsVideoOpen(false)}
                className="absolute -right-2 -top-12 flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 shadow-lg hover:bg-primary hover:text-white sm:-right-3 sm:-top-3 sm:z-10"
              >
                <X size={22} />
              </button>

              <div className="relative aspect-video w-full overflow-hidden bg-black">
                <iframe
                  src="https://www.youtube.com/embed/EEryt_-M-6Q?autoplay=1"
                  title="Product Demo Video"
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="relative mx-auto mt-8 w-full max-w-143 sm:mt-10 lg:mt-12">
            <div className="overflow-hidden rounded-t-xl border border-white/70 shadow-xl">
              <Image
                src={Dashboard}
                alt="PharmaPOS Dashboard Preview"
                width={1200}
                height={800}
                priority
                className="h-auto w-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section */}

      <section id="features" className="bg-white px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl">
          {/* Section Heading */}
          <div className="mb-7 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Our Amazing <span className="text-primary">Features</span>
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">
              Everything you need to manage your pharmacy business efficiently
              in one place.
            </p>
          </div>

          {/* Features Grid */}
          <div className="mx-auto grid max-w-8xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.name}
                className={`${feature.color} group flex min-h-25 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg p-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-md`}
              >
                {/* Icon */}
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white bg-white/80 text-xl shadow-sm transition-transform duration-300 group-hover:scale-110">
                  {feature.icon}
                </div>

                {/* Feature Name */}
                <span className="text-center text-xs font-medium text-slate-800">
                  {feature.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}

      <section
        id="pricing"
        className="bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="mx-auto max-w-5xl">
          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-2xl text-center font-bold tracking-tight text-slate-900 sm:text-3xl">
              Our <span className="text-[#2563EB]">Pricing Plans</span>
            </h2>

            <p className="mt-2 text-sm text-center text-slate-500 mb-4">
              We offer flexible pricing plans to suit the diverse needs of our
              clients.
            </p>
          </motion.div>

          {/* Pricing Cards */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="mx-auto grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {plans.map((plan) => (
              <motion.div
                key={plan.name}
                variants={cardVariants}
                whileHover={{
                  y: -8,
                  scale: 1.02,
                  transition: { duration: 0.25 },
                }}
                whileTap={{ scale: 0.98 }}
                className={`card relative overflow-hidden border bg-white shadow-sm transition-shadow hover:shadow-xl ${
                  plan.popular
                    ? "border-[#2563EB] shadow-md"
                    : "border-slate-200"
                }`}
              >
                {/* Popular Badge */}
                {plan.popular && (
                  <div className="absolute right-0 top-0 rounded-bl-lg bg-[#2563EB] px-3 py-1 text-xs font-semibold text-white">
                    Popular
                  </div>
                )}

                {/* Header */}
                <div className="bg-[#DBEAFE] px-4 py-5 text-center">
                  <h3 className="text-sm font-bold text-slate-900">
                    {plan.name}
                  </h3>

                  <div className="mt-1 flex items-baseline justify-center gap-1">
                    <span className="text-2xl font-bold text-[#2563EB] sm:text-3xl">
                      {plan.price}
                    </span>

                    <span className="text-xs text-slate-600">
                      / {plan.duration}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="card-body gap-4 p-4 sm:p-5">
                  <ul className="flex-1 space-y-3">
                    {plan.features.map(([text, included]) => (
                      <li
                        key={text}
                        className="flex items-start gap-2 text-xs text-slate-600"
                      >
                        {included ? (
                          <CheckCircle2
                            size={16}
                            className="mt-0.5 shrink-0 text-[#2563EB]"
                          />
                        ) : (
                          <XCircle
                            size={16}
                            className="mt-0.5 shrink-0 text-red-500"
                          />
                        )}
                        <span>{text}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Button */}
                  <Link
                    href={`/register?plan=${plan.slug}`}
                    className={`btn btn-sm mt-3 w-full border-[#2563EB] ${
                      plan.popular
                        ? "bg-[#2563EB] text-white hover:bg-[#4F46E5]"
                        : "bg-white text-[#2563EB] hover:bg-[#DBEAFE]"
                    }`}
                  >
                    Buy it now
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* payment method section */}

      <section
        id="payment-methods"
        className="relative isolate overflow-hidden bg-linear-to-br from-[#079E91] via-[#0DAE9B] to-[#10B8A5] px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        {/* Decorative Background */}
        <div className="pointer-events-none absolute -left-32 -top-36 -z-10 h-80 w-80 rounded-full bg-white/5" />

        <div className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-white/5" />

        {/* Dots */}
        <div className="pointer-events-none absolute left-0 top-0 -z-10 grid grid-cols-7 gap-3 p-3 opacity-20">
          {Array.from({ length: 35 }).map((_, i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-white" />
          ))}
        </div>

        <div className="pointer-events-none absolute bottom-0 right-0 -z-10 grid grid-cols-7 gap-3 p-3 opacity-20">
          {Array.from({ length: 35 }).map((_, i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-white" />
          ))}
        </div>

        {/* Bottom Circles */}
        <div className="pointer-events-none absolute -bottom-24 -left-16 -z-10 h-48 w-48 rounded-full border border-white/30 sm:h-64 sm:w-64" />
        <div className="pointer-events-none absolute -bottom-20 -left-12 -z-10 h-36 w-36 rounded-full border border-white/30 sm:h-52 sm:w-52" />

        <div className="pointer-events-none absolute -bottom-24 -right-16 -z-10 h-48 w-48 rounded-full border border-white/30 sm:h-64 sm:w-64" />
        <div className="pointer-events-none absolute -bottom-20 -right-12 -z-10 h-36 w-36 rounded-full border border-white/30 sm:h-52 sm:w-52" />

        <div className="relative mx-auto max-w-6xl">
          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mx-auto mb-10 max-w-2xl text-center sm:mb-14"
          >
            <h2 className="text-2xl font-bold leading-tight text-white sm:text-3xl md:text-4xl lg:text-[42px]">
              14+ Multiple <span className="text-orange-400">Payment</span>{" "}
              Methods
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/90 sm:text-base">
              This platform you can access your account anywhere, anytime to
              manage your business with Acnoo Pharmacy app.
            </p>
          </motion.div>

          {/* Payment Methods Grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
          >
            {paymentMethods.map((payment) => (
              <motion.div
                key={payment.name}
                variants={itemVariants}
                whileHover={{
                  y: -6,
                  scale: 1.04,
                  transition: { duration: 0.2 },
                }}
                className="flex min-h-19 cursor-pointer items-center justify-center rounded-lg border border-white/40 bg-white px-2 py-4 shadow-sm transition-shadow hover:shadow-xl sm:min-h-21 sm:px-3"
              >
                <span className={`text-center ${payment.style}`}>
                  {payment.name}
                </span>
              </motion.div>
            ))}

            {/* More Coming Soon */}
            <motion.div
              variants={itemVariants}
              whileHover={{ y: -6, scale: 1.04 }}
              className="flex min-h-19 cursor-pointer items-center justify-center rounded-lg border border-white/40 bg-white px-2 py-4 text-center shadow-sm transition-shadow hover:shadow-xl sm:min-h-21"
            >
              <span className="text-sm font-semibold leading-5 text-[#4F46E5]">
                More Coming
                <br />
                Soon...
              </span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Testimonial Section */}
      <TestimonialSection></TestimonialSection>

      {/* Blog section */}
    <section
      id="blog"
      className="bg-base-100 px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mb-8 flex flex-wrap items-center justify-between gap-4"
        >
          <h2 className="text-2xl font-bold tracking-tight text-base-content sm:text-3xl">
            Our Latest{" "}
            <span className="text-primary">Blog Posts</span>
          </h2>

          <Link
            href="/blog"
            className="btn btn-sm border-0 bg-primary px-4 font-semibold text-white hover:bg-secondary"
          >
            View All
            <ArrowRight size={15} />
          </Link>
        </motion.div>

        {/* Main 12-Column Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          className="grid grid-cols-1 gap-5 lg:grid-cols-12"
        >
          {/* Left & Middle Large Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
            {featuredPosts.map((post) => (
              <motion.article
                key={post.id}
                variants={cardVariants}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="card group overflow-hidden rounded-2xl border border-base-200 bg-base-100 shadow-sm transition-shadow duration-300 hover:shadow-lg"
              >
                <figure className="relative h-48 w-full overflow-hidden bg-light sm:h-52">
                  <Image
                    src={post.image}
                    alt={post.title}
                    width={600}
                    height={360}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </figure>

                <div className="card-body flex-1 p-5">
                  <div className="flex items-center gap-1.5 text-xs text-base-content/60">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full  text-primary">
                      <Clock size={12} />
                    </span>
                    <span>{post.date}</span>
                  </div>

                  <h3 className="mt-1 line-clamp-2 text-base font-bold leading-snug text-base-content transition-colors group-hover:text-primary sm:text-lg">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>

                  <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-5 text-base-content/65 sm:text-sm">
                    {post.excerpt}
                  </p>

                  <div className="mt-3">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:text-secondary hover:underline sm:text-sm"
                    >
                      Read More
                      <ChevronRight size={15} />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          {/* Right Column: 3 Compact Cards */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-4">
            {compactPosts.map((post) => (
              <motion.article
                key={post.id}
                variants={cardVariants}
                whileHover={{ x: -4 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="group flex items-center gap-3.5 rounded-2xl border border-base-200 bg-base-100 p-2.5 shadow-sm transition-shadow duration-300 hover:shadow-md"
              >
                <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-light sm:w-32">
                  <Image
                    src={post.image}
                    alt={post.title}
                    width={200}
                    height={140}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="min-w-0 flex-1 py-0.5 pr-1">
                  <div className="flex items-center gap-1 text-[11px] text-base-content/60">
                    <Clock size={12} className="shrink-0 text-primary" />
                    <span>{post.date}</span>
                  </div>

                  <h4 className="mt-1 line-clamp-2 text-xs font-bold leading-snug text-base-content transition-colors group-hover:text-primary sm:text-sm">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h4>

                  <Link
                    href={`/blog/${post.slug}`}
                    className="mt-1.5 inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:text-secondary hover:underline"
                  >
                    Read More
                    <ChevronRight size={14} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
    </div>
  );
};

export default HomePage;
