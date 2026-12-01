import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faLock,
    faCreditCard,
    faCopy,
    faCheck,
    faTrash,
    faShoppingBag,
    faRightToBracket,
    faUser,
} from "@fortawesome/free-solid-svg-icons";
import CartItem from "./CartItem";
import { useShop } from "../../context/shopContext";
import { useAuth } from "../../context/AuthContext";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import ErrorMessage from "../../components/ui/ErrorMessage";
import { formatCardInput, formatMoney, formatNumber, toEnglishDigits } from "../../utils/format";
import {
    validateCardNumber16,
    validateFullName,
    validateIranPhone,
    validatePostalCodeOptional,
} from "../../utils/validation";

const Cart = () => {
    const {
        cart,
        cartItems,
        storeCard,
        cartLoading,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        submitCardPayment,
        showToast,
    } = useShop();
    const { user, isLoggedIn } = useAuth();

    const [copiedCard, setCopiedCard] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});

    const [payerCardNumber, setPayerCardNumber] = useState("");
    const [payerName, setPayerName] = useState("");
    const [trackingCode, setTrackingCode] = useState("");
    const [paymentNote, setPaymentNote] = useState("");
    const [shippingName, setShippingName] = useState("");
    const [shippingPhone, setShippingPhone] = useState("");
    const [shippingPostalCode, setShippingPostalCode] = useState("");
    const [shippingAddress, setShippingAddress] = useState("");

    useEffect(() => {
        if (user) {
            setShippingName((prev) => prev || user.fullName || "");
            setShippingPhone((prev) => prev || user.phone || "");
            setShippingPostalCode((prev) => prev || user.postalCode || "");
            setShippingAddress((prev) => prev || user.address || "");
            setPayerName((prev) => prev || user.fullName || "");
        }
    }, [user]);

    const handleCopyCard = async () => {
        const clean = (storeCard?.cardNumber || "").replace(/\s+/g, "");
        if (!clean) return;
        try {
            await navigator.clipboard.writeText(clean);
            setCopiedCard(true);
            showToast("شماره کارت فروشگاه کپی شد", "info");
            setTimeout(() => setCopiedCard(false), 2000);
        } catch {
            showToast("امکان کپی خودکار نبود، لطفاً دستی کپی کنید", "warning");
        }
    };

    const handleSubmitPayment = async (e) => {
        e.preventDefault();
        setError("");

        const errs = {};
        const cErr = validateCardNumber16(payerCardNumber);
        if (cErr) errs.payerCardNumber = cErr;

        const nErr = validateFullName(shippingName, "نام تحویل‌گیرنده");
        if (nErr) errs.shippingName = nErr;

        const phErr = validateIranPhone(shippingPhone);
        if (phErr) errs.shippingPhone = phErr;

        const pcErr = validatePostalCodeOptional(shippingPostalCode);
        if (pcErr) errs.shippingPostalCode = pcErr;

        if (!shippingAddress.trim() || shippingAddress.trim().length < 10) {
            errs.shippingAddress = "لطفاً آدرس کامل ارسال را وارد کنید (حداقل ۱۰ کاراکتر).";
        }

        setFieldErrors(errs);
        if (Object.keys(errs).length > 0) return;

        const digits = toEnglishDigits(payerCardNumber).replace(/\D/g, "");
        setSubmitting(true);
        try {
            await submitCardPayment({
                payerCardNumber: digits,
                payerName: payerName.trim(),
                trackingCode: trackingCode.trim(),
                paymentNote: paymentNote.trim(),
                shippingName: shippingName.trim(),
                shippingPhone: toEnglishDigits(shippingPhone).replace(/[\s-]/g, ""),
                shippingPostalCode: toEnglishDigits(shippingPostalCode).replace(/[\s-]/g, ""),
                shippingAddress: shippingAddress.trim(),
            });
        } catch (err) {
            setError(err.message || "خطا در ثبت اعلام واریز");
        } finally {
            setSubmitting(false);
        }
    };

    if (cartLoading) {
        return <LoadingState label="در حال بارگذاری سبد خرید..." />;
    }

    const totalItemsCount = (cartItems || []).reduce((sum, it) => sum + Number(it.count || 0), 0);
    const grandTotal = Number(cart?.totalAmount || 0);

    // Locked state after declaring card-to-card payment
    if (cart?.locked) {
        return (
            <div className="d-flex flex-column gap-4">
                <div className="rt-banner rt-banner--warning">
                    <FontAwesomeIcon icon={faLock} size="lg" className="mt-1" />
                    <div>
                        <div className="fw-bold mb-1">
                            اعلام واریز ثبت شد — سبد خرید قفل شده و در انتظار تایید مدیر است
                        </div>
                        <div className="small">
                            تا زمانی که مدیر فروشگاه واریز کارت‌به‌کارت شما را بررسی و تایید یا رد نکند، امکان تغییر یا ویرایش این سبد وجود ندارد. پس از تایید مدیر، سفارش نهایی شده و موجودی کالاها کسر می‌شود.
                        </div>
                    </div>
                </div>

                <div className="rt-grid-2">
                    <div className="rt-card">
                        <div className="d-flex align-items-center justify-content-between pb-3 mb-2 border-bottom">
                            <h1 className="h5 fw-bold mb-0">
                                اقلام سبد ثبت‌شده ({formatNumber(totalItemsCount)} عدد)
                            </h1>
                            <span className="rt-status-pill rt-status-pill--pending_review">
                                کد پیگیری سفارش: {cart.orderCode}
                            </span>
                        </div>

                        {(cartItems || []).map((item) => (
                            <CartItem key={item.id} data={item} locked />
                        ))}
                    </div>

                    <div className="rt-card d-flex flex-column gap-3">
                        <h2 className="h5 fw-bold mb-0">خلاصه اعلام واریز و ارسال</h2>
                        <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center">
                            <span className="text-muted">مبلغ کل اعلام‌شده</span>
                            <span className="h5 fw-bold text-primary mb-0">{formatMoney(grandTotal)}</span>
                        </div>

                        <div className="p-3 rounded-3 bg-light border d-flex flex-column gap-2 small">
                            <div className="d-flex justify-content-between">
                                <span className="text-muted">شماره کارت واریزکننده:</span>
                                <strong style={{ direction: "ltr" }}>{cart.payerCardNumber}</strong>
                            </div>
                            {cart.payerName && (
                                <div className="d-flex justify-content-between">
                                    <span className="text-muted">نام صاحب کارت:</span>
                                    <strong>{cart.payerName}</strong>
                                </div>
                            )}
                            {cart.trackingCode && (
                                <div className="d-flex justify-content-between">
                                    <span className="text-muted">کد پیگیری تراکنش:</span>
                                    <strong>{cart.trackingCode}</strong>
                                </div>
                            )}
                            <div className="d-flex justify-content-between">
                                <span className="text-muted">زمان ثبت واریز:</span>
                                <strong>{cart.submittedAtJalali || "—"}</strong>
                            </div>
                        </div>

                        <div className="p-3 rounded-3 bg-light border small">
                            <div className="text-muted mb-1">مشخصات تحویل‌گیرنده:</div>
                            <div className="fw-bold">{cart.shippingName} — {cart.shippingPhone}</div>
                            <div className="text-muted mt-1">{cart.shippingAddress}</div>
                        </div>

                        <div className="d-flex gap-2 flex-wrap">
                            <Link to="/profile" className="rt-btn rt-btn--primary flex-grow-1">
                                <FontAwesomeIcon icon={faUser} />
                                <span>پیگیری در پروفایل</span>
                            </Link>
                            <Link to="/shop" className="rt-btn rt-btn--outline flex-grow-1">
                                <FontAwesomeIcon icon={faShoppingBag} />
                                <span>بازگشت به فروشگاه</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!cartItems || cartItems.length === 0) {
        return (
            <div className="d-flex flex-column gap-3">
                <EmptyState
                    title="سبد خرید شما خالی است"
                    text="قطعات و ماژول‌های مورد نیاز خود را از فروشگاه انتخاب و به سبد اضافه کنید."
                />
                <div className="text-center">
                    <Link to="/shop" className="rt-btn rt-btn--primary">
                        <FontAwesomeIcon icon={faShoppingBag} />
                        <span>مشاهده محصولات فروشگاه</span>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="rt-grid-2">
            <div className="rt-card">
                <div className="d-flex align-items-center justify-content-between pb-3 mb-2 border-bottom flex-wrap gap-2">
                    <h1 className="h5 fw-bold mb-0">
                        سبد خرید شما ({formatNumber(totalItemsCount)} عدد کالا)
                    </h1>
                    <button
                        type="button"
                        className="rt-btn rt-btn--outline rt-btn--sm text-danger"
                        onClick={clearCart}
                    >
                        <FontAwesomeIcon icon={faTrash} />
                        <span>حذف کل سبد</span>
                    </button>
                </div>

                {cartItems.map((item) => (
                    <CartItem
                        key={item.id}
                        data={item}
                        onUpdateQuantity={updateCartQuantity}
                        onRemove={removeFromCart}
                    />
                ))}
            </div>

            <div className="d-flex flex-column gap-3">
                <div className="rt-card">
                    <h2 className="h5 fw-bold mb-3">خلاصه سفارش و پرداخت کارت‌به‌کارت</h2>

                    <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center mb-3">
                        <span className="fw-semibold">مبلغ قابل پرداخت</span>
                        <span className="h4 fw-bold text-primary mb-0">{formatMoney(grandTotal)}</span>
                    </div>

                    <div className="rt-bank-card">
                        <div className="d-flex justify-content-between align-items-center small opacity-75">
                            <span>شماره کارت مقصد فروشگاه</span>
                            <span>{storeCard?.bankName || "کارت بانکی فروشگاه"}</span>
                        </div>
                        <div className="rt-bank-card__number">
                            <span>{storeCard?.cardNumber || "۶۰۳۷-۹۹۷۵-۰۰۰۰-۰۰۰۰"}</span>
                            <button
                                type="button"
                                className="rt-btn rt-btn--sm rt-btn--accent"
                                onClick={handleCopyCard}
                            >
                                <FontAwesomeIcon icon={copiedCard ? faCheck : faCopy} />
                                <span>{copiedCard ? "کپی شد" : "کپی"}</span>
                            </button>
                        </div>
                        <div className="small">
                            به نام: <strong>{storeCard?.cardHolder || "فروشگاه روبوتک"}</strong>
                        </div>
                        {storeCard?.cardNote && (
                            <p className="small opacity-75 mt-2 mb-0" style={{ lineHeight: 1.6 }}>
                                {storeCard.cardNote}
                            </p>
                        )}
                    </div>

                    {!isLoggedIn ? (
                        <div className="rt-banner rt-banner--info mb-0 flex-column">
                            <div className="fw-bold">
                                برای اعلام واریز کارت‌به‌کارت و ثبت سفارش وارد حساب کاربری خود شوید
                            </div>
                            <div className="small">
                                سبد خرید فعلی شما حفظ شده و بلافاصله پس از ورود به پروفایل شما منتقل می‌شود.
                            </div>
                            <Link to="/register?redirect=/cart" className="rt-btn rt-btn--primary rt-btn--full mt-1">
                                <FontAwesomeIcon icon={faRightToBracket} />
                                <span>ورود یا ثبت‌نام و ادامه خرید</span>
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmitPayment} noValidate>
                            <ErrorMessage message={error} />

                            <h3 className="h6 fw-bold mb-2">۱. اطلاعات واریز کارت‌به‌کارت</h3>
                            <div className="rt-form-group">
                                <label className="rt-form-label">شماره کارت واریزکننده (۱۶ رقم) *</label>
                                <input
                                    type="text"
                                    className="rt-input rt-input--ltr text-center fw-bold"
                                    placeholder="6037-XXXX-XXXX-XXXX"
                                    value={payerCardNumber}
                                    onChange={(e) => {
                                        setPayerCardNumber(formatCardInput(e.target.value));
                                        setFieldErrors((p) => ({ ...p, payerCardNumber: "" }));
                                    }}
                                />
                                {fieldErrors.payerCardNumber && (
                                    <div className="text-danger small mt-1">{fieldErrors.payerCardNumber}</div>
                                )}
                            </div>

                            <div className="row">
                                <div className="col-md-6 rt-form-group">
                                    <label className="rt-form-label">نام صاحب کارت واریزی</label>
                                    <input
                                        type="text"
                                        className="rt-input"
                                        placeholder="نام دارنده کارت"
                                        value={payerName}
                                        onChange={(e) => setPayerName(e.target.value)}
                                    />
                                </div>
                                <div className="col-md-6 rt-form-group">
                                    <label className="rt-form-label">شماره پیگیری / مرجع (اختیاری)</label>
                                    <input
                                        type="text"
                                        className="rt-input rt-input--ltr"
                                        placeholder="کد پیگیری"
                                        value={trackingCode}
                                        onChange={(e) => setTrackingCode(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="rt-form-group">
                                <label className="rt-form-label">توضیحات پرداخت (اختیاری)</label>
                                <input
                                    type="text"
                                    className="rt-input"
                                    placeholder="مثلاً ساعت واریز یا توضیح اضافه"
                                    value={paymentNote}
                                    onChange={(e) => setPaymentNote(e.target.value)}
                                />
                            </div>

                            <hr className="my-3" />
                            <h3 className="h6 fw-bold mb-2">۲. مشخصات تحویل سفارش</h3>
                            <div className="row">
                                <div className="col-md-6 rt-form-group">
                                    <label className="rt-form-label">نام تحویل‌گیرنده *</label>
                                    <input
                                        type="text"
                                        className="rt-input"
                                        value={shippingName}
                                        onChange={(e) => {
                                            setShippingName(e.target.value);
                                            setFieldErrors((p) => ({ ...p, shippingName: "" }));
                                        }}
                                    />
                                    {fieldErrors.shippingName && (
                                        <div className="text-danger small mt-1">{fieldErrors.shippingName}</div>
                                    )}
                                </div>
                                <div className="col-md-6 rt-form-group">
                                    <label className="rt-form-label">شماره تماس *</label>
                                    <input
                                        type="tel"
                                        className="rt-input rt-input--ltr"
                                        placeholder="09123456789"
                                        value={shippingPhone}
                                        onChange={(e) => {
                                            setShippingPhone(toEnglishDigits(e.target.value).replace(/[^\d]/g, "").slice(0, 11));
                                            setFieldErrors((p) => ({ ...p, shippingPhone: "" }));
                                        }}
                                    />
                                    {fieldErrors.shippingPhone && (
                                        <div className="text-danger small mt-1">{fieldErrors.shippingPhone}</div>
                                    )}
                                </div>
                            </div>

                            <div className="rt-form-group">
                                <label className="rt-form-label">کد پستی (اختیاری)</label>
                                <input
                                    type="text"
                                    className="rt-input rt-input--ltr"
                                    value={shippingPostalCode}
                                    onChange={(e) => {
                                        setShippingPostalCode(toEnglishDigits(e.target.value).replace(/[^\d]/g, "").slice(0, 10));
                                        setFieldErrors((p) => ({ ...p, shippingPostalCode: "" }));
                                    }}
                                />
                                {fieldErrors.shippingPostalCode && (
                                    <div className="text-danger small mt-1">{fieldErrors.shippingPostalCode}</div>
                                )}
                            </div>

                            <div className="rt-form-group">
                                <label className="rt-form-label">آدرس کامل ارسال *</label>
                                <textarea
                                    rows={2}
                                    className="rt-textarea"
                                    value={shippingAddress}
                                    onChange={(e) => {
                                        setShippingAddress(e.target.value);
                                        setFieldErrors((p) => ({ ...p, shippingAddress: "" }));
                                    }}
                                />
                                {fieldErrors.shippingAddress && (
                                    <div className="text-danger small mt-1">{fieldErrors.shippingAddress}</div>
                                )}
                            </div>

                            <div className="rt-banner rt-banner--info small py-2">
                                توجه: پس از ثبت اعلام واریز، سبد خرید قفل می‌شود و امکان تغییر آن تا بررسی مدیر وجود ندارد.
                            </div>

                            <button
                                type="submit"
                                className="rt-btn rt-btn--success rt-btn--full"
                                disabled={submitting}
                            >
                                <FontAwesomeIcon icon={faCreditCard} />
                                <span>
                                    {submitting
                                        ? "در حال ثبت اعلام واریز..."
                                        : "اعلام واریز کارت‌به‌کارت و قفل سبد"}
                                </span>
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Cart;
