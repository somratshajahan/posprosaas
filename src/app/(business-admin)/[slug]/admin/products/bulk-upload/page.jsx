"use client";

import { useParams } from "next/navigation";
import BulkProductUpload from "@/components/products/BulkProductUpload";

export default function BulkUploadProductsPage() {
  const { slug } = useParams();
  const baseHref = slug ? `/${slug}/admin` : "/admin";

  return (
    <BulkProductUpload
      listHref={`${baseHref}/products/all-products`}
    />
  );
}
