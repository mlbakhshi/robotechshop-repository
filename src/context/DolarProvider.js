import React, { createContext, useState, useEffect } from "react";

export const DolarContext = createContext();

export const DolarProvider = ({ children }) => {
    const [globalDolar, setGlobalDolar] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // const res = await fetch("http://localhost:8080/api/get_dolar.php");
                const res = await fetch("/api/get_dolar.php");
                const data = await res.json();

                if (data.success && data.product?.DolarRate) {
                    setGlobalDolar(parseFloat(data.product.DolarRate)); // 👈 عدد خالص ذخیره کن
                } else {
                    console.error("ساختار داده نادرست یا خالی است:", data);
                }
            } catch (error) {
                console.error("خطا در خواندن داده از سرور:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return (
        <DolarContext.Provider value={{ globalDolar, setGlobalDolar, loading }}>
            {children}
        </DolarContext.Provider>
    );
};