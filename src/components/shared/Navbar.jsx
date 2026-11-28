import React from 'react';

import logo from "../../assets/logo.png";
import { LuLogIn } from "react-icons/lu";
import * as motion from "motion/react-client";
import Link from 'next/link';
import Image from 'next/image';

const navLinks = (
  <>
    <li>
      <Link className="text-xl font-semibold text-primary" href="/">
        Home
      </Link>
    </li>

    <li>
      <Link className="text-xl font-semibold text-primary" href="about-us">
        Who are we
      </Link>
    </li>
    <li>
      <Link className="text-xl font-semibold text-primary" href="pricing">
        Pricing
      </Link>
    </li>

    <li>
      <Link className="text-xl font-semibold text-primary" href="blogs">
        Blogs
      </Link>
    </li>
    <li>
      <Link className="text-xl font-semibold text-primary" href="contact-us">
        Contact-us
      </Link>
    </li>
  </>
);
const Navbar = () => {
    return (
        <div className="navbar bg-base-100 shadow-sm px-20">
        <div className="navbar-start">
          <div className="dropdown">
            <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden">
              <svg
                aria-label="Menu"
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {" "}
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h8m-8 6h16"
                />{" "}
              </svg>
            </div>
            <ul
              tabIndex={-1}
              className="menu  menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow"
            >
              {navLinks}
            </ul>
          </div>
          <Link href="/" aria-label="Home">
            <Image
              src={logo}
              alt="PharmaPOS logo"
              width={4000}
              height={200}
              className="h-16 w-auto object-contain"
            />
          </Link>
        </div>
        <div className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal px-1">{navLinks}</ul>
        </div>
        <div className="navbar-end">
          <motion.div whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}>
            <Link
              href="/login"
              className="flex justify-center rounded-xl bg-primary text-[#DBEAFE] px-4 py-2 items-center gap-2 text-xl font-semibold"
            >
              <LuLogIn className="font-semibold text-2xl" />
              <span>login</span>
            </Link>
          </motion.div>
        </div>
      </div>
    );
};

export default Navbar;