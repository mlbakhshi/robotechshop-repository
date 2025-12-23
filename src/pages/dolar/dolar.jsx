import React, { useContext, useState } from "react";
import { DolarContext } from "../../context/DolarProvider";
import {getCookie} from "../../utility/cookie";
import {Link} from "react-router-dom";
import CustomNav from "../../components/CustomeNav";
import Panel from "../panel/panel";
import {useDeviceType} from "../../hook/useDeviceType";

const Dolar = () => {
    const [dolar, setDolar] = useState("");
    const [message, setMessage] = useState("");
    const { globalDolar, loading } = useContext(DolarContext);
    const userId = getCookie("userId");
    const device = useDeviceType();
    const handleDolar = async () => {
        setMessage("");

        // اطمینان از پر بودن فیلد
        if (!dolar) {
            setMessage("⚠️ لطفا نرخ دلار را وارد کنید.");
            return;
        }

        // اطمینان از اینکه مقدار عددی است
        const newRate = parseFloat(dolar);
        if (isNaN(newRate) || newRate <= 0) {
            setMessage("⚠️ مقدار وارد شده معتبر نیست.");
            return;
        }

        // // بررسی نرخ فعلی از Context
        // if (!loading && globalDolar && newRate <= globalDolar) {
        //     setMessage("✅ نرخ دلار کمتر یا برابر مقدار فعلی است. نیازی به تغییر نیست.");
        //     return; // ارسال به سرور متوقف می‌شود
        // }

        try {
            // const res = await fetch("http://localhost:8080/api/register_dolar.php", {
            const res = await fetch("/api/register_dolar.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ dolar: newRate }),
            });

            const data = await res.json();

            if (data.success) {
                setMessage("✅ نرخ دلار با موفقیت به‌روز شد.");
            } else {
                setMessage("❌ " + data.message);
            }
        } catch (error) {
            console.error(error);
            setMessage("⚠️ خطا در اتصال به سرور.");
        }
    };

    return (
        <div className={`d-flex ${device === "mobile" ? "flex-column" : "flex-row"}`}>
            <div className="col-md-2">
                {userId && (
                    <Panel className="nav-item">
                        <Link to="/search" className="nav-link" style={{color: "black"}}>پنل کاربری</Link>
                    </Panel>
                )}
            </div>
            <div className="col-md-10" style={{maxWidth: 400, margin: "50px auto", textAlign: "center"}}>
                <h2>قیمت امروز دلار</h2>

                {!loading && (
                    <p style={{color: "gray", marginBottom: 10}}>
                        نرخ فعلی: <strong>{globalDolar?.toLocaleString("fa-IR")} تومان</strong>
                    </p>
                )}

                <input
                    type="text"
                    placeholder="قیمت دلار جدید"
                    value={dolar}
                    onChange={(e) => setDolar(e.target.value)}
                    style={{width: "100%", marginBottom: 10}}
                />

                <div style={{marginBottom: 10}}>
                    <button
                        onClick={handleDolar}
                        className="btn btn-warning btn-lg"
                        style={{marginRight: 10}}
                    >
                        ثبت نرخ دلار امروز
                    </button>
                </div>

                {message && <p style={{marginTop: 20}}>{message}</p>}
            </div>
        </div>
    );
};

export default Dolar;