import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faRightToBracket,
    faUserPlus,
    faEye,
    faEyeSlash,
    faCheck,
    faTimes,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../../context/AuthContext";
import ErrorMessage from "../../components/ui/ErrorMessage";
import {
    ASCII_PASSWORD_REGEX,
    getPasswordChecks,
    validateFullName,
    validateIranPhone,
    validatePassword,
    validateUsername,
} from "../../utils/validation";
import { toEnglishDigits } from "../../utils/format";

const Register = ({ initialTab = "login" }) => {
    const [tab, setTab] = useState(initialTab);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [fieldErrors, setFieldErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    const { login, register } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const redirectTo = new URLSearchParams(location.search).get("redirect") || "/shop";
    const passChecks = getPasswordChecks(password);

    const switchTab = (nextTab) => {
        setTab(nextTab);
        setError("");
        setFieldErrors({});
        setSuccessMsg("");
    };

    const validateForm = () => {
        const errs = {};

        if (tab === "login") {
            if (!username.trim()) errs.username = "نام کاربری الزامی است.";
            if (!password) {
                errs.password = "رمز عبور الزامی است.";
            } else if (!ASCII_PASSWORD_REGEX.test(password)) {
                errs.password = "رمز عبور فقط باید شامل کاراکترهای انگلیسی باشد (حروف فارسی مجاز نیست).";
            }
        } else {
            const uErr = validateUsername(username);
            if (uErr) errs.username = uErr;

            const nErr = validateFullName(fullName);
            if (nErr) errs.fullName = nErr;

            const phErr = validateIranPhone(phone);
            if (phErr) errs.phone = phErr;

            const pErr = validatePassword(password);
            if (pErr) errs.password = pErr;

            if (!confirmPassword) {
                errs.confirmPassword = "تکرار رمز عبور الزامی است.";
            } else if (password !== confirmPassword) {
                errs.confirmPassword = "رمز عبور و تکرار آن یکسان نیستند.";
            }
        }

        setFieldErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccessMsg("");

        if (!validateForm()) return;

        setSubmitting(true);
        try {
            if (tab === "login") {
                const res = await login(username.trim(), password);
                setSuccessMsg("ورود با موفقیت انجام شد.");
                const target = res.role === "admin" && redirectTo === "/shop" ? "/admin/orders" : redirectTo;
                setTimeout(() => navigate(target), 350);
            } else {
                const cleanPhone = toEnglishDigits(phone).replace(/[\s-]/g, "");
                await register({
                    username: username.trim(),
                    password,
                    confirmPassword,
                    fullName: fullName.trim(),
                    phone: cleanPhone,
                });
                setSuccessMsg("حساب کاربری شما ساخته شد و وارد شدید.");
                setTimeout(() => navigate(redirectTo), 350);
            }
        } catch (err) {
            setError(err.message || "خطا در انجام عملیات");
        } finally {
            setSubmitting(false);
        }
    };

    const hasNonAsciiInPassword = password.length > 0 && !ASCII_PASSWORD_REGEX.test(password);

    return (
        <div style={{ maxWidth: 480, margin: "28px auto" }}>
            <div className="rt-card">
                <div className="d-flex gap-2 mb-4 p-1 rounded-3 bg-light border">
                    <button
                        type="button"
                        className={`rt-btn flex-grow-1 ${tab === "login" ? "rt-btn--primary" : "rt-btn--outline border-0"}`}
                        onClick={() => switchTab("login")}
                    >
                        <FontAwesomeIcon icon={faRightToBracket} />
                        <span>ورود به حساب</span>
                    </button>
                    <button
                        type="button"
                        className={`rt-btn flex-grow-1 ${tab === "register" ? "rt-btn--primary" : "rt-btn--outline border-0"}`}
                        onClick={() => switchTab("register")}
                    >
                        <FontAwesomeIcon icon={faUserPlus} />
                        <span>ثبت‌نام مشتری جدید</span>
                    </button>
                </div>

                <h1 className="h5 fw-bold text-center mb-3">
                    {tab === "login" ? "ورود به فروشگاه روبوتک" : "ساخت حساب کاربری جدید"}
                </h1>

                <ErrorMessage message={error} />
                {successMsg && <div className="rt-banner rt-banner--success">{successMsg}</div>}

                <form onSubmit={handleSubmit} noValidate>
                    <div className="rt-form-group">
                        <label className="rt-form-label">نام کاربری *</label>
                        <input
                            type="text"
                            className="rt-input rt-input--ltr"
                            placeholder="مثلاً ali_rezaei (فقط حروف انگلیسی و عدد)"
                            value={username}
                            onChange={(e) => {
                                setUsername(e.target.value);
                                setFieldErrors((prev) => ({ ...prev, username: "" }));
                            }}
                        />
                        {fieldErrors.username && (
                            <div className="text-danger small mt-1">{fieldErrors.username}</div>
                        )}
                    </div>

                    {tab === "register" && (
                        <>
                            <div className="rt-form-group">
                                <label className="rt-form-label">نام و نام خانوادگی *</label>
                                <input
                                    type="text"
                                    className="rt-input"
                                    placeholder="نام کامل شما"
                                    value={fullName}
                                    onChange={(e) => {
                                        setFullName(e.target.value);
                                        setFieldErrors((prev) => ({ ...prev, fullName: "" }));
                                    }}
                                />
                                {fieldErrors.fullName && (
                                    <div className="text-danger small mt-1">{fieldErrors.fullName}</div>
                                )}
                            </div>
                            <div className="rt-form-group">
                                <label className="rt-form-label">شماره موبایل *</label>
                                <input
                                    type="tel"
                                    className="rt-input rt-input--ltr"
                                    placeholder="09123456789"
                                    value={phone}
                                    onChange={(e) => {
                                        setPhone(toEnglishDigits(e.target.value).replace(/[^\d]/g, "").slice(0, 11));
                                        setFieldErrors((prev) => ({ ...prev, phone: "" }));
                                    }}
                                />
                                {fieldErrors.phone && (
                                    <div className="text-danger small mt-1">{fieldErrors.phone}</div>
                                )}
                            </div>
                        </>
                    )}

                    <div className="rt-form-group">
                        <label className="rt-form-label">رمز عبور *</label>
                        <div className="position-relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                className="rt-input rt-input--ltr"
                                style={{ paddingLeft: 40 }}
                                placeholder="حداقل ۸ کاراکتر انگلیسی + عدد"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setFieldErrors((prev) => ({ ...prev, password: "" }));
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((s) => !s)}
                                style={{
                                    position: "absolute",
                                    left: 10,
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    border: "none",
                                    background: "transparent",
                                    color: "#64748b",
                                    cursor: "pointer",
                                }}
                                aria-label="نمایش رمز عبور"
                            >
                                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                            </button>
                        </div>

                        {hasNonAsciiInPassword && (
                            <div className="text-danger small mt-1">
                                صفحه‌کلید شما فارسی است یا فاصله دارد؛ رمز عبور فقط حروف انگلیسی، عدد و کاراکتر مجاز می‌پذیرد.
                            </div>
                        )}
                        {fieldErrors.password && !hasNonAsciiInPassword && (
                            <div className="text-danger small mt-1">{fieldErrors.password}</div>
                        )}

                        {tab === "register" && (
                            <div className="mt-2 p-2 rounded-3 bg-light border small d-flex flex-column gap-1">
                                <div className={passChecks.onlyEnglishAscii ? "text-success" : "text-muted"}>
                                    <FontAwesomeIcon icon={passChecks.onlyEnglishAscii ? faCheck : faTimes} className="ms-1" />
                                    فقط حروف انگلیسی، اعداد و علائم مجاز (بدون حروف فارسی و فاصله)
                                </div>
                                <div className={passChecks.minLength ? "text-success" : "text-muted"}>
                                    <FontAwesomeIcon icon={passChecks.minLength ? faCheck : faTimes} className="ms-1" />
                                    حداقل ۸ کاراکتر (حداکثر ۶۴)
                                </div>
                                <div className={passChecks.hasLetterAndDigit ? "text-success" : "text-muted"}>
                                    <FontAwesomeIcon icon={passChecks.hasLetterAndDigit ? faCheck : faTimes} className="ms-1" />
                                    شامل حداقل یک حرف انگلیسی و یک عدد
                                </div>
                            </div>
                        )}
                    </div>

                    {tab === "register" && (
                        <div className="rt-form-group">
                            <label className="rt-form-label">تکرار رمز عبور *</label>
                            <input
                                type={showPassword ? "text" : "password"}
                                className="rt-input rt-input--ltr"
                                placeholder="تکرار رمز عبور"
                                value={confirmPassword}
                                onChange={(e) => {
                                    setConfirmPassword(e.target.value);
                                    setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
                                }}
                            />
                            {fieldErrors.confirmPassword && (
                                <div className="text-danger small mt-1">{fieldErrors.confirmPassword}</div>
                            )}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="rt-btn rt-btn--accent rt-btn--full mt-2"
                        disabled={submitting}
                    >
                        {submitting
                            ? "لطفاً صبر کنید..."
                            : tab === "login"
                            ? "ورود به حساب"
                            : "ثبت‌نام و ورود"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Register;
