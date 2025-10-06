import React, { useContext, useState, useEffect } from "react";
import { ShopContext } from "../../context/shopContext";
import CartItem from "./CartItem";
import {useDeviceType} from "../../hook/useDeviceType";

const Cart = () => {
    const { cartItems, removeFromCart, clearCart } = useContext(ShopContext);
    const [totalPrices, setTotalPrices] = useState({}); // نگهداری totalPrice هر محصول

    // تابع برای به‌روزرسانی totalPrice هر آیتم
    const handleQuantityChange = (id, newTotalPrice) => {
        setTotalPrices((prev) => ({
            ...prev,
            [id]: newTotalPrice,
        }));
    };

    // محاسبه جمع کل نهایی
    const grandTotal = Object.values(totalPrices).reduce((sum, price) => sum + price, 0);

    const formatNumber = (num) => Math.floor(num).toLocaleString("fa-IR");

    useEffect(() => {
        // وقتی سبد تغییر کنه (مثلاً آیتم حذف بشه)، مجموع دوباره محاسبه میشه
        const initialTotals = {};
        cartItems.forEach((item) => {
            initialTotals[item.id] = item.salePrice * (item.quantity || 1);
        });
        setTotalPrices(initialTotals);
    }, [cartItems]);

    const device = useDeviceType();
    return (
        <div
            className={`d-flex  cart-height ${device === "desktop" ? "flex-row" : "flex-column"}`}
            style={{ width: "96%" }}
        >
            <div className="col-md-7 common-box-cart">
                <div className="d-flex justify-content-between mb-3">
                    <span>🛒 سبد خرید شما</span>
                    <button className="delete-all-cart btn btn-outline-danger btn-sm" onClick={clearCart}>
                        حذف کل سبد خرید
                    </button>
                </div>

                {cartItems.length === 0 ? (
                    <p>سبد خرید خالی است</p>
                ) : (
                    <>
                        {cartItems.map((item) => (
                            <CartItem
                                key={item.id}
                                data={item}
                                onQuantityChange={handleQuantityChange}
                                onRemove={() => removeFromCart(item.id)}
                            />
                        ))}
                    </>
                )}


            </div>

            <div className="col-md-5 common-box-cart">
                <p>
                   تعداد {cartItems.length} محصول در سبد خرید
                </p>
                {/* 🔸 نمایش مجموع نهایی */}
                {cartItems.length > 0 && (
                    <div className="border-top pt-3 mt-3 " style={{textAlign:"center"}}>
                        <strong>مجموع نهایی:</strong>{" "}
                        <span className="text-primary fw-bold">{formatNumber(grandTotal)} تومان</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;
