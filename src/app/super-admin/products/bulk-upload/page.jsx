import BulkProductUpload from "@/components/products/BulkProductUpload";

export default function SuperAdminBulkUploadProductsPage() {
  return (
    <BulkProductUpload
      listHref="/super-admin/products/all-products"
    />
  );
}
