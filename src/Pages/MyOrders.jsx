import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { formatPrice, USD_TO_INR } from "../Utils/Currency";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await fetch("http://localhost:5000/api/my-orders", {
                    credentials: "include"
                });

                const data = await response.json();

                if (response.status === 401) {
                    navigate("/login", {
                        state: { from: "/my-orders" },
                        replace: true
                    });
                    return;
                }

                if (!response.ok) {
                    throw new Error(data.message || "Unable to fetch orders");
                }

                setOrders(Array.isArray(data.orders) ? data.orders : []);
            } catch (error) {
                console.error("Orders error:", error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [navigate]);

    const getPriceInINR = (item) => {
        const price = Number(item.price) || 0;
        return item.currency === "USD" ? price * USD_TO_INR : price;
    };

    const getStatusStyle = (status) => {
        switch (String(status || "").toLowerCase()) {
            case "delivered":
                return "bg-green-50 text-green-700";
            case "cancelled":
                return "bg-red-50 text-red-600";
            case "shipped":
                return "bg-purple-50 text-purple-700";
            case "processing":
                return "bg-blue-50 text-blue-700";
            case "pending":
                return "bg-amber-50 text-amber-700";
            default:
                return "bg-slate-100 text-slate-600";
        }
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "N/A";

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f1f6ff]">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"></div>
                    <p className="text-sm font-medium text-slate-500">Loading your orders...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f1f6ff] px-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
                    <i className="fa-solid fa-circle-exclamation text-4xl text-red-500"></i>
                    <h2 className="mt-4 text-xl font-bold text-slate-800">Unable to Load Orders</h2>
                    <p className="mt-2 text-sm text-slate-500">{error}</p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        Try Again
                    </button>
                    <Link to="/" className="mt-4 block text-sm font-semibold text-blue-600">
                        Continue Shopping
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f1f6ff] px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">

                {/* Header */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link to="/" className="text-3xl font-extrabold tracking-tight text-blue-600">
                            ShopMart<span className="text-slate-800">.</span>
                        </Link>
                        <p className="mt-2 text-sm text-slate-500">
                            Manage and track all your orders.
                        </p>
                    </div>

                    <Link
                        to="/"
                        className="flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
                    >
                        <i className="fa-solid fa-arrow-left"></i>
                        Continue Shopping
                    </Link>
                </div>

                {/* Page Heading */}
                <div className="mb-6 flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">
                            <i className="fa-solid fa-box-open"></i>
                        </div>
                        <div>
                            <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                                My Orders
                            </h1>
                            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                                View your order history and details.
                            </p>
                        </div>
                    </div>

                    <span className="rounded-full bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600 sm:text-sm">
                        {orders.length} {orders.length === 1 ? "Order" : "Orders"}
                    </span>
                </div>

                {/* Empty Orders */}
                {orders.length === 0 ? (
                    <div className="rounded-2xl bg-white px-5 py-14 text-center shadow-sm">
                        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-blue-50 text-4xl text-blue-300">
                            <i className="fa-solid fa-box-open"></i>
                        </div>

                        <h2 className="mt-6 text-xl font-bold text-slate-800">
                            No Orders Yet
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            You haven't placed any orders yet. Start shopping to see your orders here.
                        </p>

                        <Link
                            to="/"
                            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white transition hover:bg-blue-700"
                        >
                            <i className="fa-solid fa-bag-shopping"></i>
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map(order => {
                            const address = order.shippingAddress || {};

                            return (
                                <div
                                    key={order._id}
                                    className="overflow-hidden rounded-2xl border border-blue-50 bg-white shadow-sm transition hover:shadow-md"
                                >
                                    {/* Order Header */}
                                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-5 sm:px-6">
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                                Order ID
                                            </p>
                                            <p className="mt-1 break-all text-sm font-bold text-slate-800">
                                                {order._id}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                                Order Date
                                            </p>
                                            <p className="mt-1 text-sm font-semibold text-slate-700">
                                                {formatDate(order.createdAt)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                                Order Status
                                            </p>
                                            <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold capitalize ${getStatusStyle(order.orderStatus)}`}>
                                                <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                                                {order.orderStatus || "Processing"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Products */}
                                    <div className="px-5 py-5 sm:px-6">
                                        <h3 className="mb-4 text-sm font-bold text-slate-800">
                                            Ordered Products ({order.items?.length || 0})
                                        </h3>

                                        <div className="space-y-4">
                                            {(order.items || []).map((item, index) => (
                                                <div
                                                    key={`${order._id}-${index}`}
                                                    className="flex items-center gap-3 sm:gap-4"
                                                >
                                                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-50 sm:h-24 sm:w-24">
                                                        <img
                                                            src={item.thumbnail || "https://placehold.co/100x100?text=Product"}
                                                            alt={item.title || "Product"}
                                                            className="h-full w-full object-contain p-2"
                                                        />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <h4 className="line-clamp-2 text-sm font-bold text-slate-800 sm:text-base">
                                                            {item.title}
                                                        </h4>

                                                        <p className="mt-1 text-xs text-slate-500">
                                                            Quantity: {item.quantity}
                                                        </p>

                                                        <p className="mt-1 text-sm font-semibold text-blue-600">
                                                            {formatPrice(getPriceInINR(item), "INR")} each
                                                        </p>
                                                    </div>

                                                    <div className="shrink-0 text-right">
                                                        <p className="text-[11px] text-slate-400">Total</p>
                                                        <p className="mt-1 text-sm font-bold text-slate-800">
                                                            {formatPrice(
                                                                getPriceInINR(item) * Number(item.quantity || 1),
                                                                "INR"
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Order Footer */}
                                    <div className="grid grid-cols-1 gap-5 border-t border-slate-100 bg-slate-50/50 px-5 py-5 sm:grid-cols-2 sm:px-6">

                                        {/* Delivery Address */}
                                        <div>
                                            <div className="mb-3 flex items-center gap-2">
                                                <i className="fa-solid fa-location-dot text-blue-600"></i>
                                                <h3 className="text-sm font-bold text-slate-800">
                                                    Delivery Address
                                                </h3>
                                            </div>

                                            <p className="text-sm font-semibold text-slate-700">
                                                {address.name || "N/A"}
                                            </p>

                                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                                {[address.address, address.city, address.state]
                                                    .filter(Boolean)
                                                    .join(", ")}
                                                {address.pincode && ` - ${address.pincode}`}
                                            </p>

                                            {address.mobile && (
                                                <p className="mt-2 text-xs text-slate-500">
                                                    <i className="fa-solid fa-phone mr-2"></i>
                                                    {address.mobile}
                                                </p>
                                            )}
                                        </div>

                                        {/* Payment and Total */}
                                        <div className="flex flex-col justify-between gap-4 sm:items-end">
                                            <div className="sm:text-right">
                                                <p className="text-xs text-slate-500">Payment Method</p>
                                                <p className="mt-1 text-sm font-bold uppercase text-slate-800">
                                                    {order.paymentMode || "N/A"}
                                                </p>
                                            </div>

                                            <div className="sm:text-right">
                                                <p className="text-xs font-medium text-slate-500">
                                                    Total Amount
                                                </p>
                                                <p className="mt-1 text-2xl font-extrabold text-blue-600">
                                                    {formatPrice(Number(order.totalAmount) || 0, "INR")}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                <p className="mt-8 pb-4 text-center text-xs text-slate-400">
                    © {new Date().getFullYear()} ShopMart. All rights reserved.
                </p>
            </div>
        </div>
    );
}

export default MyOrders;
