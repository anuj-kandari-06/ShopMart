import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import ProductCard from "../components/ProductCard";

function Home() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHomeData = async () => {
            try {
                const response = await fetch("http://localhost:5000/api/products");
                if (!response.ok) throw new Error("Unable to fetch products");

                const data = await response.json();
                const allProducts = (data.products || []).map((product) => ({
                    ...product,
                    id: product._id,
                    rating: product.rating || 0,
                    currency: "INR"
                }));

                setProducts(allProducts);

                const categoryMap = new Map();

                allProducts.forEach((product) => {
                    if (!product.category) return;

                    if (!categoryMap.has(product.category)) {
                        categoryMap.set(product.category, {
                            name: product.category,
                            image: product.thumbnail || "",
                            count: 0
                        });
                    }

                    const category = categoryMap.get(product.category);
                    category.count++;

                    if (!category.image && product.thumbnail) {
                        category.image = product.thumbnail;
                    }
                });

                setCategories(
                    [...categoryMap.values()]
                        .sort((a, b) => b.count - a.count)
                        .slice(0, 8)
                );
            } catch (error) {
                console.error("Home products error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchHomeData();
    }, []);

    const featuredProducts = products.slice(0, 8);

    return (
        <main className="min-w-0 bg-[#f1f6ff]">
            <Helmet>
                <title>ShopMart | Online Shopping Store</title>
                <meta
                    name="description"
                    content="Discover quality products across multiple categories at ShopMart. Explore electronics, fashion and more."
                />
            </Helmet>

            {/* Hero Section */}
            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#101d50] via-[#1746a2] to-[#1765ed] text-white shadow-xl">
                    <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full bg-blue-400/20 blur-2xl"></div>
                    <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-300/10 blur-2xl"></div>

                    <div className="relative grid items-center gap-10 px-6 py-12 sm:px-10 sm:py-14 lg:grid-cols-2 lg:gap-6 lg:px-16 lg:py-16">
                        <div className="relative z-10 max-w-xl">
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-blue-100 backdrop-blur sm:text-sm">
                                <i className="fa-solid fa-sparkles text-yellow-300"></i>
                                WELCOME TO SHOPMART
                            </span>

                            <h1 className="mt-6 text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
                                Everything You Need,
                                <span className="mt-2 block text-blue-200">
                                    All in One Place.
                                </span>
                            </h1>

                            <p className="mt-5 max-w-lg text-sm leading-7 text-blue-100 sm:text-base sm:leading-8">
                                Discover amazing products, explore your favourite brands and find everything you love at ShopMart.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                                <Link
                                    to="/products"
                                    className="inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-blue-700 shadow-lg transition hover:-translate-y-1 hover:bg-blue-50 hover:shadow-xl sm:px-6"
                                >
                                    Shop Now
                                    <i className="fa-solid fa-arrow-right"></i>
                                </Link>

                                <Link
                                    to="/products"
                                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 sm:px-5"
                                >
                                    Explore Collection
                                </Link>
                            </div>

                            <div className="mt-9 grid grid-cols-3 gap-3 border-t border-white/20 pt-6 sm:gap-5">
                                <div>
                                    <i className="fa-solid fa-cart-shopping text-xl sm:text-2xl"></i>
                                    <p className="mt-2 text-xs font-bold sm:text-sm">Easy Shopping</p>
                                    <p className="mt-1 text-[10px] text-blue-200 sm:text-xs">Simple Experience</p>
                                </div>
                                <div>
                                    <i className="fa-regular fa-gem text-xl sm:text-2xl"></i>
                                    <p className="mt-2 text-xs font-bold sm:text-sm">Wide Collection</p>
                                    <p className="mt-1 text-[10px] text-blue-200 sm:text-xs">More Choices</p>
                                </div>
                                <div>
                                    <i className="fa-solid fa-shield-halved text-xl sm:text-2xl"></i>
                                    <p className="mt-2 text-xs font-bold sm:text-sm">Secure Shopping</p>
                                    <p className="mt-1 text-[10px] text-blue-200 sm:text-xs">Shop with Ease</p>
                                </div>
                            </div>
                        </div>

                        <div className="relative mx-auto w-full max-w-lg">
                            <div className="grid grid-cols-2 gap-3 sm:gap-5">
                                <div className="mt-8 overflow-hidden rounded-2xl bg-white p-2 shadow-2xl transition duration-500 hover:-translate-y-2">
                                    <img
                                        src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85"
                                        alt="Stylish sneakers"
                                        className="h-32 w-full rounded-xl object-cover sm:h-48"
                                    />
                                    <p className="px-2 py-2 text-xs font-bold text-gray-800 sm:py-3 sm:text-sm">Fashion & Shoes</p>
                                </div>

                                <div className="overflow-hidden rounded-2xl bg-white p-2 shadow-2xl transition duration-500 hover:-translate-y-2">
                                    <img
                                        src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85"
                                        alt="Elegant wrist watch"
                                        className="h-32 w-full rounded-xl object-cover sm:h-48"
                                    />
                                    <p className="px-2 py-2 text-xs font-bold text-gray-800 sm:py-3 sm:text-sm">Watches</p>
                                </div>

                                <div className="overflow-hidden rounded-2xl bg-white p-2 shadow-2xl transition duration-500 hover:-translate-y-2">
                                    <img
                                        src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85"
                                        alt="Wireless headphones"
                                        className="h-32 w-full rounded-xl object-cover sm:h-48"
                                    />
                                    <p className="px-2 py-2 text-xs font-bold text-gray-800 sm:py-3 sm:text-sm">Electronics</p>
                                </div>

                                <div className="mt-[-2rem] overflow-hidden rounded-2xl bg-white p-2 shadow-2xl transition duration-500 hover:-translate-y-2">
                                    <img
                                        src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=85"
                                        alt="Fashion handbag"
                                        className="h-32 w-full rounded-xl object-cover sm:h-48"
                                    />
                                    <p className="px-2 py-2 text-xs font-bold text-gray-800 sm:py-3 sm:text-sm">Accessories</p>
                                </div>
                            </div>

                            <div className="absolute -left-2 top-1/2 rounded-xl border border-white/30 bg-white/95 px-3 py-2 text-gray-900 shadow-xl sm:-left-8 sm:px-4 sm:py-3">
                                <div className="flex items-center gap-2 sm:gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600 sm:h-10 sm:w-10">
                                        <i className="fa-solid fa-bag-shopping"></i>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-gray-500 sm:text-xs">Your shopping</p>
                                        <p className="text-xs font-bold sm:text-sm">Starts Here!</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Category Section */}
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
                <div className="mb-6 flex items-end justify-between gap-3 sm:mb-7">
                    <div className="min-w-0">
                        <h2 className="text-xl font-bold text-gray-900 sm:text-3xl">
                            Shop by Category
                        </h2>
                        <p className="mt-1 text-xs text-gray-500 sm:mt-2 sm:text-base">
                            Explore products from different categories.
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className="shrink-0 text-xs font-semibold text-blue-600 hover:text-blue-800 sm:text-base"
                    >
                        View All <i className="fa-solid fa-arrow-right ml-1"></i>
                    </Link>
                </div>

                {loading ? (
                    <div className="flex h-48 items-center justify-center">
                        <i className="fa-solid fa-spinner fa-spin text-3xl text-blue-600"></i>
                    </div>
                ) : categories.length === 0 ? (
                    <p className="py-12 text-center text-gray-500">
                        No categories available.
                    </p>
                ) : (
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                        {categories.map((category) => (
                            <Link
                                key={category.name}
                                to={`/products?category=${encodeURIComponent(category.name)}`}
                                className="group flex min-w-0 items-center gap-2 overflow-hidden rounded-xl border border-gray-200 bg-white p-2 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg sm:gap-4 sm:p-4"
                            >
                                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-50 sm:h-24 sm:w-24">
                                    <img
                                        src={category.image || `https://placehold.co/300x300/f1f5f9/2563eb?text=${encodeURIComponent(category.name)}`}
                                        alt={category.name}
                                        loading="lazy"
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = `https://placehold.co/300x300/f1f5f9/2563eb?text=${encodeURIComponent(category.name)}`;
                                        }}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                                    />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h3 className="break-words text-xs font-bold capitalize text-gray-800 transition group-hover:text-blue-600 sm:text-base">
                                        {category.name.replace(/[-_]/g, " ")}
                                    </h3>
                                    <p className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 sm:mt-3 sm:gap-2 sm:text-sm">
                                        Explore
                                        <i className="fa-solid fa-arrow-right transition group-hover:translate-x-1"></i>
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            {/* Featured Products */}
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
                <div className="mb-6 flex items-end justify-between gap-3 sm:mb-7">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 sm:text-3xl">
                            Featured Products
                        </h2>
                        <p className="mt-1 text-xs text-gray-500 sm:mt-2 sm:text-base">
                            Discover products worth exploring.
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className="shrink-0 text-xs font-semibold text-blue-600 hover:text-blue-800 sm:text-base"
                    >
                        View All <i className="fa-solid fa-arrow-right ml-1"></i>
                    </Link>
                </div>

                {loading ? (
                    <div className="flex h-48 items-center justify-center">
                        <i className="fa-solid fa-spinner fa-spin text-3xl text-blue-600"></i>
                    </div>
                ) : featuredProducts.length === 0 ? (
                    <p className="py-12 text-center text-gray-500">
                        No products available.
                    </p>
                ) : (
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
                        {featuredProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </section>

            {/* Promotional Banner */}
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
                <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-blue-50 p-5 sm:flex-row sm:items-center sm:p-10">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 sm:text-3xl">
                            Find Your Next Favourite
                        </h2>
                        <p className="mt-2 max-w-xl text-xs leading-6 text-gray-600 sm:mt-3 sm:text-base">
                            Browse our collection and discover something special for yourself.
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className="shrink-0 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 sm:px-6"
                    >
                        Explore Products <i className="fa-solid fa-arrow-right ml-2"></i>
                    </Link>
                </div>
            </section>

            {/* Benefits Section */}
            <section className="border-t border-gray-100 bg-gray-50">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3 sm:gap-7 sm:px-6 sm:py-10">
                    <div className="flex items-center gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg text-blue-600 sm:h-12 sm:w-12 sm:text-xl">
                            <i className="fa-solid fa-truck-fast"></i>
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-gray-900 sm:text-base">Easy Shopping</h3>
                            <p className="mt-1 text-xs text-gray-500 sm:text-sm">Browse products with ease</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg text-blue-600 sm:h-12 sm:w-12 sm:text-xl">
                            <i className="fa-solid fa-lock"></i>
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-gray-900 sm:text-base">Secure Experience</h3>
                            <p className="mt-1 text-xs text-gray-500 sm:text-sm">A smooth shopping experience</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg text-blue-600 sm:h-12 sm:w-12 sm:text-xl">
                            <i className="fa-solid fa-headset"></i>
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-gray-900 sm:text-base">Customer Support</h3>
                            <p className="mt-1 text-xs text-gray-500 sm:text-sm">We're here to help</p>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}

export default Home;
