import { Inter, Hind_Siliguri } from "next/font/google";
import { Toaster } from "sonner";
import "@/app/globals.css";
import NavbarWrapper from "@/components/shared/NavbarWrapper";
import FooterWrapper from "@/components/shared/FooterWrapper";
export const metadata = {
  title: "PharmaPOS SaaS — Multi-Tenant Pharmacy & POS Platform",
  description:
    "Multi-tenant SaaS Pharmacy & POS management system with store-specific routes, plan-gated storefronts, SSLCommerz billing, ads, notifications, and licensed addons.",
};
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

export default function PublicLayout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body className={`min-h-screen bg-base-200/50 text-base-content antialiased ${inter.variable} ${hindSiliguri.variable}`}>
        <NavbarWrapper />
        <main>{children}</main>
        <FooterWrapper />
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}