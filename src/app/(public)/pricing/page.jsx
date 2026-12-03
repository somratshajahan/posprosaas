"use client";
import Link from "next/link";
import { motion } from "motion/react";

const pricingPlans = [
  {
    name: "Free",
    slug: "free",
    price: "0 AED",
    duration: "7 days",
    features: [
      { name: "User & Staff Accounts: 1 administrator account", included: true },
      { name: "Product Limit: Up to 500 products", included: true },
      { name: "Reports & Analytics: Daily summaries and essential insights", included: true },
      { name: "Backup & Security: Standard security with manual backups", included: true },
      { name: "Customer Support: Self-service FAQs and community support", included: true },
    ],
  },
  {
    name: "Basic (Standard)",
    slug: "standard",
    price: "10 MAD",
    duration: "30 days",
    features: [
      { name: "User & Staff Accounts: Up to 3 users with role-based access", included: true },
      { name: "Product Limit: Up to 1,000 products", included: true },
      { name: "Reports & Analytics: Monthly reports with CSV and Excel exports", included: true },
      { name: "Backup & Security: Weekly automated backups to the configured storage", included: true },
      { name: "Customer Support: Email and ticket support within 24–48 hours", included: true },
    ],
  },
  {
    name: "Premium (Pro / Business)",
    slug: "premium",
    price: "60 MAD",
    duration: "180 days",
    features: [
      { name: "User & Staff Accounts: Unlimited users with custom roles", included: true },
      { name: "Products & Storage: Unlimited products and storage", included: true },
      { name: "Reports & Analytics: Advanced dashboard, profit and loss, and PDF/Excel reports", included: true },
      { name: "Backup & Security: Daily automated backups to the configured storage and two-factor authentication (2FA)", included: true },
      { name: "Customer Support: 24/7 priority WhatsApp and phone support with dedicated onboarding", included: true },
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
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};
const PricingPage = () => {
    return (
        <section className="w-full bg-base-100 px-4 py-10 sm:px-6 lg:px-8">

      {/* Breadcrumb */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mx-auto max-w-7xl rounded-xl bg-linear-to-r from-[#DBEAFE]/60 via-base-200/50 to-[#4F46E5]/10 py-8"
      >
        <div className="breadcrumbs flex justify-center text-center text-sm font-semibold">
          <ul>
            <li>
              <Link
                href="/"
                className="text-2xl text-primary hover:text-secondary"
              >
                Home
              </Link>
            </li>
            <li className="text-2xl text-primary">
              Pricing Plan
            </li>
          </ul>
        </div>
      </motion.div>

      {/* Heading */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="mx-auto mt-10 max-w-xl text-center"
      >
        <motion.h2
          variants={cardVariants}
          className="text-3xl font-bold text-base-content sm:text-4xl"
        >
          Our <span className="text-primary">Pricing</span> Plans
        </motion.h2>

        <motion.p
          variants={cardVariants}
          className="mt-3 text-sm leading-6 text-base-content/60"
        >
          We Offer flexible pricing plans to suit the diverse
          needs of our clients.
        </motion.p>
      </motion.div>

      {/* Pricing Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="mx-auto mt-10 grid max-w-5xl grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {pricingPlans.map((plan, index) => (
          <motion.div
            key={plan.name}
            variants={cardVariants}
            whileHover={{
              y: -8,
              transition: { duration: 0.3 },
            }}
            className="group flex h-full flex-col overflow-hidden rounded-xl border border-base-300 bg-base-100 shadow-sm transition-shadow duration-300 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
          >

            {/* Card Header */}
            <div className="bg-linear-to-b from-[#DBEAFE]/50 to-[#2563EB]/15 px-4 py-5 text-center transition-colors duration-300 group-hover:from-[#DBEAFE] group-hover:to-[#2563EB]/20">

              <h3 className="text-sm font-bold tracking-wide text-base-content">
                {plan.name}
              </h3>

              <div className="mt-2 flex items-baseline justify-center gap-1">
                <span className="text-3xl font-extrabold text-primary">
                  {plan.price}
                </span>

                <span className="text-xs font-medium text-base-content/70">
                  / {plan.duration}
                </span>
              </div>

            </div>

            {/* Features */}
            <div className="flex flex-1 flex-col p-5">

              <ul className="flex-1 space-y-3">
                {plan.features.map((feature, featureIndex) => (
                  <li
                    key={featureIndex}
                    className="flex items-start gap-2.5 text-sm"
                  >

                    {feature.included ? (
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-success text-[10px] font-bold text-white">
                        ✓
                      </span>
                    ) : (
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-error text-[10px] font-bold text-white">
                        ✕
                      </span>
                    )}

                    <span
                      className={
                        feature.included
                          ? "text-base-content/80"
                          : "text-base-content/50"
                      }
                    >
                      {feature.name}
                    </span>

                  </li>
                ))}
              </ul>

              {/* Buy Button */}
              <div className="mt-6">
                <Link
                  href={`/checkout?plan=${plan.slug}`}
                  className="flex h-11 w-full items-center justify-center rounded-lg border border-primary bg-transparent text-sm font-semibold text-primary transition-all duration-300 hover:bg-primary hover:text-white hover:shadow-md hover:shadow-primary/20"
                >
                  Buy It Now
                  <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </div>

            </div>
          </motion.div>
        ))}
      </motion.div>

    </section>
    );
};

export default PricingPage;