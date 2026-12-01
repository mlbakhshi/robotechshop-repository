import React, { useContext, useState } from "react";
import { DolarContext } from "../../context/DolarProvider";
import AdminLayout from "../../components/ui/AdminLayout";
import { apiRequest } from "../../api/client";
import { useShop } from "../../context/shopContext";
import { formatMoney, toEnglishDigits } from "../../utils/format";

const Dolar = () => {
    const [dolar, setDolar] = useState("");
    const { globalDolar, setGlobalDolar, loading } = useContext(DolarContext);
    const { showToast } = useShop();
    const [saving, setSaving] = useState(false);

    const handleDolar = async (e) => {
        e.preventDefault();
        const newRate = parseFloat(toEnglishDigits(dolar).replace(/,/g, ""));
        if (Number.isNaN(newRate) || newRate <= 0) {
            showToast("لطفاً نرخ دلار معتبر وارد کنید.", "warning");
            return;
        }

        setSaving(true);
        try {
            await apiRequest("/api/register_dolar.php", {
                method: "POST",
                body: JSON.stringify({ dolar: newRate }),
            });
            setGlobalDolar(newRate);
            setDolar("");
            showToast("نرخ دلار با موفقیت به‌روزرسانی شد.", "success");
        } catch (err) {
            showToast(err.message || "خطا در ثبت نرخ دلار", "error");
        } finally {
            setSaving(false);
        }
    };

    return (
        <AdminLayout>
            <div className="rt-card" style={{ maxWidth: 520 }}>
                <h1 className="h4 fw-bold mb-2">مدیریت نرخ دلار</h1>
                {!loading && globalDolar && (
                    <p className="text-muted mb-3">
                        نرخ فعلی ثبت‌شده: <strong className="text-primary">{formatMoney(globalDolar)}</strong>
                    </p>
                )}

                <form onSubmit={handleDolar} className="d-flex flex-column gap-3">
                    <div className="rt-form-group mb-0">
                        <label className="rt-form-label">نرخ جدید دلار (تومان)</label>
                        <input
                            type="text"
                            className="rt-input rt-input--ltr"
                            placeholder="مثلاً 165000"
                            value={dolar}
                            onChange={(e) => setDolar(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="rt-btn rt-btn--accent" disabled={saving}>
                        {saving ? "در حال ذخیره..." : "ثبت نرخ دلار امروز"}
                    </button>
                </form>
            </div>
        </AdminLayout>
    );
};

export default Dolar;
