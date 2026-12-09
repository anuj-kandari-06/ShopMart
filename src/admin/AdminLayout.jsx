import { NavLink, Outlet } from "react-router-dom";

function AdminLayout() {
    const menuItems = [
        { name: "Dashboard", path: "/admin", icon: "fa-gauge-high" },
        { name: "Products", path: "/admin/products", icon: "fa-box-open" },
        { name: "Orders", path: "/admin/orders", icon: "fa-shopping-bag" },
        { name: "Customers", path: "/admin/customers", icon: "fa-users" },
        { name: "Categories", path: "/admin/categories", icon: "fa-layer-group" }
    ];

    const linkClass = ({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
            isActive
                ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
        }`;

    return (
        <div className="min-h-screen bg-[#f1f6ff] md:flex">
            <aside className="hidden md:flex md:flex-col w-64 shrink-0 bg-white border-r border-blue-100 min-h-screen sticky top-0 h-screen p-5">
                <div className="flex items-center gap-3 px-2 mb-10">
                    <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center text-xl">
                        <i className="fa-solid fa-store"></i>
                    </div>
                    <div>
                        <h1 className="text-xl font-extrabold text-slate-800">
                            ShopMart
                        </h1>
                        <p className="text-xs text-blue-600 font-semibold">
                            Admin Panel
                        </p>
                    </div>
                </div>

                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider px-4 mb-3">
                    Main Menu
                </p>

                <nav className="space-y-2">
                    {menuItems.map(item => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            end={item.path === "/admin"}
                            className={linkClass}
                        >
                            <i className={`fa-solid ${item.icon} w-5 text-center`}></i>
                            {item.name}
                        </NavLink>
                    ))}
                </nav>

                <div className="mt-auto bg-[#f1f6ff] rounded-xl p-4">
                    <div className="flex items-center gap-2 text-blue-700 mb-2">
                        <i className="fa-solid fa-shield-halved"></i>
                        <span className="text-sm font-bold">Admin Access</span>
                    </div>
                    <p className="text-xs text-slate-500 leading-5">
                        Manage your ShopMart store from one place.
                    </p>
                </div>
            </aside>

            <div className="flex-1 min-w-0">
                <header className="md:hidden bg-white border-b border-blue-100 px-4 py-4">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                            <i className="fa-solid fa-store"></i>
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold text-slate-800">
                                ShopMart
                            </h1>
                            <p className="text-xs text-blue-600 font-semibold">
                                Admin Panel
                            </p>
                        </div>
                    </div>

                    <nav className="flex gap-2 overflow-x-auto pb-1">
                        {menuItems.map(item => (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                end={item.path === "/admin"}
                                className={({ isActive }) =>
                                    `flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                                        isActive
                                            ? "bg-blue-600 text-white"
                                            : "bg-blue-50 text-slate-600 hover:bg-blue-100"
                                    }`
                                }
                            >
                                <i className={`fa-solid ${item.icon}`}></i>
                                {item.name}
                            </NavLink>
                        ))}
                    </nav>
                </header>

                <main className="min-w-0 min-h-screen p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;
