import React, { useEffect, useState, useContext } from "react";
import fetchProducts from "../../data/fetchProducts";
import Product from "./product";
import { useGlobal } from "../../context/GlobalContext";
import fetchCategories from "../../data/fetchCategories";
import { Link, useLocation } from "react-router-dom";
import { useProducts } from "../../context/ProductContext";
import { ShopContext } from "../../context/shopContext";

const Shop = () => {
    const { products, setProducts, openEdit, handleIncreaseStock, handleDecreaseStock } = useProducts();
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const { globalValue } = useGlobal();
    const location = useLocation();
    const { addToCart } = useContext(ShopContext);

    // دریافت محصولات
    useEffect(() => {
        fetchProducts(globalValue).then(data => setProducts(data));
    }, [globalValue, setProducts]);

    // دریافت دسته‌بندی‌ها
    useEffect(() => {
        fetchCategories().then((data) => setCategories(data));
    }, []);

    // فیلتر محصولات بر اساس search query
    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const searchTerm = searchParams.get("search")?.toLowerCase() || "";

        if (!searchTerm) {
            setFilteredProducts(products);
        } else {
            setFilteredProducts(
                products.filter(p => p.productName?.toLowerCase().includes(searchTerm))
            );
        }
    }, [location.search, products]);


    const categoryImages = {
        1: "images/module.webp",
        2: "images/robotic.jpg",
        3: "images/sensors.webp",
        4: "images/device.png",
        6: "images/abzar.jfif",
        7: "images/kit.jfif",
        8: "images/batteries.jpg"
    };

    return (
        <div className="common-box" style={{marginBottom:"140px"}}>
            <div className="categories-grid mt-3">
                {categories.length > 0 ? (
                    categories.map(cat => (
                        <Link
                            key={cat.categoryId}
                            to={`/category/${cat.categoryId}`}
                            state={{ categoryName: cat.categoryName }}
                            className="category-card"
                            style={{ backgroundImage: `url('${categoryImages[cat.categoryId]}')` }}
                        >
                            <span>{cat.categoryName}</span>
                        </Link>
                    ))
                ) : <p>هیچ کالایی یافت نشد.</p>}
            </div>

            <hr/>
            <p className="h2">لیست کالاها</p>
            <div className="row products">
                {filteredProducts.length > 0 ? (
                    filteredProducts.map(product => (
                        <Product
                            key={product.id}
                            data={product}
                            onIncrease={() => handleIncreaseStock(product.id)}
                            onDecrease={() => handleDecreaseStock(product.id)}
                            onEdit={() => openEdit(product, { refetch: async () => await fetchProducts(globalValue) })}
                            onAdd={() => addToCart(product)}
                        />
                    ))
                ) : (
                    <p>هیچ کالایی یافت نشد.</p>
                )}

            </div>
        </div>
    );
};

export default Shop;
