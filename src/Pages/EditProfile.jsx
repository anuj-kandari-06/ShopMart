import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function EditProfile() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        mobile: "",
        address: "",
        profileImage: ""
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("error");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await fetch("http://localhost:5000/api/profile", {
                    credentials: "include"
                });
                const data = await response.json();

                if (response.status === 401) {
                    navigate("/login");
                    return;
                }

                if (!response.ok) {
                    setMessage(data.message || "Profile not loading");
                    return;
                }

                setFormData({
                    name: data.user.name || "",
                    email: data.user.email || "",
                    mobile: data.user.mobile || "",
                    address: data.user.address || "",
                    profileImage: data.user.profileImage || ""
                });
            } catch (error) {
                console.error("Profile fetch error:", error);
                setMessage("Server connection failed");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setMessage("");

        try {
            const response = await fetch("http://localhost:5000/api/profile", {
                method: "PUT",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                setMessageType("error");
                setMessage(data.message || "Profile not updated");
                return;
            }

            setFormData({
                name: data.user.name || "",
                email: data.user.email || "",
                mobile: data.user.mobile || "",
                address: data.user.address || "",
                profileImage: data.user.profileImage || ""
            });

            setMessageType("success");
            setMessage("Profile updated successfully!");
            window.dispatchEvent(new Event("auth-change"));
        } catch (error) {
            console.error("Profile update error:", error);
            setMessageType("error");
            setMessage("Server connection failed");
        } finally {
            setSaving(false);
        }
    };

    const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100";

    if (loading) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center bg-[#f1f6ff]">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"></div>
                    <p className="mt-4 text-sm font-medium text-slate-500">Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f1f6ff] px-4 py-8 sm:py-12">
            <div className="mx-auto max-w-3xl">
                <div className="mb-7">
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="mb-4 flex items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
                    >
                        <span>←</span> Back to Shop
                    </button>

                    <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                        Edit Profile
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Manage your personal information and account details.
                    </p>
                </div>

                <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
                    <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-7 sm:px-8">
                        <div className="flex flex-col items-center gap-4 sm:flex-row">
                            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-white/40 bg-white text-2xl font-bold text-blue-600 shadow-md">
                                {formData.profileImage ? (
                                    <img
                                        src={formData.profileImage}
                                        alt="Profile"
                                        className="h-full w-full object-cover"
                                        onError={(event) => {
                                            event.currentTarget.style.display = "none";
                                        }}
                                    />
                                ) : (
                                    formData.name?.charAt(0)?.toUpperCase() || "U"
                                )}
                            </div>

                            <div className="text-center sm:text-left">
                                <h2 className="text-xl font-bold text-white">
                                    {formData.name || "Your Profile"}
                                </h2>
                                <p className="mt-1 text-sm text-blue-100">
                                    {formData.email}
                                </p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="p-5 sm:p-8">
                        <div className="mb-7">
                            <h3 className="text-lg font-bold text-slate-800">
                                Personal Information
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Update your details below.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Mobile Number
                                </label>
                                <input
                                    type="tel"
                                    name="mobile"
                                    value={formData.mobile}
                                    onChange={handleChange}
                                    placeholder="Enter 10-digit mobile number"
                                    required
                                    maxLength={10}
                                    pattern="[6-9][0-9]{9}"
                                    title="Enter a valid 10-digit mobile number"
                                    className={inputClass}
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email address"
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Address
                                </label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Enter your complete address"
                                    className={`${inputClass} resize-none`}
                                />
                            </div>
                        </div>

                        {message && (
                            <div
                                role="status"
                                className={`mt-6 rounded-xl px-4 py-3 text-sm font-medium ${
                                    messageType === "success"
                                        ? "bg-green-50 text-green-700"
                                        : "bg-red-50 text-red-600"
                                }`}
                            >
                                {message}
                            </div>
                        )}

                        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => navigate("/")}
                                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-blue-100 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="font-bold text-slate-800">Your Orders</h3>
                        <p className="mt-1 text-sm text-slate-500">
                            View your previous orders and their status.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/my-orders")}
                        className="shrink-0 rounded-xl bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
                    >
                        View My Orders →
                    </button>
                </div>
            </div>
        </div>
    );
}

export default EditProfile;
