import React, { useCallback, useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faArrowRight,
    faCartPlus,
    faEdit,
    faExternalLink,
    faLock,
    faMinus,
    faPlus,
} from "@fortawesome/free-solid-svg-icons";
import { apiRequest } from "../../api/client";
import { mapProduct } from "../../utils/mapProduct";
import { ShopContext } from "../../context/shopContext";
import { useAuth } from "../../context/AuthContext";
import { useProducts } from "../../context/ProductContext";
import LoadingState from "../../components/ui/LoadingState";
import ErrorMessage from "../../components/ui/ErrorMessage";
import { formatMoney, formatNumber } from "../../utils/format";

function ProductDetail() {
    const { id } = useParams();
    const { isAdmin } = useAuth();
    const { cart, cartItems, addToCart, updateCartQuantity } = useContext(ShopContext);
    const { openEdit } = useProducts();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [qty, setQty] = useState(1);

    const loadProduct = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const data = await apiRequest(`/api/get_product.php?id=${encodeURIComponent(id)}`);
            setProduct(mapProduct(data.product));
        } catch (err) {
            setError(err.message || "محصول یافت نشد");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadProduct();
    }, [loadProduct, isAdmin]);

    if (loading) return <LoadingState label="در حال دریافت مشخصات کالا..." />;
    if (error || !product) {
        return (
            <div>
                <ErrorMessage message={error || "محصول یافت نشد"} />
                <Link to="/shop" className="rt-btn rt-btn--outline">
                    بازگشت به فروشگاه
                </Link>
            </div>
        );
    }

    const stock = Number(product.buyCount || 0);
    const inStock = stock > 0;
    const inCart = (cartItems || []).find((it) => Number(it.id) === Number(product.id));

    return (
        <div>
            <div className="mb-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
                <Link to="/shop" className="rt-btn rt-btn--outline rt-btn--sm">
                    <FontAwesomeIcon icon={faArrowRight} />
                    <span>بازگشت به فروشگاه</span>
                </Link>
                {product.categoryName && (
                    <span className="text-muted small">دسته‌بندی: {product.categoryName}</span>
                )}
            </div>

            <div className="rt-detail-wrap">
                <div className="rt-detail-img-box">
                    <img src={product.image} alt={product.productName} />
                </div>

                <div className="rt-card d-flex flex-column gap-3">
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                        <span className="rt-product-card__code">کد انبار: {product.storageId || `#${product.id}`}</span>
                        {inStock ? (
                            <span className="rt-stock-badge rt-stock-badge--ok">
                                موجود در انبار: {formatNumber(stock)} عدد
                            </span>
                        ) : (
                            <span className="rt-stock-badge rt-stock-badge--out">ناموجود</span>
                        )}
                    </div>

                    <h1 className="h4 fw-bold mb-0">{product.productName}</h1>

                    {product.description && (
                        <div className="p-3 rounded-3 bg-light border">
                            <div className="fw-bold small text-muted mb-1">مشخصات و توضیحات فنی:</div>
                            <p className="mb-0" style={{ whiteSpace: "pre-line", lineHeight: 1.7 }}>
                                {product.description}
                            </p>
                        </div>
                    )}

                    <div className="p-3 rounded-3 border d-flex align-items-center justify-content-between">
                        <span className="text-muted fw-semibold">قیمت فروش</span>
                        <span className="h4 fw-bold text-primary mb-0">{formatMoney(product.salePrice)}</span>
                    </div>

                    {isAdmin && (
                        <div className="rt-admin-meta">
                            <div className="rt-admin-meta__row">
                                <span>قیمت خرید (فقط مدیر):</span>
                                <strong>{formatMoney(product.buyPrice)}</strong>
                            </div>
                            <div className="rt-admin-meta__row">
                                <span>قیمت مرجع ۳۰٪ سود (فقط مدیر):</span>
                                <strong>{formatMoney(product.referencePrice)}</strong>
                            </div>
                            <div className="d-flex gap-2 mt-2">
                                <button
                                    type="button"
                                    className="rt-btn rt-btn--outline rt-btn--sm"
                                    onClick={() => openEdit(product, { refetch: loadProduct })}
                                >
                                    <FontAwesomeIcon icon={faEdit} />
                                    <span>ویرایش کالا</span>
                                </button>
                                {product.link && (
                                    <a
                                        href={product.link}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="rt-btn rt-btn--outline rt-btn--sm"
                                    >
                                        <FontAwesomeIcon icon={faExternalLink} />
                                        <span>لینک تامین‌کننده</span>
                                    </a>
                                )}
                            </div>
                        </div>
                    )}

                    {cart?.locked ? (
                        <div className="rt-banner rt-banner--warning mb-0">
                            <FontAwesomeIcon icon={faLock} className="mt-1" />
                            <div>
                                سبد خرید شما پس از اعلام واریز قفل شده و در انتظار تایید مدیر است.{" "}
                                <Link to="/cart" className="fw-bold text-decoration-underline">
                                    مشاهده سبد قفل‌شده
                                </Link>
                            </div>
                        </div>
                    ) : inStock ? (
                        <div className="d-flex align-items-center gap-3 flex-wrap">
                            <div className="rt-qty-stepper" style={{ minWidth: 140 }}>
                                <button
                                    type="button"
                                    onClick={() => setQty((q) => Math.min(stock, q + 1))}
                                    disabled={qty >= stock}
                                >
                                    <FontAwesomeIcon icon={faPlus} />
                                </button>
                                <span>{formatNumber(qty)}</span>
                                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1}>
                                    <FontAwesomeIcon icon={faMinus} />
                                </button>
                            </div>

                            <button
                                type="button"
                                className="rt-btn rt-btn--primary flex-grow-1"
                                onClick={() => addToCart(product, qty)}
                            >
                                <FontAwesomeIcon icon={faCartPlus} />
                                <span>افزودن به سبد خرید</span>
                            </button>

                            {inCart && (
                                <button
                                    type="button"
                                    className="rt-btn rt-btn--outline"
                                    onClick={() => updateCartQuantity(product.id, inCart.count + qty)}
                                >
                                    در سبد: {formatNumber(inCart.count)} عدد
                                </button>
                            )}
                        </div>
                    ) : (
                        <button type="button" className="rt-btn rt-btn--outline" disabled>
                            این کالا در حال حاضر ناموجود است
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProductDetail;
