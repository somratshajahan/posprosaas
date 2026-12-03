"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/lib/auth-context";
import { productsApi } from "@/lib/api";
import { formatMoney } from "@/lib/locale-context";

const formatPrice = (value) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return formatMoney(amount, { maximumFractionDigits: 2 });
};

const toDateInputValue = (value) => {
  if (!value) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

export default function ProductList({ baseHref, superAdmin = false }) {
  const { user } = useAuth();
  const showAllStores = superAdmin || user?.role === "admin";
  const [products, setProducts] = useState([]);
  const [pageSize, setPageSize] = useState(20);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [stockDrafts, setStockDrafts] = useState({});
  const [productDrafts, setProductDrafts] = useState({});
  const [imageDrafts, setImageDrafts] = useState({});
  const [savingStockId, setSavingStockId] = useState("");
  const [savingProductId, setSavingProductId] = useState("");
  const [savingImageId, setSavingImageId] = useState("");
  const [editingImageProduct, setEditingImageProduct] = useState(null);
  const canManageStock = !superAdmin && user?.role === "business";
  const columnCount = 9 + (showAllStores ? 1 : 0) + (canManageStock ? 2 : 0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;

    productsApi
      .list({ page, limit: pageSize, search: query })
      .then((data) => {
        if (!active) return;
        setProducts(data.products || []);
        setPagination(data.pagination || { total: 0, pages: 1 });
        setError("");
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, pageSize, query, refreshKey]);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    try {
      await productsApi.delete(product._id);
      setRefreshKey((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const handleSaveStock = async (product) => {
    const rawStock = stockDrafts[product._id];
    const stock = Number(rawStock);
    if (String(rawStock).trim() === "" || !Number.isFinite(stock) || stock < 0) {
      setError("Stock must be a valid number greater than or equal to 0.");
      return;
    }

    setSavingStockId(product._id);
    setError("");
    try {
      const result = await productsApi.updateStock(product._id, stock);
      setProducts((current) =>
        current.map((item) =>
          item._id === product._id ? { ...item, stock: result.stock } : item
        )
      );
      setStockDrafts((current) => {
        const next = { ...current };
        delete next[product._id];
        return next;
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingStockId("");
    }
  };

  const handleSaveProductDetails = async (product) => {
    const draft = productDrafts[product._id];
    if (!draft) return;
    const salePrice = Number(draft.salePrice);
    if (String(draft.salePrice).trim() === "" || !Number.isFinite(salePrice) || salePrice < 0) {
      setError("Sale price must be a valid non-negative number.");
      return;
    }

    setSavingProductId(product._id);
    setError("");
    try {
      const result = await productsApi.update(product._id, {
        salePrice,
        expiryDate: draft.expiryDate || null,
      });
      setProducts((current) =>
        current.map((item) =>
          item._id === product._id ? result.product : item
        )
      );
      setProductDrafts((current) => {
        const next = { ...current };
        delete next[product._id];
        return next;
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingProductId("");
    }
  };

  const handleSaveImage = async (product) => {
    const imageUrl = imageDrafts[product._id]?.trim() || "";
    if (imageUrl) {
      try {
        const parsedUrl = new URL(imageUrl);
        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          setError("Image URL must use HTTP or HTTPS.");
          return false;
        }
      } catch {
        setError("Enter a valid product image URL.");
        return false;
      }
    }

    setSavingImageId(product._id);
    setError("");
    try {
      const result = await productsApi.update(product._id, { imageUrl });
      setProducts((current) =>
        current.map((item) =>
          item._id === product._id
            ? { ...item, ...result.product, storeName: item.storeName }
            : item
        )
      );
      setImageDrafts((current) => {
        const next = { ...current };
        delete next[product._id];
        return next;
      });
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    } finally {
      setSavingImageId("");
    }
  };

  const openImageEditor = (product) => {
    setImageDrafts((current) => ({
      ...current,
      [product._id]: product.imageUrl || "",
    }));
    setEditingImageProduct(product);
  };

  const closeImageEditor = () => {
    if (editingImageProduct) {
      setImageDrafts((current) => {
        const next = { ...current };
        delete next[editingImageProduct._id];
        return next;
      });
    }
    setEditingImageProduct(null);
  };

  const handleImageEditorSave = async () => {
    if (!editingImageProduct) return;
    const saved = await handleSaveImage(editingImageProduct);
    if (saved) setEditingImageProduct(null);
  };

  const updateProductDraft = (product, field, value) => {
    setProductDrafts((current) => ({
      ...current,
      [product._id]: {
        salePrice:
          current[product._id]?.salePrice ?? String(product.salePrice ?? ""),
        expiryDate:
          current[product._id]?.expiryDate ??
          toDateInputValue(product.expiryDate),
        [field]: value,
      },
    }));
  };

  const totalPages = Math.max(1, pagination.pages || 1);
  const firstResult = pagination.total ? (page - 1) * pageSize + 1 : 0;
  const lastResult = Math.min(page * pageSize, pagination.total);

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Product List</h1>
         
        </div>
        <div className="flex flex-wrap gap-2">

          <Link
            href={superAdmin ? `${baseHref}/products/ad-products` : `${baseHref}/products/create`}
            className="btn btn-sm border-0 text-white"
            style={{ backgroundColor: "var(--primary)" }}
          >
            Add Product
          </Link>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={pageSize}
          onChange={(event) => {
            setPageSize(Number(event.target.value));
            setPage(1);
          }}
          aria-label="Products per page"
          className="select select-bordered select-sm w-28 bg-white"
        >
          {[10, 20, 50, 100].map((size) => (
            <option key={size} value={size}>Show {size}</option>
          ))}
        </select>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, generic, company..."
          aria-label="Search products"
          className="input input-bordered input-sm w-full max-w-sm bg-white"
        />
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="table table-sm w-full">
          <thead>
            <tr className="bg-slate-100 text-left text-xs text-slate-800">
              <th>SL</th>
              <th>Image</th>
              <th>Type</th>
              <th>Product Name</th>
              <th>MG</th>
              <th>Generic Name</th>
              <th>Company Name</th>
              <th>Price</th>
              {canManageStock && <th>Expiry Date</th>}
              {canManageStock && <th>Stock</th>}
              {showAllStores && <th>Store</th>}
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columnCount} className="py-10 text-center">
                  <span className="loading loading-spinner loading-sm text-primary" />
                </td>
              </tr>
            ) : products.length ? (
              products.map((product, index) => (
                <tr key={product._id}>
                  <td>{firstResult + index}</td>
                  <td>
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={`${product.name} product`}
                        width={64}
                        height={64}
                        unoptimized
                        className="h-16 w-16 rounded object-cover"
                      />
                    ) : "—"}
                  </td>
                  <td>{product.medicineType || product.unit || "—"}</td>
                  <td className="font-medium">{product.name}</td>
                  <td>{product.strength || "—"}</td>
                  <td>{product.genericName || "—"}</td>
                  <td>{product.companyName || product.manufacturer || "—"}</td>
                  <td className="whitespace-nowrap">
                    {canManageStock ? (
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={
                          productDrafts[product._id]?.salePrice ??
                          String(product.salePrice ?? "")
                        }
                        onChange={(event) =>
                          updateProductDraft(product, "salePrice", event.target.value)
                        }
                        aria-label={`Sale price for ${product.name}`}
                        className="input input-bordered input-xs w-24 bg-white"
                      />
                    ) : (
                      formatPrice(product.salePrice)
                    )}
                  </td>
                  {canManageStock && (
                    <td>
                      <input
                        type="date"
                        value={
                          productDrafts[product._id]?.expiryDate ??
                          toDateInputValue(product.expiryDate)
                        }
                        onChange={(event) =>
                          updateProductDraft(product, "expiryDate", event.target.value)
                        }
                        aria-label={`Expiry date for ${product.name}`}
                        className="input input-bordered input-xs w-36 bg-white"
                      />
                    </td>
                  )}
                  {canManageStock && (
                    <td>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={stockDrafts[product._id] ?? product.stock ?? 0}
                          onChange={(event) =>
                            setStockDrafts((current) => ({
                              ...current,
                              [product._id]: event.target.value,
                            }))
                          }
                          aria-label={`Stock for ${product.name}`}
                          className="input input-bordered input-xs w-20 bg-white"
                        />
                        {Object.prototype.hasOwnProperty.call(stockDrafts, product._id) && (
                          <button
                            type="button"
                            onClick={() => handleSaveStock(product)}
                            disabled={savingStockId === product._id}
                            className="btn btn-primary btn-xs"
                          >
                            {savingStockId === product._id ? "..." : "Save"}
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                  {showAllStores && <td>{product.storeName || "—"}</td>}
                  <td>
                    <div className="flex items-center gap-1">
                      {superAdmin && (
                        <button
                          type="button"
                          onClick={() => openImageEditor(product)}
                          className="btn btn-ghost btn-xs"
                        >
                          Edit Image
                        </button>
                      )}
                      {canManageStock && productDrafts[product._id] && (
                        <button
                          type="button"
                          onClick={() => handleSaveProductDetails(product)}
                          disabled={savingProductId === product._id}
                          className="btn btn-primary btn-xs"
                        >
                          {savingProductId === product._id ? "..." : "Save"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        disabled={product.isGlobal && user?.role === "business"}
                        className="btn btn-ghost btn-xs text-rose-600"
                      >
                        {product.isGlobal && user?.role === "business" ? "Global" : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columnCount} className="py-10 text-center text-slate-500">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
        <span>Showing {firstResult}–{lastResult} of {pagination.total}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            className="btn btn-sm btn-outline  border-gray-300"
          >
            Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
            className="btn btn-sm btn-outline bg-primary border-none text-white"
          >
            Next
          </button>
        </div>
      </footer>

      {editingImageProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-product-image-title"
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="edit-product-image-title" className="text-lg font-bold text-slate-900">
                  Product image
                </h2>
                <p className="text-sm text-slate-500">{editingImageProduct.name}</p>
              </div>
              <button
                type="button"
                onClick={closeImageEditor}
                className="btn btn-ghost btn-sm"
                aria-label="Close image editor"
              >
                Close
              </button>
            </div>

            <label className="form-control">
              <span className="label-text mb-1 text-sm font-medium">
                ImageBB direct image URL
              </span>
              <input
                type="url"
                value={imageDrafts[editingImageProduct._id] ?? ""}
                onChange={(event) =>
                  setImageDrafts((current) => ({
                    ...current,
                    [editingImageProduct._id]: event.target.value,
                  }))
                }
                placeholder="https://i.ibb.co/..."
                aria-label={`Image URL for ${editingImageProduct.name}`}
                className="input input-bordered w-full bg-white"
              />
            </label>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={closeImageEditor}
                className="btn btn-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImageEditorSave}
                disabled={savingImageId === editingImageProduct._id}
                className="btn btn-primary btn-sm"
              >
                {savingImageId === editingImageProduct._id ? "Saving..." : "Save Image"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
