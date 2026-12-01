import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import fetchProducts from "../data/fetchProducts";
import Edit from "../components/edit";
import { apiRequest } from "../api/client";
import Modal from "../components/ui/Modal";

const ProductContext = createContext();

export function ProductProvider({ children }) {
    const [products, setProducts] = useState([]);
    const [editingProduct, setEditingProduct] = useState(null);
    const editingRefetchRef = useRef(null);

    const refreshProducts = useCallback(async () => {
        const list = await fetchProducts();
        setProducts(list);
        return list;
    }, []);

    const mapProductToFormValues = (p) => ({
        ProductName: p.productName || p.ProductName || "",
        StorageId: p.StorageId || p.storageId || "",
        Category: String(p.Category ?? p.category ?? ""),
        BuyCount: p.buyCount ?? p.BuyCount ?? 0,
        BuyPrice: p.BuyPrice ?? p.buyPrice ?? "",
        ReferencePrice: p.ReferencePrice ?? p.referencePrice ?? "",
        SalePrice: p.SalePrice ?? p.salePrice ?? "",
        Link: p.Link && p.Link !== "undefined" ? p.Link : "",
        Description: p.Description ?? p.description ?? "",
        ProductImg: p.ProductImg || null,
        id: p.id ?? p.ProductId ?? null,
    });

    const openEdit = async (product, options = {}) => {
        try {
            const data = await apiRequest(`/api/get_product.php?id=${product.id}`);
            setEditingProduct(mapProductToFormValues(data.product));
            editingRefetchRef.current = typeof options.refetch === "function" ? options.refetch : null;
        } catch (err) {
            alert(err.message);
        }
    };

    const handleClose = () => {
        setEditingProduct(null);
        editingRefetchRef.current = null;
    };

    const handleSaved = async () => {
        setEditingProduct(null);
        try {
            if (editingRefetchRef.current) {
                const updated = await editingRefetchRef.current();
                if (Array.isArray(updated)) setProducts(updated);
            } else {
                await refreshProducts();
            }
        } catch (err) {
            console.error("handleSaved error:", err);
        } finally {
            editingRefetchRef.current = null;
        }
    };

    const handleIncreaseStock = async (productId) => {
        setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, buyCount: p.buyCount + 1 } : p)));
        try {
            await apiRequest("/api/increase_stock.php", {
                method: "POST",
                body: JSON.stringify({ id: productId, increment: 1 }),
            });
        } catch (err) {
            console.error(err);
            await refreshProducts();
            alert(err.message || "خطا در ذخیره موجودی در سرور");
        }
    };

    const handleDecreaseStock = async (productId) => {
        const target = products.find((p) => p.id === productId);
        if (target && target.buyCount <= 0) return;

        setProducts((prev) =>
            prev.map((p) => (p.id === productId ? { ...p, buyCount: Math.max(0, p.buyCount - 1) } : p))
        );
        try {
            await apiRequest("/api/decrease_stock.php", {
                method: "POST",
                body: JSON.stringify({ id: productId, decrement: 1 }),
            });
        } catch (err) {
            console.error(err);
            await refreshProducts();
            alert(err.message || "خطا در ذخیره موجودی در سرور");
        }
    };

    return (
        <ProductContext.Provider
            value={{
                products,
                setProducts,
                refreshProducts,
                openEdit,
                editingProduct,
                handleClose,
                handleSaved,
                handleIncreaseStock,
                handleDecreaseStock,
            }}
        >
            {children}

            {editingProduct && (
                <Modal onClose={handleClose}>
                    <Edit
                        productToEdit={editingProduct}
                        onClose={handleClose}
                        onSaved={handleSaved}
                    />
                </Modal>
            )}
        </ProductContext.Provider>
    );
}

export function useProducts() {
    return useContext(ProductContext);
}
