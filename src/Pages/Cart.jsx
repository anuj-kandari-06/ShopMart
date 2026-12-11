import { useNavigate } from "react-router-dom";
import { useCart } from "../Context/CartContext";
import { formatPrice, USD_TO_INR } from "../Utils/Currency";

function Cart() {
    const { cartItems, addToCart, removeFromCart, decreaseQuantity } = useCart();
    const navigate = useNavigate();

    const getPriceInINR = (product) => {
        return product.currency === "USD"
            ? product.price * USD_TO_INR
            : product.price;
    };

    const totalItems = cartItems.reduce(
        (total, item) => total + (item.quantity || 1),
        0
    );

    const totalPrice = cartItems.reduce(
        (total, item) => total + getPriceInINR(item) * (item.quantity || 1),
        0
    );

    const totalOriginalPrice = cartItems.reduce((total, item) => {
        const discount = item.discountPercentage || 0;
        const price = getPriceInINR(item);
        const originalPrice = discount > 0
            ? price / (1 - discount / 100)
            : price;

        return total + originalPrice * (item.quantity || 1);
    }, 0);

    const totalDiscount = totalOriginalPrice - totalPrice;

    return (
        <div className="min-h-screen bg-[#f1f6ff]">
            <div className="mx-auto max-w-7xl px-3 py-6 sm:px-5 sm:py-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
                    <div>
                        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                            Shopping Cart
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Review your items before checkout.
                        </p>
                    </div>
                    <span className="rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-blue-600 shadow-sm">
                        {totalItems} {totalItems === 1 ? "Item" : "Items"}
                    </span>
                </div>

                {cartItems.length === 0 ? (
                    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-blue-100 bg-white px-5 py-12 text-center shadow-sm">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
                            <i className="fa-solid fa-bag-shopping text-3xl text-blue-500"></i>
                        </div>
                        <h2 className="mt-6 text-xl font-bold text-slate-800 sm:text-2xl">
                            Your Cart is Empty
                        </h2>
                        <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                            Looks like you haven't added anything to your cart yet. Explore our products and find something you love.
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate("/")}
                            className="mt-6 flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-95"
                        >
                            <i className="fa-solid fa-arrow-left"></i>
                            Continue Shopping
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3 lg:gap-6">
                        <div className="min-w-0 space-y-4 lg:col-span-2">
                            <div className="flex items-center justify-between rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
                                <div>
                                    <h2 className="font-bold text-slate-800">
                                        Your Shopping Bag
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        {totalItems} products selected
                                    </p>
                                </div>
                                <i className="fa-solid fa-cart-shopping text-xl text-blue-500"></i>
                            </div>

                            <div className="space-y-3">
                                {cartItems.map((product) => {
                                    const discount = product.discountPercentage || 0;
                                    const currency = product.currency || "INR";
                                    const originalPrice = discount > 0
                                        ? product.price / (1 - discount / 100)
                                        : product.price;

                                    return (
                                        <div
                                            key={product._id || product.id}
                                            className="rounded-2xl border border-blue-100 bg-white p-3 shadow-sm transition hover:shadow-md sm:p-5"
                                        >
                                            <div className="flex min-w-0 gap-3 sm:gap-5">
                                                <div className="flex h-28 w-24 shrink-0 items-center justify-center rounded-xl bg-slate-50 p-2 sm:h-36 sm:w-32">
                                                    <img
                                                        src={product.thumbnail}
                                                        alt={product.title}
                                                        loading="lazy"
                                                        className="h-full w-full object-contain"
                                                    />
                                                </div>

                                                <div className="flex min-w-0 flex-1 flex-col">
                                                    <h2 className="line-clamp-2 break-words text-sm font-bold text-slate-800 sm:text-base">
                                                        {product.title}
                                                    </h2>

                                                    <p className="mt-1 break-words text-xs text-slate-500 sm:text-sm">
                                                        {product.brand || product.category || "ShopMart"}
                                                    </p>

                                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                                        <span className="text-sm font-extrabold text-blue-600 sm:text-base">
                                                            {formatPrice(product.price, currency)}
                                                        </span>

                                                        {discount > 0 && (
                                                            <>
                                                                <span className="text-xs text-slate-400 line-through">
                                                                    {formatPrice(originalPrice, currency)}
                                                                </span>
                                                                <span className="rounded-md bg-red-50 px-2 py-1 text-[10px] font-bold text-red-600 sm:text-xs">
                                                                    {discount.toFixed(0)}% OFF
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>

                                                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-xs font-medium text-slate-500">Qty:</span>
                                                            <div className="flex items-center overflow-hidden rounded-lg border border-slate-200">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => decreaseQuantity(product.id)}
                                                                    aria-label="Decrease quantity"
                                                                    className="flex h-8 w-8 items-center justify-center text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
                                                                >
                                                                    −
                                                                </button>
                                                                <span className="flex h-8 min-w-9 items-center justify-center border-x border-slate-200 text-sm font-bold text-slate-800">
                                                                    {product.quantity}
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => addToCart(product)}
                                                                    aria-label="Increase quantity"
                                                                    className="flex h-8 w-8 items-center justify-center text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
                                                                >
                                                                    +
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={() => removeFromCart(product.id)}
                                                            className="text-xs font-bold text-red-500 transition hover:text-red-700 sm:text-sm"
                                                        >
                                                            <i className="fa-regular fa-trash-can mr-1"></i>
                                                            Remove
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <button
                                type="button"
                                onClick={() => navigate("/")}
                                className="flex items-center gap-2 px-1 py-2 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
                            >
                                <i className="fa-solid fa-arrow-left"></i>
                                Continue Shopping
                            </button>

                            {/* <button type="button" onClick={() => navigate("/login", {
                                state: { from: "/cart" }
                            })
                            }
                                className="flex items-center gap-2 px-1 py-2 text-sm font-semibold text-slate-600 transition hover:text-blue-600">
                                <i className="fa-solid fa-user"></i>
                                Login to your account
                            </button> */}

                        </div>

                        <aside className="h-fit rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-6 lg:sticky lg:top-24">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-extrabold text-slate-800">
                                    Order Summary
                                </h2>
                                <i className="fa-solid fa-receipt text-xl text-blue-500"></i>
                            </div>

                            <p className="mt-1 text-xs text-slate-500">
                                Price details for your order
                            </p>

                            <div className="mt-6 space-y-4 text-sm">
                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-600">Total MRP</span>
                                    <span className="shrink-0 font-medium text-slate-800">
                                        {formatPrice(totalOriginalPrice, "INR")}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-600">Discount on MRP</span>
                                    <span className="shrink-0 font-semibold text-green-600">
                                        -{formatPrice(totalDiscount, "INR")}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-600">Delivery Fee</span>
                                    <span className="shrink-0 font-semibold text-green-600">
                                        FREE
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6 border-t border-dashed border-slate-200 pt-5">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="font-bold text-slate-800">Total Amount</span>
                                    <span className="shrink-0 text-xl font-extrabold text-blue-700">
                                        {formatPrice(totalPrice, "INR")}
                                    </span>
                                </div>
                                {totalDiscount > 0 && (
                                    <p className="mt-2 text-xs font-medium text-green-600">
                                        You save {formatPrice(totalDiscount, "INR")} on this order!
                                    </p>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => navigate("/shipping")}
                                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98]"
                            >
                                Proceed to Checkout
                                <i className="fa-solid fa-arrow-right"></i>
                            </button>

                            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
                                <i className="fa-solid fa-shield-halved text-green-600"></i>
                                Safe and secure shopping
                            </div>
                        </aside>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Cart;
