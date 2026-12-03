"use client";

import { useParams } from "next/navigation";
import ProductList from "@/components/products/ProductList";

export default function BusinessProductListPage() {
  const { slug } = useParams();
  const baseHref = slug ? `/${slug}/admin` : "/admin";

  return <ProductList baseHref={baseHref} />;
}
