import { useNavigate } from "react-router-dom";
import { useCart } from "../Context/CartContext";
import { formatPrice } from "../Utils/Currency";

function Wishlist() {
    const { wishlistItems, toggleWishlist, addToCart } = useCart();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#f1f6ff] px-3 py-8 sm:px-5 sm:py-10">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                            My Wishlist
                        </h1>
                        <p className="mt-2 text-sm text-slate-500">
                            Your favourite products, all in one place.
                        </p>
                    </div>

                    <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
                        {wishlistItems.length} {wishlistItems.length === 1 ? "Item" : "Items"}
                    </span>
                </div>

                {wishlistItems.length === 0 ? (
                    <div className="rounded-2xl border border-blue-100 bg-white px-4 py-16 text-center shadow-sm">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
                            <i className="fa-regular fa-heart text-4xl text-blue-500"></i>
                        </div>

                        <h2 className="mt-5 text-xl font-bold text-slate-800">
                            Your Wishlist is Empty
                        </h2>

                        <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                            Looks like you haven't added any products to your wishlist yet.
                            Explore our collection and save your favourites!
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/")}
                            className="mt-6 rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                        {wishlistItems.map((product) => (
                            <div
                                key={product.id || product._id}
                                className="group min-w-0 overflow-hidden rounded-2xl border border-blue-100 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                            >
                                <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-xl bg-slate-50 p-3 sm:h-52">
                                    <img
                                        src={product.thumbnail || product.images?.[0]}
                                        alt={product.title}
                                        className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => toggleWishlist(product)}
                                        aria-label="Remove from wishlist"
                                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-500 shadow-sm transition hover:bg-red-50"
                                    >
                                        <i className="fa-solid fa-heart"></i>
                                    </button>
                                </div>

                                <div className="pt-4">
                                    <h2 className="line-clamp-2 min-h-12 text-sm font-semibold leading-6 text-slate-800 sm:text-base">
                                        {product.title}
                                    </h2>

                                    <p className="mt-2 text-lg font-bold text-slate-900">
                                        {formatPrice(product.price, product.currency || "INR")}
                                    </p>

                                    <div className="mt-4 space-y-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                addToCart(product);
                                                navigate("/cart");
                                            }}
                                            className="w-full rounded-xl bg-blue-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                                        >
                                            <i className="fa-solid fa-cart-shopping mr-2"></i>
                                            Add to Cart
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => toggleWishlist(product)}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                        >
                                            <i className="fa-regular fa-trash-can mr-2"></i>
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Wishlist;
