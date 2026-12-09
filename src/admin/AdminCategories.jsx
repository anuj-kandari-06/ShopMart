import { useEffect, useState } from "react";

function AdminCategories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editCategoryIndex, setEditCategoryIndex] = useState(null);
    const [formData, setFormData] = useState({ name: "" });
    const [formError, setFormError] = useState("");

    const filteredCategories = categories.filter(category => {
        const term = searchTerm.trim().toLowerCase();

        return (
            category.name?.toLowerCase().includes(term) ||
            category._id?.toLowerCase().includes(term)
        );
    });

    const fetchCategories = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/admin/categories",
                { credentials: "include" }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch categories");
            }

            setCategories(data.categories || []);
        } catch (error) {
            console.error("Error fetching categories:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError("");

        const name = formData.name.trim();

        if (!name) {
            setFormError("Please enter category name");
            return;
        }

        const alreadyExists = categories.some(category =>
            category._id !== editCategoryIndex &&
            category.name?.toLowerCase() === name.toLowerCase()
        );

        if (alreadyExists) {
            setFormError("This category already exists");
            return;
        }

        try {
            const isEditing = editCategoryIndex !== null;

            const response = await fetch(
                isEditing
                    ? `http://localhost:5000/api/admin/categories/${editCategoryIndex}`
                    : "http://localhost:5000/api/admin/categories",
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ name })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save category");
            }

            await fetchCategories();
            handleCancel();
        } catch (error) {
            setFormError(error.message);
        }
    };

    const handleEdit = (category) => {
        setEditCategoryIndex(category._id);
        setFormData({ name: category.name });
        setFormError("");
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this category?"
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(
                `http://localhost:5000/api/admin/categories/${id}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete category");
            }

            await fetchCategories();
        } catch (error) {
            alert(error.message);
        }
    };

    const handleCopyId = async (id) => {
        try {
            await navigator.clipboard.writeText(String(id));
        } catch (error) {
            alert("Unable to copy Category ID");
        }
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setEditCategoryIndex(null);
        setFormData({ name: "" });
        setFormError("");
    };

    if (loading) {
        return (
            <div className="min-h-[300px] flex items-center justify-center">
                <div className="text-center">
                    <i className="fa-solid fa-spinner fa-spin text-3xl text-blue-600 mb-3"></i>
                    <p className="text-slate-500 text-sm">Loading categories...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
                        Categories
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">
                        Manage and organize your product categories.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className={`flex items-center transition-all duration-300 ${searchOpen ? "flex-1 sm:flex-none sm:w-72" : "w-11"}`}>
                        {searchOpen && (
                            <input
                                type="text"
                                autoFocus
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                placeholder="Search ID or category..."
                                className="w-full min-w-0 px-4 py-3 text-sm bg-white border border-blue-100 rounded-l-lg outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                            />
                        )}

                        <button
                            type="button"
                            onClick={() => setSearchOpen(!searchOpen)}
                            className={`shrink-0 w-11 h-11 flex items-center justify-center rounded-lg border transition-all ${searchOpen ? "rounded-l-none rounded-r-lg bg-blue-600 text-white border-blue-600" : "bg-white border-blue-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600"}`}
                            title="Search categories"
                        >
                            <i className="fa-solid fa-magnifying-glass"></i>
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setFormError("");
                            setFormData({ name: "" });
                            setEditCategoryIndex(null);
                            setIsModalOpen(true);
                        }}
                        className="shrink-0 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 sm:px-5 py-3 rounded-lg text-sm font-semibold shadow-sm shadow-blue-200 transition-colors"
                    >
                        <i className="fa-solid fa-plus"></i>
                        <span className="hidden sm:inline">Add Category</span>
                        <span className="sm:hidden">Add</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border border-blue-100 rounded-xl p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">Total Categories</p>
                            <h2 className="text-2xl font-bold text-slate-800 mt-2">
                                {categories.length}
                            </h2>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
                            <i className="fa-solid fa-layer-group"></i>
                        </div>
                    </div>
                </div>

                <div className="bg-white border border-blue-100 rounded-xl p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">Search Results</p>
                            <h2 className="text-2xl font-bold text-slate-800 mt-2">
                                {filteredCategories.length}
                            </h2>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center text-xl">
                            <i className="fa-solid fa-filter"></i>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white border border-blue-100 rounded-xl shadow-sm overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-5 py-4 border-b border-blue-50">
                    <div>
                        <h2 className="font-bold text-slate-800">All Categories</h2>
                        <p className="text-xs text-slate-500 mt-1">
                            Your store product categories
                        </p>
                    </div>
                    <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-2 rounded-full w-fit">
                        {filteredCategories.length} Categories
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[550px]">
                        <thead className="bg-[#f1f6ff] text-slate-600 text-xs uppercase tracking-wide">
                            <tr>
                                <th className="px-5 py-4 font-semibold">S.No.</th>
                                <th className="px-5 py-4 font-semibold">Category Name</th>
                                <th className="px-5 py-4 font-semibold">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredCategories.length > 0 ? (
                                filteredCategories.map((category, index) => (
                                    <tr key={category._id} className="border-t border-blue-50 hover:bg-blue-50/40 transition-colors">
                                        <td className="px-5 py-4 text-sm text-slate-500">
                                            {index + 1}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 shrink-0 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                                                    <i className="fa-solid fa-folder"></i>
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="capitalize font-semibold text-slate-800 text-sm">
                                                        {category.name}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-xs text-slate-400 break-all">
                                                            ID: {category._id}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopyId(category._id)}
                                                            title="Copy Category ID"
                                                            className="shrink-0 text-slate-400 hover:text-blue-600 transition-colors"
                                                        >
                                                            <i className="fa-regular fa-copy"></i>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleEdit(category)}
                                                    className="flex items-center gap-2 bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors"
                                                >
                                                    <i className="fa-solid fa-pen"></i>
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(category._id)}
                                                    className="flex items-center gap-2 bg-red-50 hover:bg-red-500 text-red-600 hover:text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors"
                                                >
                                                    <i className="fa-solid fa-trash"></i>
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="text-center py-14">
                                        <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-400 flex items-center justify-center text-2xl mx-auto mb-4">
                                            <i className="fa-solid fa-folder-open"></i>
                                        </div>
                                        <p className="text-slate-700 font-semibold">
                                            No categories found
                                        </p>
                                        <p className="text-slate-400 text-sm mt-1">
                                            Try another Category ID or name.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md p-5 sm:p-6 shadow-2xl border border-blue-100">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg mb-3">
                                    <i className={`fa-solid ${editCategoryIndex !== null ? "fa-pen" : "fa-plus"}`}></i>
                                </div>
                                <h2 className="text-xl font-bold text-slate-800">
                                    {editCategoryIndex !== null
                                        ? "Edit Category"
                                        : "Add New Category"}
                                </h2>
                                <p className="text-slate-500 text-sm mt-1">
                                    {editCategoryIndex !== null
                                        ? "Update category name"
                                        : "Create a new product category"}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleCancel}
                                className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-500 text-slate-500 flex items-center justify-center transition-colors"
                            >
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block mb-2 text-sm font-semibold text-slate-700">
                                    Category Name
                                </label>

                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e =>
                                        setFormData({ name: e.target.value })
                                    }
                                    placeholder="Enter category name"
                                    className="w-full border border-blue-100 rounded-lg p-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                                />
                            </div>

                            {formError && (
                                <div className="flex items-start gap-2 bg-red-50 border border-red-100 text-red-600 rounded-lg p-3 text-sm">
                                    <i className="fa-solid fa-circle-exclamation mt-0.5"></i>
                                    <p>{formError}</p>
                                </div>
                            )}

                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="px-5 py-3 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-sm font-semibold transition-colors"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-sm shadow-blue-200 transition-colors"
                                >
                                    <i className={`fa-solid ${editCategoryIndex !== null ? "fa-check" : "fa-plus"} mr-2`}></i>
                                    {editCategoryIndex !== null
                                        ? "Update Category"
                                        : "Save Category"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminCategories;
