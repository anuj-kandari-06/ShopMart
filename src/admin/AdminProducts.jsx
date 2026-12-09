import { useEffect, useState } from "react";
import { formatPrice } from "../Utils/Currency";

function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editProductId, setEditProductId] = useState(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [formData, setFormData] = useState({
        title: "",
        brand: "",
        price: "",
        discountPercentage: "",
        category: "",
        stock: "",
        thumbnail: "",
        description: ""
    });
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const term = searchTerm.trim().toLowerCase();

    const matchingCategoryNames = categories
        .filter(category => category._id?.toLowerCase().includes(term))
        .map(category => category.name.toLowerCase());

    const filteredProducts = products.filter(product => {
        if (!term) return true;

        return [
            product.title,
            product.brand,
            product.category,
            product.productId,
            product._id,
            product.id
        ].some(value =>
            String(value ?? "").toLowerCase().includes(term)
        ) || matchingCategoryNames.includes(product.category?.toLowerCase());
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const resetForm = () => {
        setEditProductId(null);
        setFormError("");
        setFormData({
            title: "",
            brand: "",
            price: "",
            discountPercentage: "",
            category: "",
            stock: "",
            thumbnail: "",
            description: ""
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setFormError("");

        const isEditing = Boolean(editProductId);

        try {
            const response = await fetch(
                isEditing
                    ? `http://localhost:5000/api/admin/products/${editProductId}`
                    : "http://localhost:5000/api/admin/products",
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save product");
            }

            if (isEditing) {
                setProducts(prev => prev.map(product =>
                    product._id === editProductId ? data.product : product
                ));
            } else {
                setProducts(prev => [data.product, ...prev]);
            }

            setIsModalOpen(false);
            resetForm();
        } catch (error) {
            setFormError(error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (product) => {
        setEditProductId(product._id);
        setFormData({
            title: product.title || "",
            brand: product.brand || "",
            price: product.price ?? "",
            discountPercentage: product.discountPercentage ?? "",
            category: product.category || "",
            stock: product.stock ?? "",
            thumbnail: product.thumbnail || "",
            description: product.description || ""
        });
        setFormError("");
        setIsModalOpen(true);
    };

    const handleDelete = async (productId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(
                `http://localhost:5000/api/admin/products/${productId}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete this product");
            }

            setProducts(prev =>
                prev.filter(product => product._id !== productId)
            );
        } catch (error) {
            alert(error.message);
        }
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        resetForm();
    };

    const handleCopyId = async (id) => {
        try {
            await navigator.clipboard.writeText(String(id));
        } catch (error) {
            alert("Unable to copy ID");
        }
    };

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const [mongoResponse, categoryResponse] = await Promise.all([
                    fetch("http://localhost:5000/api/admin/products", {
                        credentials: "include"
                    }),
                    fetch("http://localhost:5000/api/admin/categories", {
                        credentials: "include"
                    })
                ]);

                const mongoData = await mongoResponse.json();
                const categoryData = await categoryResponse.json();

                if (!mongoResponse.ok) {
                    throw new Error(
                        mongoData.message || "Unable to fetch MongoDB products"
                    );
                }

                if (!categoryResponse.ok) {
                    throw new Error(
                        categoryData.message || "Unable to fetch categories"
                    );
                }

                setCategories(categoryData.categories || []);
                setProducts(mongoData.products || []);
            } catch (error) {
                console.error("Error fetching products:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const inputClass = "w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50 placeholder:text-slate-400";
    const labelClass = "block text-sm font-semibold text-slate-700 mb-2";

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-64">
                <div className="text-center">
                    <i className="fa-solid fa-spinner fa-spin text-3xl text-blue-600"></i>
                    <p className="text-slate-500 mt-3">Loading products...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
                        Products
                    </h1>
                    <p className="text-slate-500 mt-1 text-sm">
                        Manage your store products, prices and inventory.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className={`flex items-center transition-all duration-300 overflow-hidden ${searchOpen ? "flex-1 sm:w-72" : "w-11"}`}>
                        {searchOpen && (
                            <input
                                type="text"
                                autoFocus
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                placeholder="Search product, ID, category..."
                                className="w-full min-w-0 px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 text-sm bg-white"
                            />
                        )}

                        <button
                            type="button"
                            onClick={() => setSearchOpen(!searchOpen)}
                            className={`shrink-0 w-11 h-11 flex items-center justify-center rounded-xl border transition ${searchOpen ? "hidden" : "border-slate-200 bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"}`}
                            title="Search products"
                        >
                            <i className="fa-solid fa-magnifying-glass"></i>
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            resetForm();
                            setIsModalOpen(true);
                        }}
                        className="shrink-0 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 sm:px-5 py-3 rounded-xl text-sm font-semibold shadow-sm shadow-blue-200 transition"
                    >
                        <i className="fa-solid fa-plus"></i>
                        <span>Add Product</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border border-blue-100 rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 font-medium">Total Products</p>
                            <h2 className="text-2xl font-bold text-slate-800 mt-2">{products.length}</h2>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
                            <i className="fa-solid fa-boxes-stacked"></i>
                        </div>
                    </div>
                </div>

                <div className="bg-white border border-blue-100 rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 font-medium">Search Results</p>
                            <h2 className="text-2xl font-bold text-slate-800 mt-2">{filteredProducts.length}</h2>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl">
                            <i className="fa-solid fa-magnifying-glass-chart"></i>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white border border-blue-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
                    <div>
                        <h2 className="font-bold text-slate-800">All Products</h2>
                        <p className="text-xs text-slate-400 mt-1">
                            {filteredProducts.length} products displayed
                        </p>
                    </div>
                    <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-2 rounded-lg">
                        Product Inventory
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[750px]">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Product</th>
                                <th className="px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                                <th className="px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Price</th>
                                <th className="px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Stock</th>
                                <th className="px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {filteredProducts.length > 0 ? (
                                filteredProducts.map(product => {
                                    const productId = product.productId || product._id;

                                    return (
                                        <tr key={product._id} className="hover:bg-blue-50/40 transition">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3 min-w-64">
                                                    <div className="w-14 h-14 shrink-0 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-1">
                                                        <img
                                                            src={product.images?.[0] || product.thumbnail}
                                                            alt={product.title}
                                                            onError={e => {
                                                                e.currentTarget.onerror = null;
                                                                e.currentTarget.src = "https://placehold.co/100x100?text=No+Image";
                                                            }}
                                                            className="w-full h-full object-contain"
                                                        />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-slate-800 text-sm line-clamp-2">
                                                            {product.title}
                                                        </p>
                                                        <div className="flex items-center gap-2 mt-1.5">
                                                            <span className="text-xs text-slate-400">
                                                                ID: {productId}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleCopyId(productId)}
                                                                title="Copy Product ID"
                                                                className="text-slate-400 hover:text-blue-600 transition"
                                                            >
                                                                <i className="fa-regular fa-copy"></i>
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="inline-flex bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg text-xs font-semibold capitalize">
                                                    {product.category}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="font-bold text-slate-800 text-sm whitespace-nowrap">
                                                    {formatPrice(product.price, "INR")}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${Number(product.stock ?? product.stockQuantity) > 0 ? "text-emerald-600" : "text-red-500"}`}>
                                                    <span className={`w-2 h-2 rounded-full ${Number(product.stock ?? product.stockQuantity) > 0 ? "bg-emerald-500" : "bg-red-500"}`}></span>
                                                    {product.stock ?? product.stockQuantity ?? "—"}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEdit(product)}
                                                        className="flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded-lg text-xs font-semibold transition"
                                                    >
                                                        <i className="fa-regular fa-pen-to-square"></i>
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(product._id)}
                                                        className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 px-3 py-2 rounded-lg text-xs font-semibold transition"
                                                    >
                                                        <i className="fa-regular fa-trash-can"></i>
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-center py-16">
                                        <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-50 text-blue-400 flex items-center justify-center text-2xl mb-4">
                                            <i className="fa-solid fa-box-open"></i>
                                        </div>
                                        <p className="text-slate-700 font-semibold">No products found</p>
                                        <p className="text-slate-400 text-sm mt-1">
                                            Try another Product ID, Category ID, name or brand.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-5">
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl">
                        <div className="sticky top-0 z-10 bg-white flex justify-between items-center px-5 sm:px-7 py-5 border-b border-slate-100">
                            <div>
                                <h2 className="text-xl sm:text-2xl font-bold text-slate-800">
                                    {editProductId ? "Edit Product" : "Add New Product"}
                                </h2>
                                <p className="text-sm text-slate-400 mt-1">
                                    Enter your product information below.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleCancel}
                                className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-500 text-slate-500 transition text-xl"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className={labelClass}>Product Name</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Enter product name"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Brand</label>
                                <input
                                    type="text"
                                    name="brand"
                                    value={formData.brand}
                                    onChange={handleChange}
                                    placeholder="Enter brand"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Price (₹)</label>
                                <input
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    placeholder="Enter price in INR"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Discount Percentage</label>
                                <input
                                    type="number"
                                    name="discountPercentage"
                                    value={formData.discountPercentage}
                                    onChange={handleChange}
                                    placeholder="Enter discount"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Category</label>
                                <input
                                    type="text"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    placeholder="Enter category"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Stock</label>
                                <input
                                    type="number"
                                    name="stock"
                                    value={formData.stock}
                                    onChange={handleChange}
                                    placeholder="Enter stock"
                                    className={inputClass}
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className={labelClass}>Product Image URL</label>
                                <input
                                    type="url"
                                    name="thumbnail"
                                    value={formData.thumbnail}
                                    onChange={handleChange}
                                    placeholder="Enter image URL"
                                    className={inputClass}
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className={labelClass}>Description</label>
                                <textarea
                                    rows="4"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Enter product description"
                                    className={`${inputClass} resize-none`}
                                />
                            </div>

                            {formError && (
                                <div className="md:col-span-2 bg-red-50 border border-red-100 text-red-600 rounded-xl px-4 py-3 text-sm">
                                    <i className="fa-solid fa-circle-exclamation mr-2"></i>
                                    {formError}
                                </div>
                            )}

                            <div className="md:col-span-2 flex flex-col-reverse sm:flex-row justify-end gap-3 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="px-5 py-3 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-sm font-semibold transition"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl text-sm font-semibold shadow-sm shadow-blue-200 transition"
                                >
                                    {saving ? (
                                        <>
                                            <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fa-solid fa-check mr-2"></i>
                                            Save Product
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminProducts;
