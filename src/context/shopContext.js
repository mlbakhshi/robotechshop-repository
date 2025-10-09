import { createContext, useState, useEffect } from "react";
import fetchProducts from "../data/fetchProducts";

export const ShopContext = createContext();

export const ShopContextProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // 🧩 تغییر کرد: سبد خرید از localStorage خوانده می‌شود
    const [cartItems, setCartItems] = useState(() => {
        const saved = localStorage.getItem("cartItems");
        return saved ? JSON.parse(saved) : [];
    });

    // 📦 گرفتن لیست محصولات از سرور
    useEffect(() => {
        fetchProducts()
            .then((data) => setProducts(data))
            .finally(() => setLoading(false));
    }, []);

    // ✅ هر بار که سبد خرید تغییر کند، در localStorage ذخیره می‌شود
    useEffect(() => {
        localStorage.setItem("cartItems", JSON.stringify(cartItems));
    }, [cartItems]);

    // 🛒 افزودن محصول به سبد
    const addToCart = (product) => {
        setCartItems((prev) => {
            const exist = prev.find((item) => item.id === product.id);
            if (exist) {
                return prev.map((item) =>
                    item.id === product.id
                        ? { ...item, count: item.count + 1 }
                        : item
                );
            }
            return [...prev, { ...product, count: 1 }];
        });
    };

    // ❌ حذف محصول از سبد
    const removeFromCart = (productId) => {
        setCartItems((prev) => prev.filter((item) => item.id !== productId));
    };

    // 🧹 پاک کردن کل سبد
    const clearCart = () => {
        setCartItems([]);
        localStorage.removeItem("cartItems"); // ✅ پاک کردن از localStorage همزمان
    };

    return (
        <ShopContext.Provider
            value={{
                products,
                setProducts,
                loading,
                cartItems,
                setCartItems, // 🟢 اضافه شد تا Cart بتواند مستقیم تغییر دهد
                addToCart,
                removeFromCart,
                clearCart,
            }}
        >
            {children}
        </ShopContext.Provider>
    );
};
