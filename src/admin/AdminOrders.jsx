import { useState, useEffect } from "react";

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/admin/orders",
                    { credentials: "include" }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to fetch orders");
                }

                setOrders(Array.isArray(data.orders) ? data.orders : []);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const formatPrice = (price) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(Number(price) || 0);
    };

    const getStatusStyle = (status) => {
        const value = status?.toLowerCase();

        if (value === "delivered") {
            return "bg-green-50 text-green-700 border-green-100";
        }

        if (value === "cancelled") {
            return "bg-red-50 text-red-600 border-red-100";
        }

        if (value === "shipped") {
            return "bg-indigo-50 text-indigo-700 border-indigo-100";
        }

        if (value === "processing") {
            return "bg-amber-50 text-amber-700 border-amber-100";
        }

        return "bg-blue-50 text-blue-700 border-blue-100";
    };

    const filteredOrders = orders.filter(order => {
        const term = searchTerm.trim().toLowerCase();
        const orderId = order._id?.toLowerCase() || "";
        const customerName = (
            order.shippingAddress?.name || order.user?.name || ""
        ).toLowerCase();
        const customerEmail = (
            order.shippingAddress?.email || order.user?.email || ""
        ).toLowerCase();

        return (
            orderId.includes(term) ||
            customerName.includes(term) ||
            customerEmail.includes(term)
        );
    });

    const totalRevenue = orders.reduce(
        (total, order) => total + (Number(order.totalAmount) || 0),
        0
    );

    const deliveredOrders = orders.filter(
        order => order.orderStatus?.toLowerCase() === "delivered"
    ).length;

    const placedOrders = orders.filter(
        order => order.orderStatus?.toLowerCase() === "placed"
    ).length;

    const summaryCards = [
        {
            title: "Total Orders",
            value: orders.length.toLocaleString("en-IN"),
            icon: "fa-shopping-bag",
            bg: "bg-blue-50",
            color: "text-blue-600"
        },
        {
            title: "Total Revenue",
            value: formatPrice(totalRevenue),
            icon: "fa-indian-rupee-sign",
            bg: "bg-sky-50",
            color: "text-sky-600"
        },
        {
            title: "Delivered Orders",
            value: deliveredOrders.toLocaleString("en-IN"),
            icon: "fa-circle-check",
            bg: "bg-green-50",
            color: "text-green-600"
        },
        {
            title: "Orders Placed",
            value: placedOrders.toLocaleString("en-IN"),
            icon: "fa-clipboard-check",
            bg: "bg-amber-50",
            color: "text-amber-600"
        }
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
                    Orders
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                    View and manage customer orders.
                </p>
            </div>

            {!loading && !error && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {summaryCards.map((card, index) => (
                        <div
                            key={index}
                            className="bg-white border border-blue-100 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-sm text-slate-500">
                                        {card.title}
                                    </p>
                                    <h2 className="text-xl font-bold text-slate-800 mt-3 break-words">
                                        {card.value}
                                    </h2>
                                </div>

                                <div className={`w-11 h-11 shrink-0 rounded-xl ${card.bg} ${card.color} flex items-center justify-center text-lg`}>
                                    <i className={`fa-solid ${card.icon}`}></i>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="bg-white border border-blue-100 rounded-xl shadow-sm overflow-hidden">
                <div className="p-5 border-b border-blue-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="font-bold text-slate-800">
                            All Orders
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                            Customer order details and payment information
                        </p>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            placeholder="Search order ID or customer..."
                            className="w-full pl-10 pr-4 py-3 bg-[#f8faff] border border-blue-100 rounded-lg text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[850px]">
                        <thead className="bg-[#f1f6ff] text-slate-600 text-xs uppercase tracking-wide">
                            <tr>
                                <th className="px-5 py-4 font-semibold">Order ID</th>
                                <th className="px-5 py-4 font-semibold">Customer</th>
                                <th className="px-5 py-4 font-semibold">Amount</th>
                                <th className="px-5 py-4 font-semibold">Payment</th>
                                <th className="px-5 py-4 font-semibold">Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="py-14 text-center">
                                        <i className="fa-solid fa-spinner fa-spin text-2xl text-blue-600 mb-3"></i>
                                        <p className="text-sm text-slate-500">
                                            Loading orders...
                                        </p>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="5" className="py-14 px-5 text-center">
                                        <i className="fa-solid fa-circle-exclamation text-2xl text-red-500 mb-3"></i>
                                        <p className="text-sm text-red-500">{error}</p>
                                    </td>
                                </tr>
                            ) : filteredOrders.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-14 text-center">
                                        <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-400 flex items-center justify-center text-2xl mx-auto mb-4">
                                            <i className="fa-solid fa-box-open"></i>
                                        </div>
                                        <p className="text-slate-700 font-semibold">
                                            No orders found
                                        </p>
                                        <p className="text-slate-400 text-sm mt-1">
                                            Try searching with another order ID or customer.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                filteredOrders.map(order => (
                                    <tr
                                        key={order._id}
                                        className="border-t border-blue-50 hover:bg-blue-50/40 transition-colors"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="text-xs font-semibold text-blue-700 whitespace-nowrap">
                                                #{order._id}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="text-sm font-semibold text-slate-800">
                                                {order.shippingAddress?.name || order.user?.name || "N/A"}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-1">
                                                {order.shippingAddress?.email || order.user?.email || "—"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="text-sm font-bold text-slate-800">
                                                {formatPrice(order.totalAmount)}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 border border-blue-100 rounded-full px-3 py-1.5 text-xs font-semibold">
                                                <i className="fa-solid fa-credit-card"></i>
                                                {order.paymentMode?.toUpperCase() || "N/A"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`inline-flex items-center gap-2 border rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(order.orderStatus)}`}>
                                                <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                                                {order.orderStatus || "Pending"}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {!loading && !error && filteredOrders.length > 0 && (
                    <div className="px-5 py-4 border-t border-blue-50 text-xs text-slate-500">
                        Showing {filteredOrders.length} of {orders.length} orders
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminOrders;
