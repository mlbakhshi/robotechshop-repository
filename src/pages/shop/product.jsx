import React from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faMinus,
    faPlus,
    faEdit,
    faCartPlus,
    faExternalLink,
    faLock,
    faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../../context/AuthContext";
import { useShop } from "../../context/shopContext";
import { formatMoney, formatNumber } from "../../utils/format";

const Product = ({ data, onIncrease, onDecrease, onEdit, onAdd }) => {
    const { isAdmin } = useAuth();
    const { cart, cartItems, updateCartQuantity, removeFromCart } = useShop();

    const stock = Number(data.buyCount || 0);
    const inStock = stock > 0;
    const lowStock = inStock && stock <= 3;

    const cartEntry = (cartItems || []).find((it) => Number(it.id) === Number(data.id));
    const qtyInCart = cartEntry ? Number(cartEntry.count || 0) : 0;

    return (
        <article className={`rt-product-card ${!inStock ? "rt-product-card--out" : ""}`}>
            <div>
                <div className="rt-product-card__top mb-2">
                    <span className="rt-product-card__code">{data.storageId || `#${data.id}`}</span>
                    {inStock ? (
                        <span className={`rt-stock-badge ${lowStock ? "rt-stock-badge--low" : "rt-stock-badge--ok"}`}>
                            موجود: {formatNumber(stock)} عدد
                        </span>
                    ) : (
                        <span className="rt-stock-badge rt-stock-badge--out">ناموجود</span>
                    )}
                </div>

                <Link to={`/product/${data.id}`} className="rt-product-card__img-wrap">
                    <img src={data.image} alt={data.productName} className="rt-product-card__img" loading="lazy" />
                </Link>

                <Link to={`/product/${data.id}`}>
                    <h3 className="rt-product-card__title mt-2">{data.productName}</h3>
                </Link>
            </div>

            <div className="d-flex flex-column gap-2">
                <div className="rt-product-card__price-row">
                    <span className="text-muted small">قیمت فروش</span>
                    <span className="rt-price">{formatMoney(data.salePrice)}</span>
                </div>

                {isAdmin && (
                    <div className="rt-admin-meta">
                        <div className="rt-admin-meta__row">
                            <span>قیمت خرید:</span>
                            <strong>{formatMoney(data.buyPrice)}</strong>
                        </div>
                        <div className="rt-admin-meta__row">
                            <span>مرجع (۳۰٪ سود):</span>
                            <strong>{formatMoney(data.referencePrice)}</strong>
                        </div>
                        <div className="rt-admin-actions">
                            <div className="d-flex align-items-center gap-1">
                                <button
                                    type="button"
                                    className="rt-icon-btn rt-icon-btn--plus"
                                    onClick={onIncrease}
                                    title="افزایش موجودی"
                                >
                                    <FontAwesomeIcon icon={faPlus} />
                                </button>
                                <button
                                    type="button"
                                    className="rt-icon-btn rt-icon-btn--minus"
                                    onClick={onDecrease}
                                    disabled={stock <= 0}
                                    title="کاهش موجودی"
                                >
                                    <FontAwesomeIcon icon={faMinus} />
                                </button>
                            </div>
                            <div className="d-flex align-items-center gap-1">
                                {onEdit && (
                                    <button
                                        type="button"
                                        className="rt-icon-btn"
                                        onClick={() => onEdit(data)}
                                        title="ویرایش کالا"
                                    >
                                        <FontAwesomeIcon icon={faEdit} />
                                    </button>
                                )}
                                {data.link && (
                                    <a
                                        href={data.link}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="rt-icon-btn"
                                        title="لینک مرجع کالا"
                                    >
                                        <FontAwesomeIcon icon={faExternalLink} />
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {cart?.locked ? (
                    <Link to="/cart" className="rt-btn rt-btn--outline rt-btn--full rt-btn--sm">
                        <FontAwesomeIcon icon={faLock} />
                        <span>سبد در انتظار تایید مدیر</span>
                    </Link>
                ) : qtyInCart > 0 ? (
                    <div className="rt-qty-stepper">
                        <button
                            type="button"
                            onClick={() => updateCartQuantity(data.id, qtyInCart + 1)}
                            disabled={qtyInCart >= stock}
                            aria-label="افزایش تعداد"
                        >
                            <FontAwesomeIcon icon={faPlus} />
                        </button>
                        <span>{formatNumber(qtyInCart)}</span>
                        <button
                            type="button"
                            onClick={() =>
                                qtyInCart <= 1
                                    ? removeFromCart(data.id)
                                    : updateCartQuantity(data.id, qtyInCart - 1)
                            }
                            aria-label="کاهش تعداد"
                        >
                            <FontAwesomeIcon icon={qtyInCart <= 1 ? faTrash : faMinus} />
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        className="rt-btn rt-btn--primary rt-btn--full"
                        disabled={!inStock}
                        onClick={() => onAdd && onAdd(data)}
                    >
                        <FontAwesomeIcon icon={faCartPlus} />
                        <span>{inStock ? "افزودن به سبد خرید" : "ناموجود"}</span>
                    </button>
                )}
            </div>
        </article>
    );
};

export default Product;
