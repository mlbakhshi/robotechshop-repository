import { authHeaders } from "../api/client";
import { mapProduct } from "../utils/mapProduct";

const fetchCategoriesProducts = async (categoryId) => {
    try {
        const response = await fetch(`/api/get_categories_products.php?categoryId=${encodeURIComponent(categoryId)}`, {
            headers: authHeaders(),
        });
        const data = await response.json();
        const productsArray = data.products;

        if (!Array.isArray(productsArray)) {
            console.error("خطا: داده‌های دریافت‌شده آرایه نیستند!", data);
            return [];
        }

        return productsArray.map((product, index) => mapProduct(product, index));
    } catch (error) {
        console.error("خطا در دریافت کالاهای دسته‌بندی:", error);
        return [];
    }
};

export default fetchCategoriesProducts;
