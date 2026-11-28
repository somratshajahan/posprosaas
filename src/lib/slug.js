export function toStoreSlug(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getShopPath(slug = "") {
  const clean = toStoreSlug(slug) || "store";
  return `/shop/${clean}`;
}

export function getStoreAdminPath(slug = "") {
  const clean = toStoreSlug(slug) || "store";
  return `/${clean}/admin`;
}