import "./ProductCard.css";
import { formatPrice } from "../Utils/Currency";
import { useNavigate } from "react-router-dom";
import { useCart } from "../Context/CartContext";

function ProductCard({ product }) {
    const navigate = useNavigate();
    const { addToCart } = useCart();

    const slug = product.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");

    const productId = product.productId || product._id || product.id;
    const stock = Number(product.stock ?? 0);
    const isOutOfStock = stock <= 0;

    const handleAddToCart = (e) => {
        e.stopPropagation();

        if (isOutOfStock) return;

        addToCart(product, 1);
    };

    const handleCopyId = async (e) => {
        e.stopPropagation();

        try {
            await navigator.clipboard.writeText(String(productId));
        } catch (error) {
            console.error("Unable to copy Product ID:", error);
        }
    };

    return (
        <div
            onClick={() => navigate(`/products/${slug}`)}
            onKeyDown={(e) => {
                if (e.key === "Enter" && e.target === e.currentTarget) {
                    navigate(`/products/${slug}`);
                }
            }}
            role="link"
            tabIndex={0}
            className="group flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg sm:p-4"
        >
            <div className="relative flex h-32 items-center justify-center overflow-hidden rounded-xl bg-slate-50 sm:h-48">
                <img
                    src={product.thumbnail}
                    alt={`${product.title} product image`}
                    title={product.title}
                    loading="lazy"
                    className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-105 sm:p-4"
                />
                <span className="absolute left-2 top-2 rounded-md bg-blue-600 px-2 py-1 text-[9px] font-semibold text-white sm:text-xs">
                    ShopMart
                </span>
                {isOutOfStock && (
                    <span className="absolute inset-0 flex items-center justify-center bg-white/60">
                        <span className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white sm:text-sm">
                            OUT OF STOCK
                        </span>
                    </span>
                )}
            </div>

            <div className="mt-3 min-w-0 flex-1 sm:mt-4">
                <h3 className="line-clamp-2 min-h-10 break-words text-sm font-semibold leading-5 text-slate-800 transition group-hover:text-blue-600 sm:text-base">
                    {product.title}
                </h3>
                <div className="mt-2 flex min-w-0 items-center gap-1.5 text-[10px] text-slate-500 sm:mt-3 sm:gap-2 sm:text-xs">
                    <span className="min-w-0 truncate">
                        <span className="font-semibold text-slate-600">Part #:</span> {productId}
                    </span>
                    <button
                        type="button"
                        onClick={handleCopyId}
                        title="Copy Product ID"
                        aria-label="Copy Product ID"
                        className="shrink-0 text-slate-400 transition hover:text-blue-600"
                    >
                        <i className="fa-regular fa-copy"></i>
                    </button>
                </div>
            </div>

            <div className="mt-3 flex min-w-0 items-center justify-between gap-2 border-t border-slate-100 pt-3 sm:mt-4">
                <div className="min-w-0">
                    <span className="block truncate text-xs font-bold text-blue-600 sm:text-base">
                        {formatPrice(product.price, product.currency || "INR")}
                    </span>
                    {!isOutOfStock && stock <= 5 && (
                        <span className="mt-1 block text-[10px] font-semibold text-orange-600 sm:text-xs">
                            Only {stock} left
                        </span>
                    )}
                </div>
                <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                    className={`inline-flex shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-white transition sm:gap-2 sm:px-4 sm:text-sm ${
                        isOutOfStock
                            ? "cursor-not-allowed bg-slate-400"
                            : "bg-blue-600 hover:bg-blue-700 active:scale-95"
                    }`}
                >
                    {isOutOfStock ? "Out of Stock" : (
                        <>
                            <i className="fa-solid fa-cart-shopping"></i>
                            Add
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}

export default ProductCard;
