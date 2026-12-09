import { useEffect, useState } from "react";

function AdminCustomers() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/admin/customers",
                    { credentials: "include" }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to fetch customers");
                }

                setCustomers(data.customers || []);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchCustomers();
    }, []);

    const filteredCustomers = customers.filter(customer => {
        const term = searchTerm.trim().toLowerCase();

        return (
            customer.name?.toLowerCase().includes(term) ||
            customer.email?.toLowerCase().includes(term) ||
            customer.mobile?.toLowerCase().includes(term) ||
            customer.address?.toLowerCase().includes(term)
        );
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
                        Customers
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">
                        View and manage your registered customers.
                    </p>
                </div>

                <div className="flex items-center gap-2 bg-white border border-blue-100 rounded-lg px-4 py-3 shadow-sm">
                    <i className="fa-solid fa-users text-blue-600"></i>
                    <span className="text-sm font-semibold text-slate-700">
                        {customers.length} Customers
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border border-blue-100 rounded-xl p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">Total Customers</p>
                            <h2 className="text-2xl font-bold text-slate-800 mt-2">
                                {customers.length}
                            </h2>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
                            <i className="fa-solid fa-user-group"></i>
                        </div>
                    </div>
                </div>

                <div className="bg-white border border-blue-100 rounded-xl p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">Search Results</p>
                            <h2 className="text-2xl font-bold text-slate-800 mt-2">
                                {filteredCustomers.length}
                            </h2>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center text-xl">
                            <i className="fa-solid fa-magnifying-glass"></i>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white border border-blue-100 rounded-xl shadow-sm overflow-hidden">
                <div className="p-5 border-b border-blue-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="font-bold text-slate-800">
                            All Customers
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                            Registered customer information
                        </p>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            placeholder="Search customers..."
                            className="w-full pl-10 pr-4 py-3 bg-[#f8faff] border border-blue-100 rounded-lg text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[750px]">
                        <thead className="bg-[#f1f6ff] text-slate-600 text-xs uppercase tracking-wide">
                            <tr>
                                <th className="px-5 py-4 font-semibold">Customer</th>
                                <th className="px-5 py-4 font-semibold">Email</th>
                                <th className="px-5 py-4 font-semibold">Mobile</th>
                                <th className="px-5 py-4 font-semibold">Address</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="py-14 text-center">
                                        <i className="fa-solid fa-spinner fa-spin text-2xl text-blue-600 mb-3"></i>
                                        <p className="text-sm text-slate-500">
                                            Loading customers...
                                        </p>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="4" className="py-14 px-5 text-center">
                                        <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-3">
                                            <i className="fa-solid fa-circle-exclamation text-xl"></i>
                                        </div>
                                        <p className="text-sm text-red-500">{error}</p>
                                    </td>
                                </tr>
                            ) : filteredCustomers.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="py-14 text-center">
                                        <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-400 flex items-center justify-center text-2xl mx-auto mb-4">
                                            <i className="fa-solid fa-users"></i>
                                        </div>
                                        <p className="text-slate-700 font-semibold">
                                            No customers found
                                        </p>
                                        <p className="text-slate-400 text-sm mt-1">
                                            Try searching with another name, email or mobile.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                filteredCustomers.map(customer => (
                                    <tr
                                        key={customer._id}
                                        className="border-t border-blue-50 hover:bg-blue-50/40 transition-colors"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 shrink-0 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold uppercase">
                                                    {customer.name?.trim()?.charAt(0) || "U"}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-sm text-slate-800">
                                                        {customer.name || "Unknown"}
                                                    </p>
                                                    <p className="text-xs text-slate-400 mt-1">
                                                        Customer
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-600">
                                            {customer.email || "—"}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-600">
                                            {customer.mobile || "—"}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-600 max-w-xs">
                                            <div className="flex items-start gap-2">
                                                <i className="fa-solid fa-location-dot text-blue-500 mt-1"></i>
                                                <span className="line-clamp-2">
                                                    {customer.address || "—"}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {!loading && !error && filteredCustomers.length > 0 && (
                    <div className="px-5 py-4 border-t border-blue-50 text-xs text-slate-500">
                        Showing {filteredCustomers.length} of {customers.length} customers
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminCustomers;
