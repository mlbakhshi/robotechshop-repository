import React from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMinus, faPlus, faTrash } from "@fortawesome/free-solid-svg-icons";
import { formatMoney, formatNumber } from "../../utils/format";

const CartItem = ({ data, locked = false, onUpdateQuantity, onRemove }) => {
    const qty = Number(data.count || 1);
    const unitPrice = Number(data.salePrice || 0);
    const lineTotal = unitPrice * qty;
    const maxStock = Number(data.buyCount ?? 9999);

    return (
        <div className="rt-cart-item">
            <Link to={`/product/${data.id}`}>
                <img src={data.image} alt={data.productName} />
            </Link>

            <div>
                <Link to={`/product/${data.id}`} className="fw-bold d-block mb-1">
                    {data.productName}
                </Link>
                <div className="d-flex align-items-center gap-3 flex-wrap small text-muted">
                    {data.storageId && <span style={{ direction: "ltr" }}>کد: {data.storageId}</span>}
                    <span>قیمت واحد: {formatMoney(unitPrice)}</span>
                    {!locked && maxStock >= 0 && (
                        <span>موجودی انبار: {formatNumber(maxStock)} عدد</span>
                    )}
                </div>
            </div>

            {locked ? (
                <div className="fw-bold text-muted px-2">{formatNumber(qty)} عدد</div>
            ) : (
                <div className="rt-qty-stepper" style={{ minWidth: 118 }}>
                    <button
                        type="button"
                        onClick={() => onUpdateQuantity(data.id, qty + 1)}
                        disabled={qty >= maxStock}
                        aria-label="افزایش تعداد"
                    >
                        <FontAwesomeIcon icon={faPlus} />
                    </button>
                    <span>{formatNumber(qty)}</span>
                    <button
                        type="button"
                        onClick={() => (qty <= 1 ? onRemove(data.id) : onUpdateQuantity(data.id, qty - 1))}
                        aria-label="کاهش تعداد"
                    >
                        <FontAwesomeIcon icon={faMinus} />
                    </button>
                </div>
            )}

            <div className="fw-bold text-primary text-nowrap">{formatMoney(lineTotal)}</div>

            {!locked && (
                <button
                    type="button"
                    className="rt-icon-btn rt-icon-btn--minus"
                    onClick={() => onRemove(data.id)}
                    title="حذف از سبد"
                    aria-label="حذف"
                >
                    <FontAwesomeIcon icon={faTrash} />
                </button>
            )}
        </div>
    );
};

export default CartItem;
