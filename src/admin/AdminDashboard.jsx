import { useEffect, useState } from "react";

function AdminDashboard() {
    const [message, setMessage] = useState("");
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        totalProducts: 0,
        totalCustomers: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/admin/dashboard",
                    { credentials: "include" }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to fetch dashboard");
                }

                setMessage(data.message || "");
                setStats(data.stats || {});
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const dashboardCards = [
        {
            title: "Total Revenue",
            value: `₹${Number(stats.totalRevenue || 0).toLocaleString("en-IN")}`,
            icon: "fa-indian-rupee-sign",
            iconBg: "bg-blue-50",
            iconColor: "text-blue-600",
            description: "Total earnings from orders"
        },
        {
            title: "Total Orders",
            value: Number(stats.totalOrders || 0).toLocaleString("en-IN"),
            icon: "fa-shopping-bag",
            iconBg: "bg-sky-50",
            iconColor: "text-sky-600",
            description: "Orders received by your store"
        },
        {
            title: "Total Products",
            value: Number(stats.totalProducts || 0).toLocaleString("en-IN"),
            icon: "fa-box-open",
            iconBg: "bg-indigo-50",
            iconColor: "text-indigo-600",
            description: "Products available in your store"
        },
        {
            title: "Total Customers",
            value: Number(stats.totalCustomers || 0).toLocaleString("en-IN"),
            icon: "fa-users",
            iconBg: "bg-cyan-50",
            iconColor: "text-cyan-600",
            description: "Registered store customers"
        }
    ];

    if (loading) {
        return (
            <div className="min-h-[300px] flex items-center justify-center">
                <div className="text-center">
                    <i className="fa-solid fa-spinner fa-spin text-3xl text-blue-600 mb-3"></i>
                    <p className="text-sm text-slate-500">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-white border border-red-100 rounded-xl p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-3">
                    <i className="fa-solid fa-circle-exclamation text-xl"></i>
                </div>
                <p className="font-semibold text-slate-800">Unable to load dashboard</p>
                <p className="text-sm text-red-500 mt-2">{error}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-white border border-blue-100 rounded-xl p-5 sm:p-7 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full mb-3">
                            <i className="fa-solid fa-chart-line"></i>
                            ShopMart Store Overview
                        </span>

                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
                            Dashboard
                        </h1>

                        <p className="text-sm text-slate-500 mt-2">
                            Welcome to your ShopMart admin dashboard.
                        </p>
                    </div>

                    <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl">
                        <i className="fa-solid fa-gauge-high"></i>
                    </div>
                </div>
            </div>

            <div>
                <div className="mb-4">
                    <h2 className="text-lg font-bold text-slate-800">
                        Store Statistics
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                        Overview of your store performance
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {dashboardCards.map((card, index) => (
                        <div
                            key={index}
                            className="bg-white border border-blue-100 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-200 transition-all"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-500">
                                    {card.title}
                                </p>

                                <div className={`w-11 h-11 rounded-xl ${card.iconBg} ${card.iconColor} flex items-center justify-center text-lg`}>
                                    <i className={`fa-solid ${card.icon}`}></i>
                                </div>
                            </div>

                            <h3 className="text-2xl font-bold text-slate-800 mt-5 break-words">
                                {card.value}
                            </h3>

                            <p className="text-xs text-slate-400 mt-2">
                                {card.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-white border border-blue-100 rounded-xl p-5 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                        <i className="fa-solid fa-circle-check"></i>
                    </div>
                    <div>
                        <h3 className="font-semibold text-slate-800 text-sm">
                            Dashboard Connected
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                            Your ShopMart store statistics have been loaded successfully.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminDashboard;
