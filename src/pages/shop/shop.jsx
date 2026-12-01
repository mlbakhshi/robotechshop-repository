import React, { useEffect, useMemo, useState, useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMicrochip, faCreditCard, faBoxOpen } from "@fortawesome/free-solid-svg-icons";
import fetchProducts from "../../data/fetchProducts";
import fetchCategories from "../../data/fetchCategories";
import Product from "./product";
import { useGlobal } from "../../context/GlobalContext";
import { useProducts } from "../../context/ProductContext";
import { ShopContext } from "../../context/shopContext";
import { useAuth } from "../../context/AuthContext";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import { formatNumber } from "../../utils/format";

const categoryImages = {
    1: "/images/module.webp",
    2: "/images/robotic.jpg",
    3: "/images/sensors.webp",
    4: "/images/device.png",
    6: "/images/abzar.jfif",
    7: "/images/kit.jfif",
    8: "/images/batteries.jpg",
};

const Shop = () => {
    const { products, setProducts, openEdit, handleIncreaseStock, handleDecreaseStock } = useProducts();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [onlyInStock, setOnlyInStock] = useState(false);
    const [sortBy, setSortBy] = useState("newest");

    const { globalValue } = useGlobal();
    const { isAdmin } = useAuth();
    const location = useLocation();
    const { addToCart } = useContext(ShopContext);

    useEffect(() => {
        setLoading(true);
        Promise.all([fetchProducts(globalValue), fetchCategories()])
            .then(([prodData, catData]) => {
                setProducts(prodData);
                setCategories(catData);
            })
            .finally(() => setLoading(false));
    }, [globalValue, setProducts, isAdmin]);

    const searchTerm = useMemo(() => {
        const params = new URLSearchParams(location.search);
        return (params.get("search") || "").trim().toLowerCase();
    }, [location.search]);

    const filteredProducts = useMemo(() => {
        let list = [...products];

        if (searchTerm) {
            list = list.filter(
                (p) =>
                    p.productName?.toLowerCase().includes(searchTerm) ||
                    p.storageId?.toLowerCase().includes(searchTerm)
            );
        }

        if (selectedCategory !== "all") {
            list = list.filter((p) => String(p.category) === String(selectedCategory));
        }

        if (onlyInStock) {
            list = list.filter((p) => Number(p.buyCount) > 0);
        }

        if (sortBy === "price_asc") {
            list.sort((a, b) => Number(a.salePrice) - Number(b.salePrice));
        } else if (sortBy === "price_desc") {
            list.sort((a, b) => Number(b.salePrice) - Number(a.salePrice));
        } else if (sortBy === "in_stock") {
            list.sort((a, b) => Number(b.buyCount) - Number(a.buyCount));
        }

        return list;
    }, [products, searchTerm, selectedCategory, onlyInStock, sortBy]);

    return (
        <div>
            <section className="rt-hero">
                <div>
                    <h1 className="rt-hero__title">فروشگاه تخصصی قطعات الکترونیک و رباتیک روبوتک</h1>
                    <p className="rt-hero__sub">
                        ماژول‌ها، سنسورها، سازه‌های رباتیک، ابزارآلات و قطعات الکترونیک با موجودی لحظه‌ای و ثبت سفارش سریع کارت‌به‌کارت
                    </p>
                </div>
                <div className="rt-hero__pills">
                    <span className="rt-hero__pill">
                        <FontAwesomeIcon icon={faMicrochip} />
                        <span>تضمین اصالت قطعه</span>
                    </span>
                    <span className="rt-hero__pill">
                        <FontAwesomeIcon icon={faCreditCard} />
                        <span>پرداخت آسان کارت‌به‌کارت</span>
                    </span>
                    <span className="rt-hero__pill">
                        <FontAwesomeIcon icon={faBoxOpen} />
                        <span>بیش از {formatNumber(products.length)} کالا</span>
                    </span>
                </div>
            </section>

            <div className="rt-section-head">
                <h2 className="rt-section-title">دسته‌بندی محصولات</h2>
            </div>

            {categories.length > 0 && (
                <div className="rt-categories-grid">
                    {categories.map((cat) => (
                        <Link
                            key={cat.categoryId}
                            to={`/category/${cat.categoryId}`}
                            state={{ categoryName: cat.categoryName }}
                            className="rt-category-card"
                            style={{ backgroundImage: `url('${categoryImages[cat.categoryId] || "/images/device.png"}')` }}
                        >
                            <span>{cat.categoryName}</span>
                        </Link>
                    ))}
                </div>
            )}

            <div className="rt-section-head">
                <h2 className="rt-section-title">
                    {searchTerm ? `نتایج جستجو برای «${searchTerm}»` : "فهرست قطعات و محصولات"}
                </h2>
                <span className="text-muted small">
                    {formatNumber(filteredProducts.length)} کالا
                </span>
            </div>

            <div className="rt-toolbar">
                <div className="rt-filter-chips">
                    <button
                        type="button"
                        className={`rt-chip ${selectedCategory === "all" ? "active" : ""}`}
                        onClick={() => setSelectedCategory("all")}
                    >
                        همه دسته‌ها
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat.categoryId}
                            type="button"
                            className={`rt-chip ${String(selectedCategory) === String(cat.categoryId) ? "active" : ""}`}
                            onClick={() => setSelectedCategory(String(cat.categoryId))}
                        >
                            {cat.categoryName}
                        </button>
                    ))}
                </div>

                <div className="rt-toolbar-controls">
                    <label className="d-flex align-items-center gap-2 small fw-semibold mb-0" style={{ cursor: "pointer" }}>
                        <input
                            type="checkbox"
                            checked={onlyInStock}
                            onChange={(e) => setOnlyInStock(e.target.checked)}
                        />
                        <span>فقط کالاهای موجود</span>
                    </label>

                    <select
                        className="rt-select"
                        style={{ width: "auto", minWidth: 165 }}
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                    >
                        <option value="newest">جدیدترین کالاها</option>
                        <option value="price_asc">ارزان‌ترین</option>
                        <option value="price_desc">گران‌ترین</option>
                        <option value="in_stock">بیشترین موجودی</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <LoadingState label="در حال دریافت فهرست کالاها..." />
            ) : filteredProducts.length > 0 ? (
                <div className="rt-products-grid">
                    {filteredProducts.map((product) => (
                        <Product
                            key={product.id}
                            data={product}
                            onIncrease={() => handleIncreaseStock(product.id)}
                            onDecrease={() => handleDecreaseStock(product.id)}
                            onEdit={() => openEdit(product, { refetch: async () => await fetchProducts(globalValue) })}
                            onAdd={() => addToCart(product)}
                        />
                    ))}
                </div>
            ) : (
                <EmptyState
                    title="کالایی با این مشخصات یافت نشد"
                    text="فیلتر دسته‌بندی یا عبارت جستجو را تغییر دهید."
                />
            )}
        </div>
    );
};

export default Shop;
