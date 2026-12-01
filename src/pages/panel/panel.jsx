import React, { useContext } from "react";
import { NavLink } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faClipboardCheck,
    faPlusSquare,
    faCreditCard,
    faDollarSign,
    faBoxesStacked,
} from "@fortawesome/free-solid-svg-icons";
import { ShopContext } from "../../context/shopContext";
import { formatNumber } from "../../utils/format";

const Panel = () => {
    const { pendingOrdersCount } = useContext(ShopContext);

    return (
        <nav aria-label="منوی مدیریت">
            <div className="fw-bold small text-muted mb-2 px-2">پنل مدیریت فروشگاه</div>
            <ul className="admin-nav-list">
                <li>
                    <NavLink to="/admin/orders" className="admin-nav-link">
                        <span className="d-flex align-items-center gap-2">
                            <FontAwesomeIcon icon={faClipboardCheck} />
                            <span>سفارش‌ها و واریزها</span>
                        </span>
                        {pendingOrdersCount > 0 && (
                            <span className="rt-badge-count">{formatNumber(pendingOrdersCount)}</span>
                        )}
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/search" className="admin-nav-link">
                        <span className="d-flex align-items-center gap-2">
                            <FontAwesomeIcon icon={faPlusSquare} />
                            <span>ثبت و ویرایش کالا</span>
                        </span>
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/admin/settings" className="admin-nav-link">
                        <span className="d-flex align-items-center gap-2">
                            <FontAwesomeIcon icon={faCreditCard} />
                            <span>تنظیمات کارت فروشگاه</span>
                        </span>
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/dolar" className="admin-nav-link">
                        <span className="d-flex align-items-center gap-2">
                            <FontAwesomeIcon icon={faDollarSign} />
                            <span>قیمت دلار</span>
                        </span>
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/report" className="admin-nav-link">
                        <span className="d-flex align-items-center gap-2">
                            <FontAwesomeIcon icon={faBoxesStacked} />
                            <span>گزارش موجودی</span>
                        </span>
                    </NavLink>
                </li>
            </ul>
        </nav>
    );
};

export default Panel;
