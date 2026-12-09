import { Link, useLocation } from "react-router-dom";
import { formatPrice } from "../Utils/Currency";

function OrderSuccess() {
    const location = useLocation();
    const order = location.state?.order;

    if (!order) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f1f6ff] px-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-2xl text-red-500">
                        <i className="fa-solid fa-receipt"></i>
                    </div>
                    <h2 className="text-xl font-bold text-slate-800">Order Details Not Found</h2>
                    <p className="mt-2 text-sm text-slate-500">
                        We couldn't find your order details.
                    </p>
                    <Link
                        to="/"
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                        <i className="fa-solid fa-arrow-left"></i>
                        Continue Shopping
                    </Link>
                </div>
            </div>
        );
    }

    const shippingAddress = order.shippingAddress || {};
    const orderItems = order.items || [];

    return (
        <div className="min-h-screen bg-[#f1f6ff] px-4 py-8 sm:px-6">
            <div className="mx-auto max-w-3xl">

                {/* Logo */}
                <div className="mb-8 text-center">
                    <Link to="/" className="text-3xl font-extrabold tracking-tight text-blue-600">
                        ShopMart<span className="text-slate-800">.</span>
                    </Link>
                </div>

                {/* Success Card */}
                <div className="overflow-hidden rounded-3xl bg-white shadow-sm">

                    {/* Success Header */}
                    <div className="bg-gradient-to-br from-blue-600 to-blue-500 px-6 py-10 text-center sm:py-12">
                        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-white/20 text-4xl text-white ring-8 ring-white/10">
                            <i className="fa-solid fa-check"></i>
                        </div>

                        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
                            Order Placed Successfully!
                        </h1>

                        <p className="mt-3 text-sm text-blue-100 sm:text-base">
                            Thank you for shopping with ShopMart.
                        </p>

                        <p className="mt-2 text-sm text-blue-100">
                            Your order has been received successfully.
                        </p>
                    </div>

                    <div className="p-5 sm:p-8">

                        {/* Order ID */}
                        <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Order ID
                            </p>
                            <p className="mt-2 break-all text-sm font-bold text-slate-800 sm:text-base">
                                {order._id || "N/A"}
                            </p>
                        </div>

                        {/* Order Information */}
                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="rounded-xl bg-slate-50 p-4">
                                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                                    <i className="fa-solid fa-indian-rupee-sign"></i>
                                </div>
                                <p className="text-xs text-slate-500">Total Amount</p>
                                <p className="mt-1 text-lg font-extrabold text-slate-800">
                                    {formatPrice(Number(order.totalAmount) || 0, "INR")}
                                </p>
                            </div>

                            <div className="rounded-xl bg-slate-50 p-4">
                                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
                                    <i className="fa-solid fa-wallet"></i>
                                </div>
                                <p className="text-xs text-slate-500">Payment Method</p>
                                <p className="mt-1 text-sm font-bold uppercase text-slate-800">
                                    {order.paymentMode || "N/A"}
                                </p>
                            </div>

                            <div className="rounded-xl bg-slate-50 p-4">
                                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 text-green-600">
                                    <i className="fa-solid fa-box"></i>
                                </div>
                                <p className="text-xs text-slate-500">Order Status</p>
                                <p className="mt-1 text-sm font-bold capitalize text-green-600">
                                    {order.orderStatus || "Processing"}
                                </p>
                            </div>
                        </div>

                        {/* Ordered Products */}
                        {orderItems.length > 0 && (
                            <div className="mt-8">
                                <h2 className="mb-4 text-lg font-bold text-slate-800">
                                    Ordered Products
                                </h2>

                                <div className="space-y-4">
                                    {orderItems.map((item, index) => (
                                        <div key={item.productId || index} className="flex items-center gap-4 rounded-xl border border-slate-100 p-3">
                                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-50">
                                                <img
                                                    src={item.thumbnail || "https://placehold.co/100x100?text=Product"}
                                                    alt={item.title || "Product"}
                                                    className="h-full w-full object-contain p-1"
                                                />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="line-clamp-2 text-sm font-semibold text-slate-800">
                                                    {item.title || "Product"}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    Quantity: {item.quantity || 1}
                                                </p>
                                            </div>

                                            <p className="shrink-0 text-sm font-bold text-slate-800">
                                                {formatPrice(
                                                    (Number(item.price) || 0) * (Number(item.quantity) || 1),
                                                    "INR"
                                                )}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Delivery Address */}
                        {shippingAddress.name && (
                            <div className="mt-8">
                                <h2 className="mb-4 text-lg font-bold text-slate-800">
                                    Delivery Address
                                </h2>

                                <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                                    <div className="flex items-start gap-3">
                                        <i className="fa-solid fa-location-dot mt-1 text-blue-600"></i>
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-800">
                                                {shippingAddress.name}
                                            </p>
                                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                                {shippingAddress.address}
                                                {shippingAddress.city && `, ${shippingAddress.city}`}
                                                {shippingAddress.state && `, ${shippingAddress.state}`}
                                                {shippingAddress.pincode && ` - ${shippingAddress.pincode}`}
                                            </p>
                                            {shippingAddress.mobile && (
                                                <p className="mt-2 text-sm text-slate-500">
                                                    <i className="fa-solid fa-phone mr-2"></i>
                                                    {shippingAddress.mobile}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Confirmation */}
                        <div className="mt-8 flex items-start gap-3 rounded-xl border border-green-100 bg-green-50 p-4">
                            <i className="fa-solid fa-circle-check mt-0.5 text-green-600"></i>
                            <p className="text-sm leading-6 text-green-700">
                                Thank you! Your order has been placed. You can check its latest status in My Orders.
                            </p>
                        </div>

                        {/* Buttons */}
                        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <Link
                                to="/"
                                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700"
                            >
                                <i className="fa-solid fa-bag-shopping"></i>
                                Continue Shopping
                            </Link>

                            <Link
                                to="/my-orders"
                                className="flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-5 py-3.5 text-sm font-bold text-blue-600 transition hover:bg-blue-50"
                            >
                                <i className="fa-solid fa-box-open"></i>
                                My Orders
                            </Link>
                        </div>
                    </div>
                </div>

                <p className="mt-6 text-center text-xs text-slate-400">
                    © {new Date().getFullYear()} ShopMart. All rights reserved.
                </p>
            </div>
        </div>
    );
}

export default OrderSuccess;
