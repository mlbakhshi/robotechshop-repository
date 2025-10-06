import { createContext, useState, useEffect } from "react";
import fetchProducts from "../data/fetchProducts";

export const ShopContext = createContext();

export const ShopContextProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartItems, setCartItems] = useState([]); // 🛒 سبد خرید

  useEffect(() => {
    fetchProducts()
        .then((data) => setProducts(data))
        .finally(() => setLoading(false));
  }, []);

  // افزودن محصول به سبد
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

  const removeFromCart = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => setCartItems([]);

  return (
      <ShopContext.Provider
          value={{
            products,
            setProducts,
            loading,
            cartItems,
            addToCart,
            removeFromCart,
            clearCart,
          }}
      >
        {children}
      </ShopContext.Provider>
  );
};
