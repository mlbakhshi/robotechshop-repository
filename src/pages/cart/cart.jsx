import React, { useContext, useState, useEffect } from "react";
import { ShopContext } from "../../context/shopContext";
import CartItem from "./CartItem";
import { useDeviceType } from "../../hook/useDeviceType";
import { getCookie } from "../../utility/cookie";
import {DolarContext} from "../../context/DolarProvider";

const Cart = () => {
    const { cartItems, setCartItems, removeFromCart, clearCart } = useContext(ShopContext);
    const [totalPrices, setTotalPrices] = useState({});
    const [totalBuyPrices, settotalBuyPrices] = useState({});
    const { globalDolar, loading } = useContext(DolarContext);
    const device = useDeviceType();
    const userId = getCookie("userId");

    // وقتی cartItems تغییر می‌کنه، totalPrice هر آیتم محاسبه می‌شود
    useEffect(() => {
        const totals = {};
        const totalsBuyPrice = {};
        cartItems.forEach(item => {
            totals[item.id] = item.twentyProfitPrice * (item.count || 1) * globalDolar;
            totalsBuyPrice[item.id] = item.buyPrice * (item.count || 1);
        });
        setTotalPrices(totals);
        settotalBuyPrices(totalsBuyPrice);
    }, [cartItems]);

    const grandTotal = Object.values(totalPrices).reduce((sum, price) => sum + price, 0);
    const grandBuyPriceTotal = Object.values(totalBuyPrices).reduce((sum, price) => sum + price, 0);

    const formatNumber = (num) => Math.floor(num).toLocaleString("fa-IR");

    // 🛒 وقتی تعداد تغییر کرد، count آیتم در cartItems آپدیت می‌شود
    const handleQuantityChange = (id, newTotal, quantity) => {
        setTotalPrices(prev => ({ ...prev, [id]: newTotal }));

        const index = cartItems.findIndex(item => item.id === id);
        if (index !== -1) {
            const updatedCart = [...cartItems];
            updatedCart[index] = { ...updatedCart[index], count: quantity };
            setCartItems(updatedCart); // ✅ حالا payload دقیقاً مقدار quantity فعلی را می‌خواند
        }
    };

    // ثبت سفارش همه آیتم‌ها
    const onBuyAllItems = async () => {
        const payload = cartItems.map(item => ({
            ProductIdRef: item.id,
            Count: item.count,
            Price: item.twentyProfitPrice * item.count * globalDolar,
            UserIdRef: userId,
        }));

        try {
            // const res = await fetch("http://localhost:8080/api/reg_order.php", {
            const res = await fetch("/api/reg_order.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            console.log(data)
            if (!data.success) {
                alert("خطا در ثبت سفارش");
                return;
            }
            clearCart();
        } catch (err) {
            console.error(err);
            alert("ارتباط با سرور برقرار نشد");
        }
    };

    return (
        <div
            className={`d-flex cart-height ${device === "desktop" ? "flex-row" : "flex-column"}`}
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
                    cartItems.map(item => (
                        <CartItem
                            key={item.id}
                            data={item}
                            onQuantityChange={handleQuantityChange}
                            onRemove={() => removeFromCart(item.id)}
                        />
                    ))
                )}
            </div>

            <div className="col-md-5 common-box-cart">
                <p>تعداد {cartItems.length} محصول در سبد خرید</p>
                {userId && cartItems.length > 0 && (
                    <div>
                        <div className="border-top pt-3 mt-3 text-center">
                            <strong>مجموع نهایی قیمت خرید:</strong>{" "}
                            <span className="text-primary fw-bold">{formatNumber(grandBuyPriceTotal)} تومان</span>
                        </div>
                        <div className="border-top pt-3 mt-3 text-center " style={{fontSize:"24px",color:"red"}}>
                            <strong>مجموع نهایی:</strong>{" "}
                            <span className="text-primary fw-bold">{formatNumber(grandTotal)} تومان</span>
                        </div>

                    </div>

                )}
                {userId && cartItems.length > 0 && (
                    <button type="button" onClick={onBuyAllItems} className="btn btn-success mt-3">
                        ثبت سفارش
                    </button>
                )}
            </div>
        </div>
    );
};

export default Cart;
