
"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { blogs, recentBlogs } from "./blog-data";

const tags = [
  "Meat",
  "Post Sale",
  "Shop",
  "Grocery",
  "payslip",
  "payment",
  "Inventory",
  "Trends to Watch",
  "Grocery",
  "Risks of Inventory",
  "Six curiosity",
  "Customer Service in Retail",
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 30,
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

const BlogsPage = () => {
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
            <li className="text-2xl text-primary">Blog</li>
          </ul>
        </div>
      </motion.div>

      {/* Blog Content */}
      <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 items-start gap-6 lg:grid-cols-3">

        {/* Main Blog Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-2"
        >
          {blogs.map((blog) => (
            <motion.article
              key={blog.id}
              variants={cardVariants}
              whileHover={{ y: -5 }}
              className="group overflow-hidden rounded-xl border border-base-200 bg-base-100 shadow-sm transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10"
            >
              {/* Blog Image */}
              <Link
                href={`/blogs/${blog.id}`}
                className="relative block aspect-16/10 overflow-hidden"
              >
                <Image
                  src={blog.image}
                  alt={blog.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </Link>

              {/* Blog Details */}
              <div className="p-4">

                {/* Date */}
                <div className="mb-2 flex items-center gap-1.5 text-xs text-base-content/50">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                  {blog.date}
                </div>

                {/* Title */}
                <Link href={`/blogs/${blog.id}`}>
                  <h3 className="line-clamp-2 text-sm font-bold leading-5 text-base-content transition-colors duration-300 group-hover:text-primary">
                    {blog.title}
                  </h3>
                </Link>

                {/* Description */}
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-base-content/60">
                  {blog.description}
                </p>

                {/* Read More */}
                <Link
                  href={`/blogs/${blog.id}`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary transition-all duration-300 hover:gap-2 hover:text-secondary"
                >
                  Read More
                  <span>→</span>
                </Link>

              </div>
            </motion.article>
          ))}
        </motion.div>

        {/* Right Sidebar */}
        <motion.aside
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="space-y-6"
        >

          {/* Recent Blogs */}
          <div className="space-y-3">
            <motion.h3
              variants={cardVariants}
              className="text-lg font-bold text-base-content"
            >
              Recent Blogs
            </motion.h3>

            {recentBlogs.map((blog) => (
              <motion.article
                key={blog.id}
                variants={cardVariants}
                whileHover={{ x: 4 }}
                className="group flex gap-3 overflow-hidden rounded-xl border border-base-200 bg-base-100 p-2 shadow-sm transition-all duration-300 hover:border-primary/30 hover:shadow-md"
              >
                {/* Thumbnail */}
                <Link
                  href={`/blogs/${blog.id}`}
                  className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg"
                >
                  <Image
                    src={blog.image}
                    alt={blog.title}
                    fill
                    sizes="80px"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </Link>

                {/* Details */}
                <div className="min-w-0 flex-1 py-1">

                  <p className="mb-1 flex items-center gap-1 text-[10px] text-base-content/50">
                    <span>◷</span>
                    {blog.date}
                  </p>

                  <Link href={`/blogs/${blog.id}`}>
                    <h4 className="line-clamp-2 text-xs font-bold leading-4 text-base-content transition-colors group-hover:text-primary">
                      {blog.title}
                    </h4>
                  </Link>

                  <Link
                    href={`/blogs/${blog.id}`}
                    className="mt-1 inline-block text-[11px] font-semibold text-primary hover:text-secondary"
                  >
                    Read More →
                  </Link>

                </div>
              </motion.article>
            ))}
          </div>

          {/* Blog Tags */}
          <motion.div
            variants={cardVariants}
            className="space-y-3"
          >
            <h3 className="text-lg font-bold text-base-content">
              Signs
            </h3>

            <div className="flex flex-wrap gap-2">
              {tags.map((tag, index) => (
                <Link
                  href={`/blogs?tag=${encodeURIComponent(tag)}`}
                  key={`${tag}-${index}`}
                  className="rounded-md border border-primary bg-primary px-3 py-2 text-xs font-medium text-white transition-all duration-300 hover:-translate-y-1 hover:border-secondary hover:bg-secondary hover:shadow-md hover:shadow-primary/20"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </motion.div>

        </motion.aside>

      </div>
    </section>
  );
};

export default BlogsPage;
