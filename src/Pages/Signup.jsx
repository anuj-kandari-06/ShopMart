import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Signup() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();

    const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100";

    const handleSignup = async (e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const name = formData.get("name")?.toString().trim();
        const email = formData.get("email")?.toString().trim();
        const mobile = formData.get("mobile")?.toString().trim();
        const password = formData.get("password")?.toString();
        const confirmPassword = formData.get("confirmPassword")?.toString();

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            setSuccess("");
            return;
        }

        if (!/^[6-9][0-9]{9}$/.test(mobile)) {
            setError("Please enter a valid 10-digit mobile number.");
            setSuccess("");
            return;
        }

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch("http://localhost:5000/api/register", {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    mobile,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Signup failed");
                return;
            }

            setSuccess("Account created successfully!");

            window.dispatchEvent(new Event("auth-change"));

            setTimeout(() => {
                navigate("/");
            }, 800);
        } catch (error) {
            console.error("Signup error:", error);
            setError("Backend se connection nahi ho paa raha.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#f1f6ff] px-4 py-10">
            <div className="w-full max-w-lg">
                <div className="mb-7 text-center">
                    <Link to="/" className="inline-block text-3xl font-extrabold tracking-tight text-blue-600">
                        ShopMart<span className="text-slate-800">.</span>
                    </Link>
                    <p className="mt-2 text-sm text-slate-500">
                        Your everyday shopping destination
                    </p>
                </div>

                <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-9">
                    <div className="mb-7 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-600">
                            <i className="fa-solid fa-user-plus"></i>
                        </div>

                        <h1 className="text-2xl font-bold text-slate-900">
                            Create Account
                        </h1>
                        <p className="mt-2 text-sm text-slate-500">
                            Join ShopMart and start shopping today.
                        </p>
                    </div>

                    <form onSubmit={handleSignup} className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Full Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your full name"
                                required
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Email Address
                            </label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email address"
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
                                placeholder="Enter 10-digit mobile number"
                                required
                                maxLength={10}
                                pattern="[6-9][0-9]{9}"
                                title="Enter a valid 10-digit mobile number"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Create your password"
                                    required
                                    minLength={6}
                                    className={`${inputClass} pr-12`}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Confirm Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    name="confirmPassword"
                                    placeholder="Confirm your password"
                                    required
                                    minLength={6}
                                    className={`${inputClass} pr-12`}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
                                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                                >
                                    <i className={`fa-solid ${showConfirmPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                                {success}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
                        </button>
                    </form>

                    <div className="my-6 flex items-center gap-3">
                        <div className="h-px flex-1 bg-slate-100"></div>
                        <span className="text-xs text-slate-400">ALREADY A MEMBER?</span>
                        <div className="h-px flex-1 bg-slate-100"></div>
                    </div>

                    <p className="text-center text-sm text-slate-600">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="font-bold text-blue-600 transition hover:text-blue-800"
                        >
                            Login
                        </Link>
                    </p>
                </div>

                <p className="mt-6 text-center text-xs text-slate-400">
                    © ShopMart. All rights reserved.
                </p>
            </div>
        </div>
    );
}

export default Signup;
