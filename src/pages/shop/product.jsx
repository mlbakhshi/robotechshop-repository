// src/components/Product.jsx
import { getCookie } from "../../utility/cookie";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {faMinus, faPlus, faEdit, faCartPlus, faExternalLink} from "@fortawesome/free-solid-svg-icons";
import React, {useContext} from "react";
import { useDeviceType } from "../../hook/useDeviceType";
import {DolarContext} from "../../context/DolarProvider";

const Product = ({ data, onIncrease, onDecrease, onEdit, onAdd }) => {
    const userId = getCookie("userId");
    const { globalDolar, loading } = useContext(DolarContext);
    // const isDisabled = data.buyCount < 1;

    const formatNumber = (num) => {
        if (num === null || num === undefined || isNaN(num)) return "";
        return Math.floor(num).toLocaleString("fa-IR");
    };

    const device = useDeviceType();

    // 🔹 تابع جدید برای افزودن محصول به localStorage
    const handleAddToCart = () => {
        try {
            const savedCart = localStorage.getItem("cartItems");
            const cart = savedCart ? JSON.parse(savedCart) : [];

            const existingItem = cart.find((item) => item.id === data.id);

            let updatedCart;
            if (existingItem) {
                updatedCart = cart.map((item) =>
                    item.id === data.id
                        ? { ...item, quantity: (item.quantity || 1) + 1 }
                        : item
                );
            } else {
                updatedCart = [...cart, { ...data, quantity: 1 }];
            }

            localStorage.setItem("cartItems", JSON.stringify(updatedCart));

            // 🔸 اگر prop onAdd ارسال شده، اونم اجرا میشه (برای هماهنگی با Context در آینده)
            if (onAdd) onAdd();

            // (اختیاری) پیام موفقیت
            // alert("✅ محصول به سبد خرید اضافه شد!");
        } catch (error) {
            console.error("خطا در افزودن به سبد خرید:", error);
        }
    };

    return (
        <div
            className={
                "product-card " +
                // (isDisabled ? "product-disabled " : "") +
                (userId ? "admin-height" : "user-height")
            }
            style={{ position: "relative" }}
        >
            <div style={{ position: "relative", display: "inline-block" }}>
                <img src={data.image} alt={data.productName} className="img-product" />
            </div>

            <h3 className="mt-3">
                {
                (device !== "mobile" && data.productName.length > 20) ? (
                    <div className="ellipsis-text">{data.productName}</div>
                ) : (
                    <span>{data.productName}</span>
                )}
            </h3>
            {userId && <p>قیمت خرید: {formatNumber(data.buyPrice)} ت</p>}
            {userId && <p>قیمت 30% سود: {formatNumber(data.referencePrice)} ت</p>}
            {/*{userId && <p>قیمت رسمی: {formatNumber(data.twentyProfitPrice)} ت</p>}*/}
            <p> {formatNumber(data.salePrice)} تومان</p>
            {data.buyCount>=1 &&
            <p
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    justifyContent: "center",
                }}
            >
                {userId && (
                    <button
                        type="button"
                        onClick={onIncrease}
                        style={{
                            backgroundColor: "green",
                            border: "none",
                            borderRadius: "50%",
                            width: "30px",
                            height: "30px",
                            cursor: "pointer",
                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                        aria-label="increase"
                    >
                        <FontAwesomeIcon icon={faPlus} />
                    </button>
                )}

                موجودی: {formatNumber(data.buyCount)}

                {userId && data.buyCount > 0 && (
                    <button
                        type="button"
                        onClick={onDecrease}
                        style={{
                            backgroundColor: "red",
                            border: "none",
                            borderRadius: "50%",
                            width: "30px",
                            height: "30px",
                            cursor: "pointer",
                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                        aria-label="decrease"
                    >
                        <FontAwesomeIcon icon={faMinus} />
                    </button>
                )}
            </p>
            }
            {data.buyCount<1 &&
                <p
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        justifyContent: "center",
                    }}
                >
                    ناموجود
                </p>
            }
        {/*    <p>*/}
        {/*        کد کالا:{" "}*/}
        {/*        <span style={{ color: "gray" }}>*/}
        {/*  {(data.StorageId || "").replace(/%/g, "")}*/}
        {/*</span>*/}
        {/*    </p>*/}



            {/* دکمه افزودن به سبد خرید */}
            {onAdd && (
                <div
                    className={`add-to-card-position ${
                        userId ? "add-to-card-position-admin" : "add-to-card-position-user"
                    }`}
                    style={{}}
                >
                    {/* 🔹 تغییر اصلی: اجرای handleAddToCart به جای فقط onAdd */}
                    <button onClick={handleAddToCart} className="add-to-card-button">
                        <FontAwesomeIcon className="icon-size" icon={faCartPlus} />
                    </button>
                </div>
            )}

            {/* دکمه ویرایش */}
            {userId && (
                <div className="edit-position">
                    <button
                        onClick={() => onEdit && onEdit(data)}
                        className="edit-position-btn"
                        style={{

                        }}
                        aria-label="edit-product"
                    >
                        <FontAwesomeIcon className="icon-size" icon={faEdit} style={{ marginLeft: 6 }} />
                    </button>
                </div>
            )}

            {userId && data.Link && (
                <div className="edit-position">
                    <a
                        href={data.Link}
                        className="edit-position-btn"
                        style={{}}
                        aria-label="edit-product"
                    >
                        <FontAwesomeIcon className="icon-size" icon={faExternalLink} style={{marginLeft: 6}}/>
                    </a>
                </div>
            )}
        </div>
    );
};

export default Product;
