import { Link, useNavigate, useLocation } from "react-router-dom";
import { useRef, useState } from "react";
import { useAdmin } from "../Context/AdminContext";

function AdminLogin() {
    const navigate = useNavigate();
    const location = useLocation();
    const emailRef = useRef(null);
    const { loginAdmin } = useAdmin();
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const email = formData.get("email")?.trim();
        const password = formData.get("password");
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            setError("Please enter a complete email address.");
            emailRef.current?.focus();
            return;
        }

        setLoading(true);
        setError("");

        try {
            await loginAdmin(email, password);
            navigate(location.state?.from || "/admin", { replace: true });
        } catch (err) {
            setError(err.message || "Admin login failed");
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100";

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#f1f6ff] px-4 py-10">
            <div className="w-full max-w-md">
                <div className="mb-7 text-center">
                    <Link to="/" className="inline-block text-3xl font-extrabold tracking-tight text-blue-600">
                        ShopMart<span className="text-slate-800">.</span>
                    </Link>
                    <p className="mt-2 text-sm text-slate-500">Admin Dashboard Access</p>
                </div>

                <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-9">
                    <div className="mb-7 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-600">
                            <i className="fa-solid fa-user-shield"></i>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900">Admin Login</h1>
                        <p className="mt-2 text-sm text-slate-500">Login to your ShopMart admin panel</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">Admin Email Address</label>
                            <input ref={emailRef} type="text" name="email" placeholder="Enter your admin email" required className={inputClass} />
                        </div>

                        <div>
                            <div className="mb-2 flex items-center justify-between gap-2">
                                <label className="block text-sm font-semibold text-slate-700">Password</label>
                                <span className="text-xs font-semibold text-blue-600 sm:text-sm">Admin Only</span>
                            </div>
                            <div className="relative">
                                <input type={showPassword ? "text" : "password"} name="password" placeholder="Enter your password" required className={`${inputClass} pr-12`} />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600" aria-label={showPassword ? "Hide password" : "Show password"}>
                                    <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                                </button>
                            </div>
                        </div>

                        {error && <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</div>}

                        <button type="submit" disabled={loading} className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
                            {loading ? "LOGGING IN..." : "LOGIN TO ADMIN"}
                        </button>
                    </form>

                    <div className="my-6 flex items-center gap-3">
                        <div className="h-px flex-1 bg-slate-100"></div>
                        <span className="text-xs text-slate-400">AUTHORIZED ACCESS ONLY</span>
                        <div className="h-px flex-1 bg-slate-100"></div>
                    </div>

                    <p className="text-center text-sm text-slate-600">
                        Want to visit the store?{" "}
                        <Link to="/" className="font-bold text-blue-600 transition hover:text-blue-800">Go to ShopMart</Link>
                    </p>
                </div>

                <p className="mt-6 text-center text-xs text-slate-400">© ShopMart. All rights reserved.</p>
            </div>
        </div>
    );
}

export default AdminLogin;
