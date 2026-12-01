import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "./AuthContext";

export const ShopContext = createContext();

const GUEST_CART_KEY = "robotech_guest_cart";

const EMPTY_CART = {
    id: null,
    orderCode: null,
    status: "open",
    locked: false,
    totalAmount: 0,
    payerCardNumber: "",
    payerName: "",
    trackingCode: "",
    paymentNote: "",
    shippingName: "",
    shippingPhone: "",
    shippingAddress: "",
    shippingPostalCode: "",
    submittedAtJalali: "",
    items: [],
};

function readGuestCart() {
    try {
        const raw = localStorage.getItem(GUEST_CART_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeGuestCart(items) {
    try {
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    } catch {
        // ignore storage quota errors
    }
}

export const ShopContextProvider = ({ children }) => {
    const { user, isLoggedIn, isAdmin } = useAuth();
    const [cart, setCart] = useState(EMPTY_CART);
    const [storeCard, setStoreCard] = useState({
        cardNumber: "",
        cardHolder: "",
        bankName: "",
        cardNote: "",
    });
    const [cartLoading, setCartLoading] = useState(false);
    const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
    const [toast, setToast] = useState(null);

    const showToast = useCallback((message, type = "success") => {
        setToast({ id: Date.now(), message, type });
    }, []);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 3500);
        return () => clearTimeout(timer);
    }, [toast]);

    const refreshStoreCard = useCallback(async () => {
        try {
            const data = await apiRequest("/api/settings.php");
            if (data.settings) {
                setStoreCard(data.settings);
            }
        } catch {
            // ignore settings fetch error
        }
    }, []);

    const refreshAdminPendingCount = useCallback(async () => {
        if (!isAdmin) {
            setPendingOrdersCount(0);
            return;
        }
        try {
            const data = await apiRequest("/api/orders.php?scope=admin&status=pending_review");
            setPendingOrdersCount(data.counts?.pending_review ?? 0);
        } catch {
            // ignore
        }
    }, [isAdmin]);

    const buildGuestCartState = useCallback((guestItems) => {
        const normalized = guestItems.map((it) => {
            const count = Number(it.count || 1);
            const salePrice = Number(it.salePrice || 0);
            return {
                ...it,
                count,
                salePrice,
                lineTotal: salePrice * count,
            };
        });
        const totalAmount = normalized.reduce((sum, it) => sum + it.lineTotal, 0);
        return {
            ...EMPTY_CART,
            items: normalized,
            totalAmount,
        };
    }, []);

    const refreshCart = useCallback(async () => {
        if (!isLoggedIn || !user?.id) {
            const guestItems = readGuestCart();
            setCart(buildGuestCartState(guestItems));
            await refreshStoreCard();
            return;
        }

        setCartLoading(true);
        try {
            const guestItems = readGuestCart();
            let data;
            if (guestItems.length > 0) {
                try {
                    data = await apiRequest("/api/cart.php", {
                        method: "POST",
                        body: JSON.stringify({
                            action: "sync",
                            items: guestItems.map((it) => ({
                                productId: it.id,
                                quantity: it.count || 1,
                            })),
                        }),
                    });
                    localStorage.removeItem(GUEST_CART_KEY);
                } catch (syncErr) {
                    // If cart is locked (409), don't clear guest cart silently, just load server cart
                    data = await apiRequest("/api/cart.php");
                }
            } else {
                data = await apiRequest("/api/cart.php");
            }

            if (data.cart) setCart(data.cart);
            if (data.storeCard) setStoreCard(data.storeCard);
        } catch (err) {
            console.error("Failed to load cart:", err);
        } finally {
            setCartLoading(false);
        }
    }, [isLoggedIn, user?.id, buildGuestCartState, refreshStoreCard]);

    useEffect(() => {
        refreshCart();
    }, [refreshCart]);

    useEffect(() => {
        refreshAdminPendingCount();
    }, [refreshAdminPendingCount]);

    const addToCart = async (product, quantity = 1) => {
        if (!product || Number(product.buyCount) <= 0) {
            showToast("این کالا در حال حاضر ناموجود است", "error");
            return false;
        }

        if (isLoggedIn) {
            if (cart.locked) {
                showToast("سبد خرید فعلی شما پس از اعلام واریز قفل شده و در انتظار تایید مدیر است.", "warning");
                return false;
            }
            try {
                const data = await apiRequest("/api/cart.php", {
                    method: "POST",
                    body: JSON.stringify({
                        action: "add",
                        productId: product.id,
                        quantity,
                    }),
                });
                if (data.cart) setCart(data.cart);
                showToast(`«${product.productName}» به سبد خرید اضافه شد`, "success");
                return true;
            } catch (err) {
                showToast(err.message || "خطا در افزودن به سبد خرید", "error");
                return false;
            }
        }

        // Guest cart
        const guest = readGuestCart();
        const existing = guest.find((it) => it.id === product.id);
        const currentQty = existing ? Number(existing.count || 1) : 0;
        const nextQty = currentQty + quantity;
        if (nextQty > Number(product.buyCount)) {
            showToast(`حداکثر موجودی این کالا ${product.buyCount} عدد است`, "warning");
            return false;
        }

        let updated;
        if (existing) {
            updated = guest.map((it) => (it.id === product.id ? { ...it, count: nextQty } : it));
        } else {
            updated = [
                ...guest,
                {
                    id: product.id,
                    productId: product.id,
                    productName: product.productName,
                    storageId: product.storageId || product.StorageId || "",
                    image: product.image,
                    salePrice: Number(product.salePrice || 0),
                    buyCount: Number(product.buyCount || 0),
                    count: quantity,
                },
            ];
        }
        writeGuestCart(updated);
        setCart(buildGuestCartState(updated));
        showToast(`«${product.productName}» به سبد خرید اضافه شد`, "success");
        return true;
    };

    const updateCartQuantity = async (productId, quantity) => {
        if (isLoggedIn) {
            if (cart.locked) {
                showToast("سبد قفل شده و قابل ویرایش نیست", "warning");
                return false;
            }
            try {
                const data = await apiRequest("/api/cart.php", {
                    method: "POST",
                    body: JSON.stringify({
                        action: "update",
                        productId,
                        quantity,
                    }),
                });
                if (data.cart) setCart(data.cart);
                return true;
            } catch (err) {
                showToast(err.message || "خطا در بروزرسانی تعداد", "error");
                return false;
            }
        }

        const guest = readGuestCart();
        const item = guest.find((it) => it.id === productId);
        if (item && quantity > Number(item.buyCount || 0)) {
            showToast(`حداکثر موجودی این کالا ${item.buyCount} عدد است`, "warning");
            return false;
        }
        const updated =
            quantity <= 0
                ? guest.filter((it) => it.id !== productId)
                : guest.map((it) => (it.id === productId ? { ...it, count: quantity } : it));
        writeGuestCart(updated);
        setCart(buildGuestCartState(updated));
        return true;
    };

    const removeFromCart = async (productId) => {
        if (isLoggedIn) {
            if (cart.locked) {
                showToast("سبد قفل شده و قابل ویرایش نیست", "warning");
                return false;
            }
            try {
                const data = await apiRequest("/api/cart.php", {
                    method: "POST",
                    body: JSON.stringify({ action: "remove", productId }),
                });
                if (data.cart) setCart(data.cart);
                showToast("کالا از سبد حذف شد", "info");
                return true;
            } catch (err) {
                showToast(err.message, "error");
                return false;
            }
        }

        const updated = readGuestCart().filter((it) => it.id !== productId);
        writeGuestCart(updated);
        setCart(buildGuestCartState(updated));
        showToast("کالا از سبد حذف شد", "info");
        return true;
    };

    const clearCart = async () => {
        if (isLoggedIn) {
            if (cart.locked) {
                showToast("سبد قفل شده و قابل حذف نیست", "warning");
                return false;
            }
            try {
                const data = await apiRequest("/api/cart.php", {
                    method: "POST",
                    body: JSON.stringify({ action: "clear" }),
                });
                if (data.cart) setCart(data.cart);
                showToast("سبد خرید خالی شد", "info");
                return true;
            } catch (err) {
                showToast(err.message, "error");
                return false;
            }
        }

        localStorage.removeItem(GUEST_CART_KEY);
        setCart(EMPTY_CART);
        showToast("سبد خرید خالی شد", "info");
        return true;
    };

    const submitCardPayment = async (paymentPayload) => {
        const data = await apiRequest("/api/cart.php", {
            method: "POST",
            body: JSON.stringify({
                action: "submit_payment",
                ...paymentPayload,
            }),
        });
        if (data.cart) setCart(data.cart);
        showToast(data.message || "اعلام واریز ثبت شد", "success");
        await refreshAdminPendingCount();
        return data;
    };

    const reopenRejectedOrder = async (orderId) => {
        const data = await apiRequest("/api/cart.php", {
            method: "POST",
            body: JSON.stringify({
                action: "reopen_rejected",
                orderId,
            }),
        });
        if (data.cart) setCart(data.cart);
        showToast(data.message || "کالاها به سبد جدید منتقل شدند", "success");
        return data;
    };

    return (
        <ShopContext.Provider
            value={{
                cart,
                cartItems: cart.items || [],
                storeCard,
                setStoreCard,
                refreshStoreCard,
                cartLoading,
                refreshCart,
                addToCart,
                updateCartQuantity,
                removeFromCart,
                clearCart,
                submitCardPayment,
                reopenRejectedOrder,
                pendingOrdersCount,
                refreshAdminPendingCount,
                showToast,
                toast,
                setToast,
            }}
        >
            {children}
            {toast && (
                <div className={`rt-toast rt-toast--${toast.type || "success"}`} role="status">
                    <span>{toast.message}</span>
                    <button type="button" className="rt-toast__close" onClick={() => setToast(null)}>
                        ×
                    </button>
                </div>
            )}
        </ShopContext.Provider>
    );
};

export function useShop() {
    return useContext(ShopContext);
}
