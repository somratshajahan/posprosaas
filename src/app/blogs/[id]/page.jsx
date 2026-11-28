
"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import { blogs, recentBlogs } from "../blog-data";

const BlogsDetailsContent = () => {
  const { id } = useParams();
  const blog = blogs.find((item) => String(item.id) === id);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    comment: "",
  });

  const [comments, setComments] = useState(blog?.comments || []);

  const labelClass =
    "mb-2 block text-sm font-semibold text-base-content";

  const inputClass =
    "input input-bordered h-11 w-full rounded-lg border border-base-300 bg-base-100 px-4 text-sm text-base-content placeholder:text-base-content/40 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/10 transition-all duration-300";

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newComment = {
      id: Date.now(),
      name: formData.fullName,
      email: formData.email,
      message: formData.comment,
      date: new Date().toLocaleDateString(),
    };

    setComments((prev) => [...prev, newComment]);

    setFormData({
      fullName: "",
      email: "",
      comment: "",
    });
  };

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

  if (!blog) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-base-content/60">Blog not found.</p>
      </div>
    );
  }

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

            <li>
              <Link
                href="/blogs"
                className="text-2xl text-primary hover:text-secondary"
              >
                Blogs
              </Link>
            </li>

            <li className="text-2xl max-w-48 truncate text-primary">
              Blog Details
            </li>
          </ul>
        </div>
      </motion.div>

      {/* Blog Details Content */}
      <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 items-start gap-8 lg:grid-cols-3">

        {/* Main Blog Content */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="min-w-0 lg:col-span-2"
        >

          {/* Blog Article */}
          <motion.article
            variants={itemVariants}
            className="overflow-hidden rounded-xl border border-base-300 bg-base-100 shadow-sm"
          >

            {/* Featured Image */}
            <div className="group relative aspect-video w-full overflow-hidden bg-base-200">
              <Image
                src={blog.image}
                alt={blog.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>

            {/* Article Information */}
            <div className="p-5 sm:p-6">

              {/* Date & Category */}
              <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-base-content/50">

                <span className="flex items-center gap-1.5">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="15"
                    height="15"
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
                </span>

                {blog.category && (
                  <span className="rounded-md bg-primary/10 px-2.5 py-1 font-semibold text-primary">
                    {blog.category}
                  </span>
                )}

                {blog.author && (
                  <span>By {blog.author}</span>
                )}

              </div>

              {/* Title */}
              <h1 className="text-xl font-bold leading-snug text-base-content sm:text-2xl">
                {blog.title}
              </h1>

              {/* Description */}
              <p className="mt-3 text-sm leading-7 text-base-content/65">
                {blog.description}
              </p>

              {/* Blog Content */}
              {blog.content?.length > 0 && (
                <div className="mt-6 space-y-6">
                  {blog.content.map((item, index) => (
                    <div key={index}>
                      <h2 className="mb-2 text-lg font-bold text-base-content">
                        {item.heading}
                      </h2>

                      <p className="text-sm leading-7 text-base-content/65">
                        {item.paragraph}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Tags */}
              {blog.tags?.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-base-300 pt-5">
                  <span className="text-sm font-semibold text-base-content">
                    Tags:
                  </span>

                  {blog.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="rounded-md bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

            </div>
          </motion.article>

          {/* Comments Section */}
          <motion.div
            variants={itemVariants}
            className="mt-7 rounded-xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6"
          >

            {/* Comment Heading */}
            <div className="border-b border-base-300 pb-4">
              <h2 className="text-lg font-bold text-base-content">
                {comments.length} Comments
              </h2>

              <p className="mt-1 text-xs text-base-content/50">
                Join the conversation and share your thoughts.
              </p>
            </div>

            {/* Existing Comments */}
            {comments.length > 0 && (
              <div className="space-y-4 py-5">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="flex gap-3 border-b border-base-200 pb-4 last:border-0"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                      {comment.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-base-content">
                          {comment.name}
                        </h4>

                        <span className="text-xs text-base-content/40">
                          {comment.date}
                        </span>
                      </div>

                      <p className="mt-2 text-sm leading-6 text-base-content/65">
                        {comment.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Leave a Comment */}
            <div className="mt-5">
              <h3 className="text-base font-bold text-base-content">
                Leave a comment here
              </h3>

              <p className="mt-1 text-xs text-base-content/50">
                Your email address will not be published.
              </p>

              {/* Comment Form */}
              <form
                onSubmit={handleSubmit}
                className="mt-5 space-y-4"
              >

                {/* Name & Email */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className={labelClass}>
                      Full Name <span className="text-error">*</span>
                    </label>

                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Email <span className="text-error">*</span>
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
                  </div>

                </div>

                {/* Comment */}
                <div>
                  <label className={labelClass}>
                    Comment <span className="text-error">*</span>
                  </label>

                  <textarea
                    name="comment"
                    value={formData.comment}
                    onChange={handleChange}
                    placeholder="Enter your comment"
                    required
                    rows={4}
                    className="textarea textarea-bordered min-h-28 w-full resize-y rounded-lg border border-base-300 bg-base-100 px-4 py-3 text-sm text-base-content placeholder:text-base-content/40 transition-all duration-300 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/10"
                  />
                </div>

                {/* Submit Button */}
                <div>
                  <button
                    type="submit"
                    className="btn h-11 min-h-11 rounded-lg border-0 bg-[#2563EB] px-6 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#4F46E5] hover:shadow-lg"
                  >
                    Send Message
                    <span className="ml-1 text-lg">→</span>
                  </button>
                </div>

              </form>
            </div>

          </motion.div>

        </motion.div>

        {/* Right Sidebar */}
        <motion.aside
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-7"
        >

          {/* Recent Posts */}
          <div>
            <motion.h3
              variants={itemVariants}
              className="mb-4 text-base font-bold text-base-content"
            >
              Recent Posts
            </motion.h3>

            <div className="space-y-3">

              {recentBlogs
                .filter((item) => item.id !== blog.id)
                .slice(0, 4)
                .map((item) => (
                  <motion.article
                    key={item.id}
                    variants={itemVariants}
                    whileHover={{ x: 4 }}
                    className="group flex gap-3 overflow-hidden rounded-xl border border-base-200 bg-base-100 p-2 shadow-sm transition-all duration-300 hover:border-primary/30 hover:shadow-md"
                  >

                    {/* Thumbnail */}
                    <Link
                      href={`/blogs/${item.id}`}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg"
                    >
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="80px"
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </Link>

                    {/* Details */}
                    <div className="min-w-0 flex-1 py-1">

                      <p className="mb-1 flex items-center gap-1 text-[10px] text-base-content/50">
                        ◷ {item.date}
                      </p>

                      <Link href={`/blogs/${item.id}`}>
                        <h4 className="line-clamp-2 text-xs font-bold leading-4 text-base-content transition-colors group-hover:text-primary">
                          {item.title}
                        </h4>
                      </Link>

                      <Link
                        href={`/blogs/${item.id}`}
                        className="mt-1 inline-block text-[11px] font-semibold text-primary hover:text-secondary"
                      >
                        Read More →
                      </Link>

                    </div>
                  </motion.article>
                ))}

            </div>
          </div>

          {/* Blog Categories */}
          <motion.div
            variants={itemVariants}
            className="rounded-xl border border-base-200 bg-base-100 p-4"
          >
            <h3 className="mb-4 text-base font-bold text-base-content">
              Blog Categories
            </h3>

            <div className="flex flex-wrap gap-2">
              {[...new Set(recentBlogs.map((item) => item.category).filter(Boolean))]
                .map((category) => (
                  <Link
                    key={category}
                    href={`/blogs?category=${encodeURIComponent(category)}`}
                    className="rounded-md border border-primary bg-primary px-3 py-2 text-xs font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:border-secondary hover:bg-secondary"
                  >
                    {category}
                  </Link>
                ))}
            </div>
          </motion.div>

          {/* Back to Blog */}
          <Link
            href="/blogs"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-primary px-4 py-3 text-sm font-semibold text-primary transition-all duration-300 hover:bg-primary hover:text-white"
          >
            ← View All Blogs
          </Link>

        </motion.aside>

      </div>
    </section>
  );
};

const BlogsDetails = () => (
  <Suspense
    fallback={
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-base-content/60">Loading blog...</p>
      </div>
    }
  >
    <BlogsDetailsContent />
  </Suspense>
);

export default BlogsDetails;
