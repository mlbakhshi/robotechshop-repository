import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import Product from "../shop/product";
import fetchCategoriesProducts from "../../data/fetchCategoriesProducts";
import { useProducts } from "../../context/ProductContext";
import { ShopContext } from "../../context/shopContext";
import { useAuth } from "../../context/AuthContext";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import { formatNumber } from "../../utils/format";

function CategoryProducts() {
    const { products, setProducts, openEdit, handleIncreaseStock, handleDecreaseStock } = useProducts();
    const { addToCart } = useContext(ShopContext);
    const { isAdmin } = useAuth();
    const { categoryId } = useParams();
    const location = useLocation();
    const categoryName = location.state?.categoryName || "دسته‌بندی";
    const [loading, setLoading] = useState(true);
    const [onlyInStock, setOnlyInStock] = useState(false);

    useEffect(() => {
        setLoading(true);
        fetchCategoriesProducts(categoryId)
            .then((data) => setProducts(data))
            .finally(() => setLoading(false));
    }, [categoryId, setProducts, isAdmin]);

    const visibleProducts = useMemo(() => {
        if (!onlyInStock) return products;
        return products.filter((p) => Number(p.buyCount) > 0);
    }, [products, onlyInStock]);

    return (
        <div>
            <div className="rt-section-head mb-3">
                <div className="d-flex align-items-center gap-3">
                    <Link to="/shop" className="rt-btn rt-btn--outline rt-btn--sm">
                        <FontAwesomeIcon icon={faArrowRight} />
                        <span>بازگشت به فروشگاه</span>
                    </Link>
                    <h1 className="rt-section-title">{categoryName}</h1>
                </div>

                <div className="d-flex align-items-center gap-3">
                    <label className="d-flex align-items-center gap-2 small fw-semibold mb-0" style={{ cursor: "pointer" }}>
                        <input
                            type="checkbox"
                            checked={onlyInStock}
                            onChange={(e) => setOnlyInStock(e.target.checked)}
                        />
                        <span>فقط کالاهای موجود</span>
                    </label>
                    <span className="text-muted small">{formatNumber(visibleProducts.length)} کالا</span>
                </div>
            </div>

            {loading ? (
                <LoadingState label="در حال دریافت کالاهای دسته‌بندی..." />
            ) : visibleProducts.length > 0 ? (
                <div className="rt-products-grid">
                    {visibleProducts.map((product) => (
                        <Product
                            key={product.id}
                            data={product}
                            onIncrease={() => handleIncreaseStock(product.id)}
                            onDecrease={() => handleDecreaseStock(product.id)}
                            onEdit={() =>
                                openEdit(product, {
                                    refetch: async () => await fetchCategoriesProducts(categoryId),
                                })
                            }
                            onAdd={() => addToCart(product)}
                        />
                    ))}
                </div>
            ) : (
                <EmptyState title="کالایی در این دسته‌بندی موجود نیست" />
            )}
        </div>
    );
}

export default CategoryProducts;
