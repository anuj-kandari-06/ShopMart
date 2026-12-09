import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../Context/CartContext";

const API_URL = "http://localhost:5000";

function Header() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [user, setUser] = useState(null);
    const profileRef = useRef(null);
    const navigate = useNavigate();
    const { cartItems, wishlistItems } = useCart();

    useEffect(() => {
        const handlePageShow = () => window.dispatchEvent(new Event("wishlist-refresh"));
        window.addEventListener("pageshow", handlePageShow);
        return () => window.removeEventListener("pageshow", handlePageShow);
    }, []);

    useEffect(() => {
        const checkUser = async () => {
            try {
                const response = await fetch(`${API_URL}/api/me`, {
                    credentials: "include"
                });

                if (response.ok) {
                    const data = await response.json();
                    setUser(data.user);
                } else {
                    setUser(null);
                }
            } catch (error) {
                console.error("User check failed:", error);
                setUser(null);
            }
        };

        checkUser();
        window.addEventListener("auth-change", checkUser);
        return () => window.removeEventListener("auth-change", checkUser);
    }, []);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setProfileOpen(false);
            }
        };

        document.addEventListener("pointerdown", handleOutsideClick);
        return () => document.removeEventListener("pointerdown", handleOutsideClick);
    }, []);

    const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

    const closeMenu = () => {
        setMenuOpen(false);
        setProfileOpen(false);
    };

    const handleLogout = async () => {
        try {
            const response = await fetch(`${API_URL}/api/logout`, {
                method: "POST",
                credentials: "include"
            });

            if (!response.ok) {
                console.error("Logout failed");
                return;
            }

            setUser(null);
            closeMenu();
            window.dispatchEvent(new Event("auth-change"));
            navigate("/");
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    const navLinkClass = "rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-blue-600";
    const dropdownLinkClass = "flex items-center rounded-xl px-3 py-3 font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-600";
    const iconLinkClass = "flex h-11 w-11 flex-col items-center justify-center gap-1 text-slate-600 transition hover:text-blue-600";

    return (
        <header className="sticky top-0 z-50 w-full border-b border-blue-100 bg-white/95 shadow-sm backdrop-blur-md">
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-5 sm:px-6 sm:py-4 lg:px-8">

                <Link
                    to="/"
                    onClick={closeMenu}
                    className="shrink-0 text-xl font-extrabold tracking-tight text-blue-600 sm:text-2xl lg:text-3xl"
                >
                    ShopMart<span className="text-slate-800">.</span>
                </Link>

                <nav className={`${menuOpen ? "flex" : "hidden"} absolute left-0 top-full z-50 w-full flex-col gap-2 border-b border-blue-100 bg-white p-4 shadow-lg lg:static lg:flex lg:w-auto lg:flex-1 lg:flex-row lg:items-center lg:justify-center lg:gap-2 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}>
                    <Link to="/" onClick={closeMenu} className={navLinkClass}>Home</Link>
                    <Link to="/products" onClick={closeMenu} className={navLinkClass}>Products</Link>
                    <Link to="/about" onClick={closeMenu} className={navLinkClass}>About</Link>
                    <Link to="/contact" onClick={closeMenu} className={navLinkClass}>Contact</Link>
                </nav>

                <div className="flex shrink-0 items-center gap-2 sm:gap-4 lg:gap-5">

                    <div className="relative" ref={profileRef}>
                        <button
                            type="button"
                            onClick={() => setProfileOpen(prev => !prev)}
                            className={iconLinkClass}
                            aria-expanded={profileOpen}
                            aria-label={profileOpen ? "Close profile menu" : "Open profile menu"}
                        >
                            <i className="fa-regular fa-user text-[21px] leading-none"></i>
                            <span className="text-[10px] font-semibold leading-none sm:text-xs">Profile</span>
                        </button>

                        {profileOpen && (
                            <div className="absolute right-0 top-full z-[60] mt-3 w-[min(19rem,calc(100vw-1.5rem))] rounded-2xl border border-blue-100 bg-white p-4 shadow-xl sm:p-5">
                                <div className="rounded-xl bg-blue-50 p-3">
                                    <h3 className="break-words text-base font-bold text-slate-900">
                                        {user ? user.name : "Welcome to ShopMart"}
                                    </h3>
                                    <p className="mt-1 break-all text-sm text-slate-500">
                                        {user ? (user.email || user.mobile || "") : "Login to manage your account and orders."}
                                    </p>
                                </div>

                                {!user && (
                                    <div className="mt-4">
                                        <Link to="/login" onClick={closeMenu} className="block rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-blue-700">
                                            LOGIN / SIGNUP
                                        </Link>
                                    </div>
                                )}

                                <div className="my-3 border-t border-slate-100"></div>

                                <div className="flex flex-col gap-1 text-sm">
                                    {user ? (
                                        <>
                                            <Link to="/my-orders" onClick={closeMenu} className={dropdownLinkClass}>
                                                <i className="fa-solid fa-box-open mr-3 w-4"></i>My Orders
                                            </Link>
                                            <Link to="/wishlist" onClick={closeMenu} className={dropdownLinkClass}>
                                                <i className="fa-solid fa-heart mr-3 w-4"></i>Wishlist
                                            </Link>
                                            <Link to="/cart" onClick={closeMenu} className={dropdownLinkClass}>
                                                <i className="fa-solid fa-cart-shopping mr-3 w-4"></i>Cart
                                            </Link>
                                            <Link to="/profile" onClick={closeMenu} className={dropdownLinkClass}>
                                                <i className="fa-solid fa-user-pen mr-3 w-4"></i>Edit Profile
                                            </Link>

                                            {user.role === "admin" && (
                                                <Link to="/admin" onClick={closeMenu} className={dropdownLinkClass}>
                                                    <i className="fa-solid fa-gauge-high mr-3 w-4"></i>Admin Dashboard
                                                </Link>
                                            )}

                                            <button type="button" onClick={handleLogout} className="flex items-center rounded-xl px-3 py-3 text-left font-medium text-red-600 transition hover:bg-red-50">
                                                <i className="fa-solid fa-arrow-right-from-bracket mr-3 w-4"></i>Logout
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <Link to="/wishlist" onClick={closeMenu} className={dropdownLinkClass}>
                                                <i className="fa-regular fa-heart mr-3 w-4"></i>Wishlist
                                            </Link>
                                            <Link to="/cart" onClick={closeMenu} className={dropdownLinkClass}>
                                                <i className="fa-solid fa-cart-shopping mr-3 w-4"></i>Cart
                                            </Link>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <Link
                        to="/wishlist"
                        onClick={() => setMenuOpen(false)}
                        aria-label={`Wishlist${wishlistItems.length > 0 ? `, ${wishlistItems.length} items` : ""}`}
                        className={iconLinkClass}
                    >
                        <span className="relative flex h-[21px] items-center justify-center">
                            <i className="fa-regular fa-heart text-[22px] leading-none"></i>
                            {wishlistItems.length > 0 && (
                                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                                    {wishlistItems.length}
                                </span>
                            )}
                        </span>
                        <span className="text-[10px] font-semibold leading-none sm:text-xs">Wishlist</span>
                    </Link>

                    <Link
                        to="/cart"
                        onClick={() => setMenuOpen(false)}
                        aria-label={`Cart, ${cartCount} items`}
                        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm transition hover:bg-blue-700"
                    >
                        <i className="fa-solid fa-cart-shopping text-lg"></i>
                        {cartCount > 0 && (
                            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white ring-2 ring-white">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    <button
                        type="button"
                        onClick={() => {
                            setMenuOpen(prev => !prev);
                            setProfileOpen(false);
                        }}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg text-slate-700 transition hover:bg-blue-50 hover:text-blue-600 lg:hidden"
                        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={menuOpen}
                    >
                        <i className={`fa-solid ${menuOpen ? "fa-xmark" : "fa-bars"}`}></i>
                    </button>
                </div>
            </div>
        </header>
    );
}

export default Header;
