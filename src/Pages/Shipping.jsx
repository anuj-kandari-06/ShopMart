import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../Context/CartContext";
import { USD_TO_INR, formatPrice } from "../Utils/Currency";

function Shipping() {
    const [paymentMode, setPaymentMode] = useState("cod");
    const [placingOrder, setPlacingOrder] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();
    const { cartItems, clearCart } = useCart();

    const getPriceInINR = (item) => {
        const price = Number(item.price) || 0;
        return item.currency === "USD" ? price * USD_TO_INR : price;
    };

    const subtotal = cartItems.reduce(
        (total, item) => total + getPriceInINR(item) * Number(item.quantity || 1),
        0
    );

    const totalItems = cartItems.reduce(
        (total, item) => total + Number(item.quantity || 1),
        0
    );

    const shippingCharge = subtotal > 0 ? 0 : 0;
    const totalAmount = subtotal + shippingCharge;

    useEffect(() => {
        const checkUser = async () => {
            try {
                const response = await fetch("http://localhost:5000/api/me", {
                    credentials: "include"
                });

                if (response.status === 401) {
                    navigate("/login", {
                        state: { from: "/shipping" },
                        replace: true
                    });
                    return;
                }

                if (!response.ok) throw new Error("Unable to fetch user details");

                const data = await response.json();
                setUser(data.user);
            } catch (error) {
                console.error("Shipping user check failed:", error);
                setError("Unable to load your details. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        checkUser();
    }, [navigate]);

    const handlePlaceOrder = async (e) => {
        e.preventDefault();

        if (placingOrder) return;

        if (cartItems.length === 0) {
            alert("Your cart is empty");
            navigate("/cart");
            return;
        }

        setPlacingOrder(true);

        const formData = new FormData(e.currentTarget);

        const shippingAddress = {
            name: formData.get("name"),
            mobile: formData.get("mobile"),
            email: formData.get("email"),
            address: formData.get("address"),
            city: formData.get("city"),
            state: formData.get("state"),
            pincode: formData.get("pincode")
        };

        const items = cartItems.map(item => ({
            productId: String(item.id ?? item._id),
            title: item.title,
            price: getPriceInINR(item),
            currency: "INR",
            quantity: Number(item.quantity),
            thumbnail: item.thumbnail || item.images?.[0] || ""
        }));

        try {
            const response = await fetch("http://localhost:5000/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    items,
                    shippingAddress,
                    paymentMode
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Order failed");
                return;
            }

            clearCart();

            navigate("/order-success", {
                state: { order: data.order }
            });
        } catch (error) {
            console.error("Order error:", error);
            alert("Something went wrong. Please try again.");
        } finally {
            setPlacingOrder(false);
        }
    };

    const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100";

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f1f6ff]">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"></div>
                    <p className="text-sm font-medium text-slate-500">Loading your details...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f1f6ff] px-4">
                <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
                    <i className="fa-solid fa-circle-exclamation mb-4 text-3xl text-red-500"></i>
                    <p className="font-semibold text-slate-800">{error}</p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-5 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f1f6ff] px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <Link to="/" className="text-3xl font-extrabold tracking-tight text-blue-600">
                        ShopMart<span className="text-slate-800">.</span>
                    </Link>

                    <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                        <i className="fa-solid fa-lock text-green-600"></i>
                        Secure Checkout
                    </div>
                </div>

                {/* Checkout Steps */}
                <div className="mb-8 flex items-center justify-center gap-3 sm:gap-6">
                    <div className="flex items-center gap-2 text-blue-600">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">1</span>
                        <span className="text-sm font-semibold">Shipping</span>
                    </div>

                    <div className="h-px w-8 bg-blue-200 sm:w-16"></div>

                    <div className="flex items-center gap-2 text-slate-400">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-sm font-bold">2</span>
                        <span className="text-sm font-semibold">Payment</span>
                    </div>

                    <div className="h-px w-8 bg-slate-200 sm:w-16"></div>

                    <div className="flex items-center gap-2 text-slate-400">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-sm font-bold">3</span>
                        <span className="text-sm font-semibold">Complete</span>
                    </div>
                </div>

                <div className="mb-6">
                    <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                        Checkout
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Enter your delivery details and confirm your order.
                    </p>
                </div>

                <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

                    {/* Shipping Form */}
                    <div className="space-y-6 lg:col-span-2">

                        <div className="rounded-2xl border border-blue-50 bg-white p-5 shadow-sm sm:p-7">
                            <div className="mb-6 flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <i className="fa-solid fa-location-dot text-lg"></i>
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">Shipping Address</h2>
                                    <p className="text-xs text-slate-500">Where should we deliver your order?</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Full Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        defaultValue={user?.name || ""}
                                        placeholder="Enter your full name"
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Mobile Number</label>
                                    <input
                                        type="tel"
                                        name="mobile"
                                        defaultValue={user?.mobile || ""}
                                        placeholder="Enter mobile number"
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        defaultValue={user?.email || ""}
                                        placeholder="Enter email address"
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Full Address</label>
                                    <textarea
                                        name="address"
                                        placeholder="House number, street, area"
                                        rows="3"
                                        required
                                        className={inputClass}
                                    ></textarea>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">City</label>
                                    <input
                                        type="text"
                                        name="city"
                                        placeholder="Enter your city"
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">State</label>
                                    <input
                                        type="text"
                                        name="state"
                                        placeholder="Enter your state"
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">PIN Code</label>
                                    <input
                                        type="text"
                                        name="pincode"
                                        placeholder="Enter 6-digit PIN code"
                                        pattern="[0-9]{6}"
                                        maxLength="6"
                                        required
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div className="rounded-2xl border border-blue-50 bg-white p-5 shadow-sm sm:p-7">
                            <div className="mb-6 flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <i className="fa-solid fa-wallet text-lg"></i>
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">Payment Method</h2>
                                    <p className="text-xs text-slate-500">Choose how you want to pay.</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${paymentMode === "cod" ? "border-blue-500 bg-blue-50/70" : "border-slate-200 hover:border-blue-200"}`}>
                                    <input
                                        type="radio"
                                        name="paymentMode"
                                        value="cod"
                                        checked={paymentMode === "cod"}
                                        onChange={e => setPaymentMode(e.target.value)}
                                        className="mt-1 accent-blue-600"
                                    />
                                    <span>
                                        <span className="flex items-center gap-2 font-bold text-slate-800">
                                            <i className="fa-solid fa-money-bill-wave text-green-600"></i>
                                            Cash on Delivery
                                        </span>
                                        <span className="mt-1 block text-xs text-slate-500">Pay when your order arrives.</span>
                                    </span>
                                </label>

                                <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${paymentMode === "online" ? "border-blue-500 bg-blue-50/70" : "border-slate-200 hover:border-blue-200"}`}>
                                    <input
                                        type="radio"
                                        name="paymentMode"
                                        value="online"
                                        checked={paymentMode === "online"}
                                        onChange={e => setPaymentMode(e.target.value)}
                                        className="mt-1 accent-blue-600"
                                    />
                                    <span>
                                        <span className="flex items-center gap-2 font-bold text-slate-800">
                                            <i className="fa-solid fa-credit-card text-blue-600"></i>
                                            Online Payment
                                        </span>
                                        <span className="mt-1 block text-xs text-slate-500">UPI, card or net banking.</span>
                                    </span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="rounded-2xl border border-blue-50 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6">
                        <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
                        <p className="mt-1 text-xs text-slate-500">
                            {totalItems} {totalItems === 1 ? "item" : "items"} in your order
                        </p>

                        <div className="mt-5 max-h-64 space-y-4 overflow-y-auto">
                            {cartItems.map((item, index) => (
                                <div key={item.id ?? item._id ?? index} className="flex items-center gap-3">
                                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-50">
                                        <img
                                            src={item.thumbnail || item.images?.[0] || "https://placehold.co/100x100?text=Product"}
                                            alt={item.title}
                                            className="h-full w-full object-contain p-1"
                                        />
                                        <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-bl-lg bg-blue-600 px-1 text-[10px] font-bold text-white">
                                            {item.quantity}
                                        </span>
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="line-clamp-2 text-sm font-semibold text-slate-800">
                                            {item.title}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Qty: {item.quantity}
                                        </p>
                                    </div>

                                    <p className="shrink-0 text-sm font-bold text-slate-800">
                                        {formatPrice(getPriceInINR(item) * Number(item.quantity || 1), "INR")}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="my-5 border-t border-dashed border-slate-200"></div>

                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between text-slate-500">
                                <span>Subtotal</span>
                                <span className="font-semibold text-slate-800">{formatPrice(subtotal, "INR")}</span>
                            </div>

                            <div className="flex justify-between text-slate-500">
                                <span>Shipping</span>
                                <span className="font-semibold text-green-600">FREE</span>
                            </div>
                        </div>

                        <div className="my-5 border-t border-slate-200"></div>

                        <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900">Total Amount</span>
                            <span className="text-xl font-extrabold text-blue-600">
                                {formatPrice(totalAmount, "INR")}
                            </span>
                        </div>

                        <button
                            type="submit"
                            disabled={placingOrder || cartItems.length === 0}
                            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {placingOrder ? (
                                <>
                                    <i className="fa-solid fa-spinner animate-spin"></i>
                                    Placing Order...
                                </>
                            ) : (
                                <>
                                    PLACE ORDER
                                    <i className="fa-solid fa-arrow-right"></i>
                                </>
                            )}
                        </button>

                        <Link
                            to="/cart"
                            className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
                        >
                            <i className="fa-solid fa-arrow-left"></i>
                            Back to Cart
                        </Link>

                        <div className="mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
                            <i className="fa-solid fa-shield-halved text-green-600"></i>
                            Secure checkout with ShopMart
                        </div>
                    </div>
                </form>

                <p className="mt-8 pb-4 text-center text-xs text-slate-400">
                    © {new Date().getFullYear()} ShopMart. All rights reserved.
                </p>
            </div>
        </div>
    );
}

export default Shipping;
