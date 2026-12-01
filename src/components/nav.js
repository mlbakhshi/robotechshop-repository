import React, { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faShoppingCart,
    faSearch,
    faUser,
    faShieldHalved,
    faStore,
    faRightFromBracket,
    faRightToBracket,
    faLock,
} from "@fortawesome/free-solid-svg-icons";
import { ShopContext } from "../context/shopContext";
import { useAuth } from "../context/AuthContext";
import Logout from "../pages/logout/logout";

const Nav = () => {
    const { cart, cartItems, pendingOrdersCount } = useContext(ShopContext);
    const { user, isLoggedIn, isAdmin, logout } = useAuth();
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const navigate = useNavigate();

    const itemCount = (cartItems || []).reduce((sum, item) => sum + Number(item.count || 0), 0);

    const handleLogout = () => {
        logout();
        setShowLogoutModal(false);
        navigate("/shop");
    };

    const handleSearch = (e) => {
        if (e) e.preventDefault();
        navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
    };

    return (
        <>
            <header className="rt-header">
                <div className="rt-header-inner">
                    <Link to="/shop" className="rt-brand">
                        <img
                            src="/images/header-logo1-removebg.png"
                            alt="فروشگاه تخصصی روباتیک Robotech"
                        />
                    </Link>

                    <form className="rt-search-box" onSubmit={handleSearch}>
                        <input
                            type="text"
                            placeholder="جستجو در قطعات، ماژول‌ها، سنسورها..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <button type="submit" aria-label="جستجو">
                            <FontAwesomeIcon icon={faSearch} />
                        </button>
                    </form>

                    <ul className="rt-nav-links">
                        <li>
                            <NavLink to="/shop" className="rt-nav-link">
                                <FontAwesomeIcon icon={faStore} />
                                <span>فروشگاه</span>
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/cart" className="rt-nav-link">
                                <FontAwesomeIcon icon={cart?.locked ? faLock : faShoppingCart} />
                                <span>سبد خرید</span>
                                {itemCount > 0 && (
                                    <span className={`rt-badge-count ${cart?.locked ? "rt-badge-count--warning" : ""}`}>
                                        {itemCount.toLocaleString("fa-IR")}
                                    </span>
                                )}
                            </NavLink>
                        </li>

                        {isLoggedIn && (
                            <li>
                                <NavLink to="/profile" className="rt-nav-link">
                                    <FontAwesomeIcon icon={faUser} />
                                    <span>{user?.fullName || user?.username || "پروفایل"}</span>
                                </NavLink>
                            </li>
                        )}

                        {isAdmin && (
                            <li>
                                <NavLink to="/admin/orders" className="rt-nav-link rt-nav-link--accent">
                                    <FontAwesomeIcon icon={faShieldHalved} />
                                    <span>پنل مدیریت</span>
                                    {pendingOrdersCount > 0 && (
                                        <span className="rt-badge-count">{pendingOrdersCount.toLocaleString("fa-IR")}</span>
                                    )}
                                </NavLink>
                            </li>
                        )}

                        {!isLoggedIn ? (
                            <li>
                                <NavLink to="/register" className="rt-nav-link rt-nav-link--accent">
                                    <FontAwesomeIcon icon={faRightToBracket} />
                                    <span>ورود / ثبت‌نام</span>
                                </NavLink>
                            </li>
                        ) : (
                            <li>
                                <button
                                    type="button"
                                    className="rt-nav-link text-danger"
                                    onClick={() => setShowLogoutModal(true)}
                                >
                                    <FontAwesomeIcon icon={faRightFromBracket} />
                                    <span>خروج</span>
                                </button>
                            </li>
                        )}
                    </ul>
                </div>
            </header>

            <nav className="rt-mobile-nav" aria-label="منوی موبایل">
                <NavLink to="/shop" className="rt-mobile-nav__item">
                    <FontAwesomeIcon icon={faStore} />
                    <span>فروشگاه</span>
                </NavLink>
                <NavLink to="/cart" className="rt-mobile-nav__item">
                    <FontAwesomeIcon icon={cart?.locked ? faLock : faShoppingCart} />
                    {itemCount > 0 && (
                        <span className="rt-mobile-nav__badge">{itemCount.toLocaleString("fa-IR")}</span>
                    )}
                    <span>سبد خرید</span>
                </NavLink>
                {isLoggedIn ? (
                    <NavLink to="/profile" className="rt-mobile-nav__item">
                        <FontAwesomeIcon icon={faUser} />
                        <span>پروفایل</span>
                    </NavLink>
                ) : (
                    <NavLink to="/register" className="rt-mobile-nav__item">
                        <FontAwesomeIcon icon={faRightToBracket} />
                        <span>ورود</span>
                    </NavLink>
                )}
                {isAdmin && (
                    <NavLink to="/admin/orders" className="rt-mobile-nav__item">
                        <FontAwesomeIcon icon={faShieldHalved} />
                        {pendingOrdersCount > 0 && (
                            <span className="rt-mobile-nav__badge">{pendingOrdersCount.toLocaleString("fa-IR")}</span>
                        )}
                        <span>مدیریت</span>
                    </NavLink>
                )}
                {isLoggedIn && (
                    <button
                        type="button"
                        className="rt-mobile-nav__item"
                        onClick={() => setShowLogoutModal(true)}
                    >
                        <FontAwesomeIcon icon={faRightFromBracket} />
                        <span>خروج</span>
                    </button>
                )}
            </nav>

            {showLogoutModal && (
                <Logout
                    message="آیا مطمئن هستید که می‌خواهید از حساب کاربری خود خارج شوید؟"
                    onConfirm={handleLogout}
                    onCancel={() => setShowLogoutModal(false)}
                />
            )}
        </>
    );
};

export default Nav;
