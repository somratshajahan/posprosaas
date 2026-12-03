'use client'
import Image from "next/image";
import { motion } from "motion/react";
import Link from "next/link";
import About from "../../../assets/about.svg"


  const textVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: "easeOut" },
    },
  };
    const features = [
    "When an unknown printer took a galley of type.",
    "It was popularised in the 1960s with the release.",
    "Thus PageMaker including versions.",
  ];

  const imageVariants = {
    hidden: { opacity: 0, scale: 0.9, x: 40 },
    visible: {
      opacity: 1,
      scale: 1,
      x: 0,
      transition: { duration: 0.9, ease: "easeOut" },
    },
  };
const AboutUsSection = () => {
    return (
        <div>
               <section className="w-full bg-base-100 px-4 py-10 sm:px-6 lg:px-8">

      {/* Breadcrumb */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="mx-auto max-w-7xl rounded-xl bg-linear-to-r from-[#DBEAFE]/60 via-base-200/50 to-[#4F46E5]/10 py-10 text-center"
      >
   <div className="breadcrumbs flex justify-center text-center text-sm font-semibold">
  <ul className="justify-center">
    <li>
      <Link href="/" className="text-2xl text-primary">
        Home
      </Link>
    </li>
    <li className="text-2xl text-primary">About Us</li>
  </ul>
</div>
      </motion.div>

      {/* About Content */}
      <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">

        {/* Left Content */}
        <motion.div
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.15 },
            },
          }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="order-2 lg:order-1"
        >
          {/* Subtitle */}
          <motion.span
            variants={textVariants}
            className="mb-3 inline-block text-sm font-semibold uppercase tracking-wider text-primary"
          >
            About Us
          </motion.span>

          {/* Heading */}
          <motion.h2
            variants={textVariants}
            className="mb-5 text-3xl font-bold leading-tight text-base-content sm:text-4xl"
          >
            Work with us to play the game
            <span className="block text-primary">
              & Earning.
            </span>
          </motion.h2>

          {/* Description */}
          <motion.p
            variants={textVariants}
            className="mb-4 text-sm leading-7 text-base-content/70"
          >
            Lorem Ipsum is simply dummy text of the printing and
            typesetting industry. Lorem Ipsum has been the industry is
            standard dummy text ever since the 1500s, when an unknown
            printer took a galley of type and scrambled it to make a
            type specimen book. It has survived not only five centuries,
            but also the leap into electronic typesetting, remaining
            essentially unchanged. It was popularised in the 1960s
            with the release of Letraset sheets containing Lorem Ipsum
            passages, and more recently with desktop publishing software
            like Aldus PageMaker including versions of Lorem Ipsum.
          </motion.p>

          <motion.p
            variants={textVariants}
            className="mb-5 text-sm leading-7 text-base-content/70"
          >
            Lorem Ipsum is simply dummy text of the printing and
            typesetting industry. Lorem Ipsum has been the industry is
            standard dummy text ever since the 1500s, when an unknown
            printer took a galley of type and scrambled.
          </motion.p>

          {/* Features List */}
          <motion.ul
            variants={textVariants}
            className="space-y-3 text-sm text-base-content/80"
          >
            {features.map((feature, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  ✓
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </motion.ul>

          {/* Button */}
          <motion.div variants={textVariants} className="mt-7">
            <Link
              href="/contact-us"
              className="btn border-0 bg-primary px-7 text-white shadow-lg shadow-primary/20 hover:bg-secondary"
            >
              Contact Us
              <span>→</span>
            </Link>
          </motion.div>
        </motion.div>

        {/* Right Image */}
        <motion.div
          variants={imageVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="group order-1 lg:order-2"
        >
          <div className="relative mx-auto aspect-4/4 w-full max-w-md overflow-hidden rounded-2xl shadow-xl shadow-primary/10">

            <Image
              src={About}
              alt="Our professional team working together"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 group-hover:scale-110"
            />

            {/* Image Overlay */}
            <div className="absolute inset-0 bg-linear-to-t from-primary/20 to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-100" />

          </div>
        </motion.div>

      </div>
    </section>
        </div>
    );
};

export default AboutUsSection;