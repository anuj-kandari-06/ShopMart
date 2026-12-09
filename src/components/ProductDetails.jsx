import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Toast from "./Toast";
import ProductCard from "./ProductCard";
import { useCart } from "../Context/CartContext";
import { getRelatedProducts } from "../data/relatedProducts";
import { formatPrice } from "../Utils/Currency";

function ProductDetails() {
    const { slug } = useParams();
    const [products, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [selectedImage, setSelectedImage] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [cartMessage, setCartMessage] = useState("");
    const [priceCurrency, setPriceCurrency] = useState("USD");

    const { addToCart, wishlistItems, toggleWishlist } = useCart();

    const isWishlisted = wishlistItems.some(
        item => String(item.id) === String(products?.id)
    );

    const hasStockInfo = products?.stock !== undefined && products?.stock !== null;
    const isOutOfStock = hasStockInfo && Number(products.stock) <= 0;

    useEffect(() => {
        const fetchProduct = async () => {
            setQuantity(1);
            setCartMessage("");

            try {
                const [dummyResponse, mongoResponse] = await Promise.all([
                    fetch("https://dummyjson.com/products?limit=0"),
                    fetch("http://localhost:5000/api/products")
                ]);

                if (!dummyResponse.ok || !mongoResponse.ok) {
                    throw new Error("Unable to fetch products");
                }

                const dummyData = await dummyResponse.json();
                const mongoData = await mongoResponse.json();

                const dummyProducts = dummyData.products || [];
                const mongoProducts = mongoData.products || [];

                const createSlug = title => title.toLowerCase()
                    .replace(/[^a-z0-9]+/g, "_")
                    .replace(/(^_+|_+$)/g, "");

                let product = mongoProducts.find(
                    item => createSlug(item.title) === slug
                );

                if (product) {
                    product = {
                        ...product,
                        id: product.id || product._id,
                        currency: "INR",
                        images: product.images?.length
                            ? product.images
                            : [product.thumbnail].filter(Boolean),
                        rating: product.rating || 0,
                        discountPercentage: product.discountPercentage || 0
                    };

                    const related = mongoProducts
                        .filter(item =>
                            item._id !== product._id &&
                            item.category === product.category
                        )
                        .slice(0, 8)
                        .map(item => ({
                            ...item,
                            id: item.id || item._id,
                            currency: "INR",
                            images: item.images?.length
                                ? item.images
                                : [item.thumbnail].filter(Boolean),
                            rating: item.rating || 0,
                            discountPercentage: item.discountPercentage || 0
                        }));

                    setProduct(product);
                    setPriceCurrency("INR");
                    setRelatedProducts(related);
                    setSelectedImage(product.images[0] || product.thumbnail);
                    return;
                }

                product = dummyProducts.find(
                    item => createSlug(item.title) === slug
                );

                if (product) {
                    product = {
                        ...product,
                        currency: "USD"
                    };

                    setProduct(product);
                    setPriceCurrency("USD");
                    setSelectedImage(product.images[0] || product.thumbnail);

                    const related = getRelatedProducts(
                        product,
                        dummyProducts
                    ).map(item => ({
                        ...item,
                        currency: "USD"
                    }));

                    setRelatedProducts(related);
                } else {
                    setProduct(false);
                    setRelatedProducts([]);
                }
            } catch (error) {
                console.error("Products fetch error:", error);
                setProduct(false);
                setRelatedProducts([]);
            }
        };

        fetchProduct();
    }, [slug]);

    if (products === null) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center bg-[#f1f6ff] px-4">
                <div className="flex flex-col items-center rounded-2xl border border-blue-100 bg-white p-10 text-center shadow-sm">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                        <i className="fa-solid fa-spinner fa-spin text-2xl text-blue-600"></i>
                    </div>
                    <h2 className="mt-5 text-lg font-bold text-slate-800">Loading Product</h2>
                    <p className="mt-1 text-sm text-slate-500">Please wait while we load product details.</p>
                </div>
            </div>
        );
    }

    if (products === false) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center bg-[#f1f6ff] px-4">
                <div className="w-full max-w-md rounded-2xl border border-blue-100 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                        <i className="fa-solid fa-box-open text-2xl text-blue-500"></i>
                    </div>
                    <h2 className="mt-5 text-xl font-bold text-slate-800">Product Not Found</h2>
                    <p className="mt-2 text-sm text-slate-500">Sorry, this product is currently unavailable.</p>
                </div>
            </div>
        );
    }

    const images = products.images?.length
        ? products.images
        : [products.thumbnail].filter(Boolean);

    return (
        <div className="min-h-screen bg-[#f1f6ff]">
            <div className="mx-auto max-w-7xl min-w-0 px-3 py-6 sm:px-5 sm:py-8">
                {cartMessage && (
                    <Toast
                        message={cartMessage}
                        onClose={() => setCartMessage("")}
                    />
                )}

                <Helmet>
                    <title>{products.title} | ShopMart</title>
                    <meta name="description" content={`${products.description} Buy ${products.title} at ShopMart.`} />
                    <meta name="robots" content="index,follow" />
                    <meta property="og:title" content={`${products.title} | ShopMart`} />
                    <meta property="og:description" content={products.description} />
                    <meta property="og:image" content={products.thumbnail} />
                </Helmet>

                <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
                    <div className="grid min-w-0 grid-cols-1 gap-6 p-4 sm:gap-8 sm:p-6 lg:grid-cols-2 lg:gap-10 lg:p-8">
                        <div className="flex min-w-0 flex-col-reverse gap-3 sm:flex-row">
                            {images.length > 1 && (
                                <div className="flex shrink-0 gap-2 overflow-x-auto pb-1 sm:flex-col sm:overflow-x-visible sm:overflow-y-auto sm:pb-0">
                                    {images.map((image, index) => (
                                        <button
                                            type="button"
                                            key={index}
                                            onClick={() => setSelectedImage(image)}
                                            aria-label={`View product image ${index + 1}`}
                                            className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 bg-slate-50 p-1 transition sm:h-20 sm:w-20 ${selectedImage === image ? "border-blue-600 shadow-sm" : "border-slate-200 hover:border-blue-300"}`}
                                        >
                                            <img
                                                src={image}
                                                alt={`${products.title} ${index + 1}`}
                                                loading="lazy"
                                                className="h-full w-full object-contain"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}

                            <div className="relative flex h-[300px] min-w-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 p-4 sm:h-[420px] lg:h-[480px]">
                                <span className="absolute left-4 top-4 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white">
                                    SHOPMART
                                </span>
                                <img
                                    src={selectedImage || products.thumbnail}
                                    alt={products.title}
                                    className="h-full w-full object-contain"
                                />
                            </div>
                        </div>

                        <div className="flex min-w-0 flex-col">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                    {products.category || "General"}
                                </span>
                                {hasStockInfo && (
                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${isOutOfStock ? "bg-red-50 text-red-600" : "bg-green-50 text-green-700"}`}>
                                        {isOutOfStock ? "Out of Stock" : "In Stock"}
                                    </span>
                                )}
                            </div>

                            <h1 className="mt-4 break-words text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
                                {products.title}
                            </h1>

                            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                                <span className="text-amber-400">★</span>
                                <span className="font-bold text-slate-800">{products.rating || 0}</span>
                                <span className="text-slate-500">Product Rating</span>
                            </div>

                            <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/60 p-4 sm:p-5">
                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="text-3xl font-extrabold text-blue-700 sm:text-4xl">
                                        {formatPrice(products.price, priceCurrency)}
                                    </span>

                                    {Number(products.discountPercentage) > 0 && (
                                        <span className="rounded-lg bg-red-100 px-2.5 py-1 text-sm font-bold text-red-600">
                                            {products.discountPercentage}% OFF
                                        </span>
                                    )}
                                </div>

                                {Number(products.discountPercentage) > 0 && (
                                    <p className="mt-2 text-sm text-slate-500">
                                        MRP:{" "}
                                        <span className="font-medium text-slate-400 line-through">
                                            {formatPrice(
                                                products.price / (1 - products.discountPercentage / 100),
                                                priceCurrency
                                            )}
                                        </span>
                                    </p>
                                )}
                                <p className="mt-2 text-xs text-slate-500">Inclusive of applicable taxes</p>
                            </div>

                            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                                    <p className="text-xs font-medium text-slate-500">Brand</p>
                                    <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                                        {products.brand || "Not specified"}
                                    </p>
                                </div>
                                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                                    <p className="text-xs font-medium text-slate-500">Category</p>
                                    <p className="mt-1 break-words text-sm font-semibold capitalize text-slate-800">
                                        {products.category || "General"}
                                    </p>
                                </div>
                                {hasStockInfo && (
                                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 sm:col-span-2">
                                        <p className="text-xs font-medium text-slate-500">Available Stock</p>
                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                            {products.stock} Units
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="mt-6">
                                <h2 className="text-lg font-bold text-slate-800">Product Description</h2>
                                <p className="mt-2 break-words text-sm leading-7 text-slate-600 sm:text-base">
                                    {products.description}
                                </p>
                            </div>

                            <div className="mt-7 border-t border-slate-100 pt-6">
                                <p className="mb-3 text-sm font-bold text-slate-800">Select Quantity</p>

                                <div className="flex w-fit items-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                                    <button
                                        type="button"
                                        onClick={() => setQuantity(current => Math.max(1, current - 1))}
                                        disabled={quantity <= 1}
                                        aria-label="Decrease quantity"
                                        className="flex h-11 w-12 items-center justify-center text-lg font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        −
                                    </button>
                                    <span className="flex h-11 min-w-14 items-center justify-center border-x border-slate-200 px-4 font-bold text-slate-800">
                                        {quantity}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setQuantity(current =>
                                            hasStockInfo
                                                ? Math.min(current + 1, Number(products.stock))
                                                : current + 1
                                        )}
                                        disabled={hasStockInfo && quantity >= Number(products.stock)}
                                        aria-label="Increase quantity"
                                        className="flex h-11 w-12 items-center justify-center text-lg font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <button
                                    type="button"
                                    disabled={isOutOfStock}
                                    onClick={() => {
                                        addToCart(products, quantity);
                                        setCartMessage("Added to Cart");
                                    }}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-300"
                                >
                                    <i className="fa-solid fa-cart-shopping"></i>
                                    {isOutOfStock ? "OUT OF STOCK" : "ADD TO CART"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => toggleWishlist(products)}
                                    className={`flex items-center justify-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-bold transition active:scale-[0.98] ${isWishlisted ? "border-pink-200 bg-pink-50 text-pink-600 hover:bg-pink-100" : "border-slate-200 bg-white text-slate-700 hover:border-pink-200 hover:bg-pink-50 hover:text-pink-600"}`}
                                >
                                    <i className={isWishlisted ? "fa-solid fa-heart" : "fa-regular fa-heart"}></i>
                                    {isWishlisted ? "WISHLISTED" : "ADD TO WISHLIST"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {relatedProducts.length > 0 && (
                    <section className="mt-10 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:mt-12 sm:p-6">
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">You May Also Like</h2>
                                <p className="mt-1 text-sm text-slate-500">Explore more products you might love.</p>
                            </div>
                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                                Related Products
                            </span>
                        </div>

                        <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
                            {relatedProducts.map(item => (
                                <ProductCard
                                    key={item._id || item.id}
                                    product={item}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}

export default ProductDetails;
