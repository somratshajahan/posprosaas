"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

const thirdPartyServices = [
  { name: "Google Play Services", url: "https://policies.google.com/privacy" },
  {
    name: "Google Analytics for Firebase",
    url: "https://firebase.google.com/policies/analytics",
  },
  {
    name: "Firebase Crashlytics",
    url: "https://firebase.google.com/support/privacy/",
  },
];

const dataPurposes = [
  {
    title: "App functionality:",
    description:
      "Used for features in your app, for example, to enable functionality or authenticate users.",
  },
  {
    title: "Analytics:",
    description:
      "Used to collect data about how users use the app, or how the app performs. For example, to see how many users are using a particular feature, to monitor app health, to diagnose and fix bugs or crashes, or to make future performance improvements.",
  },
  {
    title: "Developer communications:",
    description:
      "Used to send news or notifications about the Quizys app. For example, sending a push notification to inform users about an important security update or informing users about new features in the Quizys app.",
  },
  {
    title: "Fraud prevention, security, and compliance:",
    description:
      "Used for fraud prevention, security, or compliance with laws. For example, monitoring failed login attempts to identify possible fraudulent activity.",
  },
  {
    title: "Account management:",
    description:
      "Used for the setup or management of user accounts. For example, to enable users to create accounts, add information to accounts that you provide for use across our services, log in to the Quizys app, or verify their credentials.",
  },
];

export default function TermsAndConditions() {
  return (
    <section className="min-h-screen bg-base-100 text-base-content pb-20">
      {/* Top Gradient Banner with Breadcrumb */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        style={{
          background:
            "linear-gradient(90deg, var(--light) 0%, #F8FAFC 50%, #FCE7F3 100%)",
        }}
        className="w-full py-6 px-4 rounded-b-2xl border-b border-light flex justify-center items-center"
      >
        <div className="breadcrumbs text-xs sm:text-sm font-semibold text-slate-800">
          <ul>
            <li>
              <Link
                href="/"
                className="text-2xl hover:text-primary transition-colors"
              >
                Home
              </Link>
            </li>
            <li className="text-2xl text-secondary">Terms of Service</li>
          </ul>
        </div>
      </motion.div>

      {/* Main Content Container */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-3xl mx-auto px-5 sm:px-8 mt-12 sm:mt-16"
      >
        {/* Main Title */}
        <motion.div variants={itemVariants} className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Terms And Conditions
          </h1>
          <div
            className="h-1 w-14 rounded-full mt-2.5"
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
          />
        </motion.div>

        {/* Intro Paragraphs */}
        <motion.div
          variants={itemVariants}
          className="space-y-4 text-xs sm:text-sm leading-relaxed text-slate-600"
        >
          <p>
            <span className="font-semibold text-slate-800">QUIZYS.IN</span>{" "}
            built the Quizys app as a Commercial app. This SERVICE is provided by
            QUIZYS.IN and is intended for use as is. This page is used to inform
            visitors regarding my policies with the collection, use, and
            disclosure of Personal Information if anyone decided to use my
            Service.
          </p>
          <p>
            If you choose to use my Service, then you agree to the collection
            and use of information in relation to this policy. The Personal
            Information that I collect is used for providing and improving the
            Service. I will not use or share your information with anyone except
            as described in this Privacy Policy.
          </p>
        </motion.div>

        {/* Section 1: Information Collection and Use */}
        <motion.div variants={itemVariants} className="mt-8 space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <span
              className="w-1.5 h-5 rounded-full inline-block"
              style={{ backgroundColor: "var(--primary)" }}
            />
            Information Collection and Use
          </h2>

          <div className="space-y-3.5 text-xs sm:text-sm leading-relaxed text-slate-600">
            <p>
              For a better experience, while using our Service, I may require
              you to provide us with certain personally identifiable
              information, including but not limited to location, number, email.
              The information that I request will be retained on your device and
              is not collected by me in any way.
            </p>
            <p>
              The app does use third party services that may collect information
              used to identify you.
            </p>
            <p className="font-medium text-slate-700">
              Link to privacy policy of third party service providers used by
              the app:
            </p>

            {/* DaisyUI Styled Third-Party Service Badges/Links */}
            <ul className="space-y-2 pt-1">
              {thirdPartyServices.map((service) => (
                <motion.li
                  key={service.name}
                  whileHover={{ x: 4 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <a
                    href={service.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-primary hover:text-secondary transition-colors"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: "var(--secondary)" }}
                    />
                    {service.name}
                  </a>
                </motion.li>
              ))}
            </ul>

            <p className="pt-2">
              I want to inform you that whenever you use my Service, in a case
              of an error in the app I collect data and information (through
              third party products) on your phone called Log Data. This Log Data
              may include information such as your device Internet Protocol
              (&ldquo;IP&rdquo;) address, device name, operating system version,
              the configuration of the app when utilizing my Service, the time
              and date of your use of the Service, and other statistics.
            </p>
          </div>
        </motion.div>

        {/* Section 2: Why is this user data collected? */}
        <motion.div variants={itemVariants} className="mt-8 space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <span
              className="w-1.5 h-5 rounded-full inline-block"
              style={{ backgroundColor: "var(--secondary)" }}
            />
            Why is this user data collected?
          </h2>

          <div className="space-y-3.5 text-xs sm:text-sm leading-relaxed text-slate-600">
            <div className="inline-block">
              <span
                className="badge border-0 text-xs font-medium py-3 px-3"
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
              >
                This collected data is processed ephemerally
              </span>
            </div>

            <div className="space-y-3.5 pt-1">
              {dataPurposes.map((item, idx) => (
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                >
                  <span className="font-semibold text-slate-800">
                    {item.title}
                  </span>{" "}
                  {item.description}
                </motion.p>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}