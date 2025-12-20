import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMinus, faPlus, faTrash } from "@fortawesome/free-solid-svg-icons";
import React, {useContext, useEffect, useState} from "react";
import { useDeviceType } from "../../hook/useDeviceType";
import {DolarContext} from "../../context/DolarProvider";

const CartItem = ({ data, onQuantityChange, onRemove }) => {
    // 🧩 استفاده از count به جای quantity
    const [quantity, setQuantity] = useState(data.count || 1);
    const { globalDolar, loading } = useContext(DolarContext);
    const [totalPrice, setTotalPrice] = useState(data.twentyProfitPrice * globalDolar * quantity);

    useEffect(() => {
        const newTotal = data.twentyProfitPrice * globalDolar * quantity;
        setTotalPrice(newTotal);
        if (onQuantityChange) onQuantityChange(data.id, newTotal, quantity);
    }, [quantity, data.salePrice]);

    const device = useDeviceType();

    const handleIncrease = () => setQuantity((prev) => prev + 1);
    const handleDecrease = () => quantity > 1 && setQuantity((prev) => prev - 1);

    const formatNumber = (num) => Math.floor(num).toLocaleString("fa-IR");

    return (
        <div
            className={`d-flex ${device === "desktop" ? "flex-row" : "flex-column"} cart-item justify-content-between align-items-center py-2 border-bottom`}
        >
            {/* اطلاعات محصول */}
            <div className="col-md-4">
                <p className="mb-1 fw-bold">{data.productName}</p>
                <p className="text-muted mb-1">کد: {(data.StorageId || "").replace(/%/g, "")}</p>
                <p className="mb-1">{formatNumber(data.twentyProfitPrice * globalDolar)} تومان</p>
            </div>

            {/* تصویر */}
            <div className="col-md-2 text-center">
                <img src={data.image} alt={data.productName} className="img-cart" />
            </div>

            {/* کنترل تعداد */}
            <div className="col-md-3 text-center">
                <button className="btn btn-light btn-sm mx-1" onClick={handleDecrease}>
                    <FontAwesomeIcon icon={faMinus} />
                </button>
                <span className="mx-2">{quantity}</span>
                <button className="btn btn-light btn-sm mx-1" onClick={handleIncrease}>
                    <FontAwesomeIcon icon={faPlus} />
                </button>
            </div>
            {console.log(data)}
            {/* قیمت کل */}
            <div className="col-md-2 text-center">
                <span className="fw-bold text-danger">{formatNumber(totalPrice)} تومان</span>
            </div>

            {/* حذف */}
            <div className="col-md-1 text-center">
                <FontAwesomeIcon
                    icon={faTrash}
                    style={{ cursor: "pointer" }}
                    onClick={() => onRemove && onRemove(data.id)}
                />
            </div>
        </div>
    );
};

export default CartItem;
