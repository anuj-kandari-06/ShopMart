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
                const response = await fetch(`${API_URL}/api/me`, { credentials: "include" });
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

    const navLinkClass = "relative w-fit font-medium text-gray-700 transition-colors duration-200 hover:text-blue-600";
    const dropdownLinkClass = "rounded-lg px-3 py-3 font-medium transition-colors hover:bg-gray-50 hover:text-blue-600";
    const iconLinkClass = "flex flex-col items-center justify-center gap-1 text-gray-700 transition-colors duration-200 hover:text-blue-600";

    return (
        <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white shadow-sm">
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-3 py-3 sm:gap-5 sm:px-6 sm:py-4 lg:px-8">
                <Link
                    to="/"
                    onClick={closeMenu}
                    className="shrink-0 text-xl font-extrabold tracking-tight text-blue-600 transition-colors hover:text-blue-700 sm:text-2xl lg:text-3xl"
                >
                    ShopMart<span className="text-gray-800">.</span>
                </Link>

                <nav className={`${menuOpen ? "flex" : "hidden"} absolute left-0 top-full z-50 w-full flex-col gap-5 border-b border-gray-100 bg-white p-5 shadow-lg lg:static lg:flex lg:w-auto lg:flex-1 lg:flex-row lg:items-center lg:justify-center lg:gap-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}>
                    <Link to="/" onClick={closeMenu} className={navLinkClass}>Home</Link>
                    <Link to="/products" onClick={closeMenu} className={navLinkClass}>Products</Link>
                    <Link to="/" onClick={closeMenu} className={navLinkClass}>About</Link>
                    <Link to="/" onClick={closeMenu} className={navLinkClass}>Contact</Link>
                </nav>

                <div className="flex shrink-0 items-center gap-3 sm:gap-5 lg:gap-6">
                    <div className="relative" ref={profileRef}>
                        <button
                            type="button"
                            onClick={() => setProfileOpen(prev => !prev)}
                            className={iconLinkClass}
                            aria-expanded={profileOpen}
                            aria-label={profileOpen ? "Close profile menu" : "Open profile menu"}
                        >
                            <i className="fa-regular fa-user text-lg sm:text-xl"></i>
                            <span className="text-[10px] font-semibold sm:text-xs">Profile</span>
                        </button>

                        {profileOpen && (
                            <div className="absolute right-0 top-full z-[60] mt-3 w-[min(19rem,calc(100vw-1.5rem))] rounded-xl border border-gray-200 bg-white p-4 shadow-xl sm:p-5">
                                <h3 className="break-words text-base font-bold text-gray-900">
                                    {user ? user.name : "Welcome"}
                                </h3>
                                <p className="mt-1 break-all text-sm leading-relaxed text-gray-500">
                                    {user ? (user.email || user.mobile || "") : "To access account and manage orders."}
                                </p>

                                {!user && (
                                    <div className="mt-4">
                                        <Link
                                            to="/login"
                                            onClick={closeMenu}
                                            className="inline-block rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-blue-600 transition-colors hover:border-blue-500 hover:bg-blue-50"
                                        >
                                            LOGIN / SIGNUP
                                        </Link>
                                    </div>
                                )}

                                <hr className="my-4 border-gray-100" />

                                <div className="flex flex-col gap-1 text-sm text-gray-700">
                                    {user ? (
                                        <>
                                            <Link to="/my-orders" onClick={closeMenu} className={dropdownLinkClass}>
                                                <i className="fa-brands fa-shopify mr-2"></i>My Orders
                                            </Link>
                                            <Link to="/wishlist" onClick={closeMenu} className={dropdownLinkClass}>
                                                <i className="fa-solid fa-heart mr-2"></i>Wishlist
                                            </Link>
                                            <Link to="/cart" onClick={closeMenu} className={dropdownLinkClass}>
                                                <i className="fa-solid fa-cart-shopping mr-2"></i>Cart
                                            </Link>
                                            <Link to="/profile" onClick={closeMenu} className={dropdownLinkClass}>
                                                <i className="fa-solid fa-user-pen mr-2"></i>Edit Profile
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                className="rounded-lg px-3 py-3 text-left font-medium text-red-600 transition-colors hover:bg-red-50"
                                            >
                                                <i className="fa-solid fa-arrow-right-from-bracket mr-2"></i>Logout
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <Link to="/wishlist" onClick={closeMenu} className={dropdownLinkClass}>Wishlist</Link>
                                            <Link to="/" onClick={closeMenu} className={dropdownLinkClass}>Contact Us</Link>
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
                        <span className="relative">
                            <i className="fa-regular fa-heart text-lg sm:text-xl"></i>
                        </span>
                        <span className="text-[10px] font-semibold sm:text-xs">Wishlist</span>
                    </Link>

                    <Link
                        to="/cart"
                        onClick={() => setMenuOpen(false)}
                        aria-label={`Cart, ${cartCount} items`}
                        className="relative flex items-center justify-center rounded-lg bg-blue-600 p-2.5 text-white transition-colors hover:bg-blue-700 sm:gap-2 sm:px-4 sm:py-2"
                    >
                        <i className="fa-solid fa-cart-shopping text-base"></i>
                        <span className="hidden sm:inline">Cart</span>
                        {cartCount > 0 && (
                            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white ring-2 ring-white">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMenuOpen(prev => !prev)}
                        className="flex h-10 w-10 items-center justify-center rounded-lg text-xl text-gray-700 transition-colors duration-200 hover:bg-gray-100 hover:text-blue-600 lg:hidden"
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
