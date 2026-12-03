
"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { useState } from "react";
import Contact from "../../../assets/contact.svg";

const ContactUsPage = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    company: "",
    message: "",
  });

  // Common Input Styles
  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-800";

  const inputClass =
    "input input-bordered h-11 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 placeholder:text-gray-400 transition-all duration-300 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/10";

  // Handle Input Change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle Form Submit
  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Contact Form Data:", formData);

    // Connect your API here
  };

  // Animation Variants
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.12,
      },
    },
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: 25,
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

  return (
    <section className="w-full bg-base-100 px-4 py-8 sm:px-6 lg:px-8">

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
            <li className="text-2xl text-primary">Contact Us</li>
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
        <motion.span
          variants={itemVariants}
          className="mb-2 inline-block text-sm font-semibold uppercase tracking-widest text-primary"
        >
          Contact Us
        </motion.span>

        <motion.h2
          variants={itemVariants}
          className="text-3xl font-bold text-base-content sm:text-4xl"
        >
          Get In Touch
        </motion.h2>

        <motion.p
          variants={itemVariants}
          className="mx-auto mt-3 max-w-md text-sm leading-6 text-base-content/60"
        >
          We will help a clients problems to develop the products they
          have with high quality to change the appearance.
        </motion.p>
      </motion.div>

      {/* Contact Content */}
      <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 items-stretch gap-8 md:grid-cols-2 lg:gap-12">

        {/* Left Illustration */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex h-full items-stretch justify-center"
        >
          <div className="group relative min-h-125 w-full overflow-hidden rounded-2xl border border-gray-100 bg-linear-to-br from-[#DBEAFE]/40 to-[#4F46E5]/5 p-6 shadow-sm transition-all duration-500 hover:shadow-xl hover:shadow-primary/10 sm:p-10">

            <div className="relative h-full min-h-100 w-full">
              <Image
                src={Contact}
                alt="Contact our team"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-contain transition-transform duration-700 group-hover:scale-105"
              />
            </div>

          </div>
        </motion.div>

        {/* Right Contact Form */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="flex h-full flex-col justify-center"
        >
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* Full Name */}
            <motion.div variants={itemVariants}>
              <label className={labelClass}>
                Full Name <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter full name"
                required
                className={inputClass}
              />
            </motion.div>

            {/* Phone Number */}
            <motion.div variants={itemVariants}>
              <label className={labelClass}>
                Phone Number <span className="text-red-500">*</span>
              </label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter the phone number"
                required
                className={inputClass}
              />
            </motion.div>

            {/* Email */}
            <motion.div variants={itemVariants}>
              <label className={labelClass}>
                Email <span className="text-red-500">*</span>
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email address"
                required
                className={inputClass}
              />
            </motion.div>

            {/* Company */}
            <motion.div variants={itemVariants}>
              <label className={labelClass}>
                Company{" "}
                <span className="font-normal text-gray-400">
                  (Optional)
                </span>
              </label>

              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="Enter the company name"
                className={inputClass}
              />
            </motion.div>

            {/* Message */}
            <motion.div variants={itemVariants}>
              <label className={labelClass}>
                The Message <span className="text-red-500">*</span>
              </label>

              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Enter your message"
                required
                rows={4}
                className="textarea textarea-bordered min-h-32 w-full resize-y rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 transition-all duration-300 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/10"
              />
            </motion.div>

            {/* Submit Button */}
            <motion.div variants={itemVariants}>
              <button
                type="submit"
                className="btn h-11 min-h-11 rounded-lg border-0 bg-[#2563EB] px-8 text-white shadow-md shadow-blue-500/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#4F46E5] hover:shadow-lg"
              >
                Continue
                <span className="text-lg">→</span>
              </button>
            </motion.div>

          </form>
        </motion.div>

      </div>
    </section>
  );
};

export default ContactUsPage;