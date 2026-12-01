import { authHeaders } from "../api/client";
import { mapProduct } from "../utils/mapProduct";

const fetchProducts = async (globalValue = "") => {
    try {
        const base = globalValue || "";
        const response = await fetch(`${base}/api/get_products.php`, {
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
        console.error("خطا در دریافت کالاها:", error);
        return [];
    }
};

export default fetchProducts;
