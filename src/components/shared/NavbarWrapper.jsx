"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";


export default function NavbarWrapper() {
  const pathname = usePathname();


  if (pathname?.startsWith("/super-admin")) {
    return null;
  }

  return <Navbar />;
}