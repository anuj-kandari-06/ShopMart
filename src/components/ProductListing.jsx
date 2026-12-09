import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { Helmet } from "react-helmet-async";
import { useSearchParams } from "react-router-dom";
import { formatPrice } from "../Utils/Currency";

function ProductListing() {
    const [SearchParams, setSearchParams] = useSearchParams();
    const [Products, setProducts] = useState([]);
    const [Search, setSearch] = useState("");
    const [priceMin, setPriceMin] = useState(0);
    const [priceMax, setPriceMax] = useState(0);
    const [minPrice, setMinPrice] = useState(0);
    const [maxPrice, setMaxPrice] = useState(0);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [showAllCategories, setShowAllCategories] = useState(false);
    const [showAllBrands, setShowAllBrands] = useState(false);

    const [selectedCategories, setSelectedCategories] = useState(() => {
        const category = SearchParams.get("category");
        return category ? [category] : [];
    });

    const [selectedBrands, setSelectedBrands] = useState([]);
    const [isPageLoading, setIsPageLoading] = useState(false);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(() => {
        const page = Number(SearchParams.get("page")) || 1;
        return Math.max(1, page);
    });

    const productsPerPage = 12;
    const [isFiltering, setIsFiltering] = useState(false);

    const getPriceInINR = (product) => {
        return Number(product.price) || 0;
    };

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/products"
                );

                if (!response.ok) {
                    throw new Error("Unable to fetch products from MongoDB");
                }

                const data = await response.json();

                const allProducts = (data.products || []).map((product) => ({
                    ...product,
                    id: product._id,
                    rating: product.rating || 0,
                    currency: "INR"
                }));

                setProducts(allProducts);

                if (allProducts.length > 0) {
                    const prices = allProducts.map(getPriceInINR);
                    const lowestPrice = Math.floor(Math.min(...prices));
                    const highestPrice = Math.ceil(Math.max(...prices));

                    setMinPrice(lowestPrice);
                    setMaxPrice(highestPrice);
                    setPriceMin(lowestPrice);
                    setPriceMax(highestPrice);

                    setCategories([
                        ...new Set(allProducts.map((product) => product.category))
                    ]);

                    setBrands([
                        ...new Set(allProducts.map((product) => product.brand).filter(Boolean))
                    ]);
                }
            } catch (error) {
                console.error("Products fetch error:", error);
            }
        };

        fetchProducts();
    }, []);

    useEffect(() => {
        setIsFiltering(true);

        const timer = setTimeout(() => {
            setIsFiltering(false);
        }, 500);

        return () => clearTimeout(timer);
    }, [selectedCategories, selectedBrands, priceMin, priceMax]);

    const visibleCategories = [
        ...new Set([
            ...Products.filter((product) =>
                selectedBrands.length === 0 || selectedBrands.includes(product.brand)
            ).map((product) => product.category),
            ...selectedCategories
        ])
    ].sort();

    const visibleBrands = [
        ...new Set([
            ...Products.filter((product) =>
                selectedCategories.length === 0 ||
                selectedCategories.includes(product.category)
            )
                .map((product) => product.brand)
                .filter(Boolean),
            ...selectedBrands
        ])
    ].sort();

    const filteredProducts = Products.filter((product) => {
        const matchesSearch = product.title.toLowerCase().includes(Search.toLowerCase());
        const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(product.category);
        const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(product.brand);
        const priceInINR = getPriceInINR(product);
        const matchesPrice = priceInINR >= priceMin && priceInINR <= priceMax;

        return matchesSearch && matchesCategory && matchesBrand && matchesPrice;
    });

    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    const indexOfLastProduct = currentPage * productsPerPage;
    const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
    const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);

    const getPageNumbers = () => {
        const pages = [];

        if (totalPages <= 5) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            pages.push(1);

            if (currentPage > 3) pages.push("...");

            for (
                let i = Math.max(2, currentPage - 1);
                i <= Math.min(totalPages - 1, currentPage + 1);
                i++
            ) {
                pages.push(i);
            }

            if (currentPage < totalPages - 2) pages.push("...");

            pages.push(totalPages);
        }

        return pages;
    };

    const gotToPage = (page) => {
        const nextPage = Math.min(Math.max(1, page), Math.max(1, totalPages));

        if (nextPage === currentPage) return;

        setIsPageLoading(true);
        setCurrentPage(nextPage);

        const params = new URLSearchParams(SearchParams);

        if (nextPage === 1) {
            params.delete("page");
        } else {
            params.set("page", String(nextPage));
        }

        setSearchParams(params);

        setTimeout(() => {
            setIsPageLoading(false);
        }, 500);
    };

    useEffect(() => {
        const pageFromURL = Number(SearchParams.get("page")) || 1;
        const validPage = Math.min(Math.max(1, pageFromURL), Math.max(1, totalPages));

        setCurrentPage((previousPage) =>
            previousPage === validPage ? previousPage : validPage
        );
    }, [SearchParams, totalPages]);

    return (
        <div className="mx-auto max-w-7xl min-w-0 px-3 py-6 sm:px-5 sm:py-10">
            <Helmet>
                <title>ShopMart | Online Product Store</title>
                <meta name="description" content="Explore products across different categories and brands at ShopMart. Search, filter and discover products easily." />
                <meta name="robots" content="index,follow" />
            </Helmet>

            <div className="mb-6 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:mb-8 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">Explore Products</h1>
                        <p className="mt-1 text-sm text-slate-500">Find the perfect products for your everyday needs.</p>
                    </div>

                    <div className="relative w-full sm:w-80">
                        <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>

                        <input
                            type="text"
                            placeholder="Search Product....."
                            value={Search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 bg-slate-50 outline-none text-sm focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100" />
                    </div>
                </div>
            </div>

            <div className="mb-5 flex items-center justify-between gap-3 md:hidden">
                <div className="rounded-xl border border-blue-100 bg-white px-4 py-2.5 shadow-sm">
                    <p className="text-xs text-slate-500">Available Products</p>
                    <p className="text-lg font-bold text-slate-800">
                        {filteredProducts.length} <span className="text-xs font-medium text-slate-500">Products</span></p>
                </div>
                <button
                    type="button"
                    onClick={() => setFiltersOpen(!filtersOpen)}
                    aria-expanded={filtersOpen}
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold shadow-sm transition ${filtersOpen ? "bg-slate-800 text-white" : "bg-blue-600 text-white hover:bg-blue-700"}`}>

                    <i className={`fa-solid ${filtersOpen ? "fa-xmark" : "fa-sliders"}`}></i>
                    {filtersOpen ? "Hide Filters" : " Show Filters"}
                </button>
            </div>

            <div className="flex min-w-0 flex-col gap-5 md:flex-row md:items-start md:gap-6">
                <aside className={`${filtersOpen ? "block" : "hidden"} h-fit w-full min-w-0 self-start rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5 md:sticky md:w-64 md:top-5 md:block md:shrink-0`}>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <div className="flex items-center gap-2">

                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <i className="fa-solid fa-sliders"></i>
                            </span>

                            <div>
                                <h2 className="font-bold text-slate-800">Filters</h2>
                                <p className="text-xs text-slate-500">Refine your products</p>
                            </div>

                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                setSelectedCategories([]);
                                setSelectedBrands([]);
                                setPriceMin(minPrice);
                                setPriceMax(maxPrice);
                                setCurrentPage(1);
                            }}
                            className="text-xs font-semibold text-blue-600 transition hover:text-blue-800"
                        >
                            Clear All
                        </button>
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-5">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-bold text-slate-800">Categories</h3>
                                <p className="mt-1 text-xs text-slate-500">Browse by category</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600">
                                    {selectedCategories.length} Selected
                                </span>
                                {showAllCategories && (
                                    <button
                                        type="button"
                                        onClick={() => setShowAllCategories(false)}
                                        aria-label="Collapse categories"
                                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                                    >
                                        <i className="fa-solid fa-xmark"></i>
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className={`space-y-3 ${showAllCategories ? "max-h-64 overflow-y-auto pr-2" : ""}`}>
                            {visibleCategories.slice(0, showAllCategories ? visibleCategories.length : 8).map((category) => (

                                <label key={category} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-blue-700">
                                    <input
                                        type="checkbox"
                                        checked={selectedCategories.includes(category)}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedCategories([...selectedCategories, category]);
                                            } else {
                                                setSelectedCategories(selectedCategories.filter((item) => item !== category));
                                            }
                                            setCurrentPage(1);
                                        }}
                                        className="h-4 w-4 shrink-0 cursor-pointer accent-blue-600"
                                    />
                                    <span className="capitalize break-word">
                                        {category.replace("-", " ")}</span>
                                </label>
                            ))}
                        </div>
                        {!showAllCategories && visibleCategories.length > 8 && (
                            <button
                                type="button"
                                onClick={() => setShowAllCategories(true)}
                                className=" mt-3 text-xs font-semibold text-blue-600 hover:text-blue-800"
                                aria-label="Collapse categories"
                            >
                                View all +
                                {visibleCategories.length - 8}{" "}categories
                            </button>
                        )}
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-5">
                        <div className="mb-4 flex items-start justify-between gap-2">
                            <div className="min-w-0">
                                <h3 className="text-sm font-bold text-slate-800">Brands</h3>
                                <p className="mt-1 text-xs text-slate-500 leading-4">Choose your preferred brand</p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600 whitespace-normal">
                                    {selectedBrands.length} Selected
                                </span>
                                {showAllBrands && (
                                    <button
                                        type="button"
                                        onClick={() => setShowAllBrands(false)}
                                        aria-label="Collapse brands"
                                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                                    >
                                        <i className="fa-solid fa-xmark"></i>
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className={`space-y-3 ${showAllBrands ? "max-h-64 overflow-y-auto pr-2" : ""}`}>
                            {visibleBrands.slice(0, showAllBrands ? visibleBrands.length : 8).map((brand) => (
                                <label key={brand} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-blue-700">
                                    <input
                                        type="checkbox"
                                        checked={selectedBrands.includes(brand)}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedBrands([...selectedBrands, brand]);
                                            } else {
                                                setSelectedBrands(selectedBrands.filter((item) => item !== brand));
                                            }
                                            setCurrentPage(1);
                                        }}
                                        className="h-4 w-4 shrink-0 cursor-pointer accent-blue-600"
                                    />
                                    <span className="break-words">{brand}</span>
                                </label>
                            ))}
                        </div>
                        {!showAllBrands && visibleBrands.length > 8 && (
                            <button
                                type="button"
                                onClick={() => setShowAllBrands(true)}
                                className="mt-3 text-xs font-semibold text-blue-600 hover:text-blue-800"
                            >
                                View all +{visibleBrands.length - 8}{" "}brands
                            </button>
                        )}
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-5">
                        <h3 className="mb-4 text-sm font-bold text-slate-800">Price Range</h3>

                        <div className="mb-5 grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-500">Minimum Price</label>
                                <div className="relative">
                                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">₹</span>
                                    <input
                                        type="number"
                                        value={priceMin}
                                        min={minPrice}
                                        max={priceMax}
                                        onChange={(e) => {
                                            if (e.target.value === "") return;
                                            const value = Number(e.target.value);
                                            if (value >= minPrice && value <= priceMax) {
                                                setPriceMin(value);
                                                setCurrentPage(1);
                                            }
                                        }}
                                        className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-6 pr-2 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-500">Maximum Price</label>
                                <div className="relative">
                                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">₹</span>
                                    <input
                                        type="number"
                                        value={priceMax}
                                        min={priceMin}
                                        max={maxPrice}
                                        onChange={(e) => {
                                            if (e.target.value === "") return;
                                            const value = Number(e.target.value);
                                            if (value >= priceMin && value <= maxPrice) {
                                                setPriceMax(value);
                                                setCurrentPage(1);
                                            }
                                        }}
                                        className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-6 pr-2 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="relative flex h-5 items-center">
                            <div className="absolute h-1.5 w-full rounded-full bg-slate-200"></div>
                            <div
                                className="absolute h-1.5 rounded-full bg-blue-600"
                                style={{
                                    left: `${((priceMin - minPrice) / (maxPrice - minPrice || 1)) * 100}%`,
                                    right: `${100 - ((priceMax - minPrice) / (maxPrice - minPrice || 1)) * 100}%`
                                }}
                            ></div>

                            <input
                                type="range"
                                min={minPrice}
                                max={maxPrice}
                                value={priceMin}
                                onChange={(e) => {
                                    const value = Number(e.target.value);
                                    if (value <= priceMax) {
                                        setPriceMin(value);
                                        setCurrentPage(1);
                                    }
                                }}
                                className="price-slider"
                                aria-label="Minimum price"
                            />

                            <input
                                type="range"
                                min={minPrice}
                                max={maxPrice}
                                value={priceMax}
                                onChange={(e) => {
                                    const value = Number(e.target.value);
                                    if (value >= priceMin) {
                                        setPriceMax(value);
                                        setCurrentPage(1);
                                    }
                                }}
                                className="price-slider"
                                aria-label="Maximum price"
                            />
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2">
                            <span className="text-xs text-slate-500">Selected Range</span>
                            <span className="text-sm font-bold text-blue-600">
                                {formatPrice(priceMin, "INR")} - {formatPrice(priceMax, "INR")}
                            </span>
                        </div>
                    </div>
                </aside >

                <div className="min-w-0 flex-1">
                    <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
                        {isFiltering || isPageLoading ? (
                            <div className="col-span-full flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-blue-100 bg-white p-8 shadow-sm">
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                                    <i className="fa-solid fa-spinner fa-spin text-2xl text-blue-600"></i>
                                </div>
                                <h3 className="mt-5 text-lg font-bold text-slate-800">Loading Products</h3>
                                <p className="mt-1 text-sm text-slate-500">Please wait while we find the best products for you.</p>
                            </div>
                        ) : filteredProducts.length === 0 ? (
                            <div className="col-span-full flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center shadow-sm">
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                                    <i className="fa-solid fa-box-open text-2xl text-blue-500"></i>
                                </div>
                                <h3 className="mt-5 text-lg font-bold text-slate-800">No Products Found</h3>
                                <p className="mt-2 max-w-sm text-sm text-slate-500">We couldn't find any products matching your search or selected filters.</p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setSelectedCategories([]);
                                        setSelectedBrands([]);
                                        setPriceMin(minPrice);
                                        setPriceMax(maxPrice);
                                        setCurrentPage(1);
                                    }}
                                    className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                                >
                                    <i className="fa-solid fa-rotate-left mr-2"></i>
                                    Clear Filters
                                </button>
                            </div>
                        ) : (
                            currentProducts.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))
                        )}
                    </div>

                    {totalPages > 1 && (
                        <div className="mt-10 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:gap-3">
                            <button
                                type="button"
                                onClick={() => gotToPage(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4"
                            >
                                <i className="fa-solid fa-chevron-left"></i>
                                <span className="hidden sm:inline">Previous</span>
                            </button>

                            {getPageNumbers().map((page, index) =>
                                page === "..." ? (
                                    <span key={`dots-${index}`} className="px-1 text-slate-400">...</span>
                                ) : (
                                    <button
                                        type="button"
                                        key={page}
                                        onClick={() => gotToPage(page)}
                                        aria-current={currentPage === page ? "page" : undefined}
                                        className={`min-w-10 rounded-xl border px-3 py-2.5 text-sm font-bold transition ${currentPage === page ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-100" : "border-slate-200 bg-white text-slate-600 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600"}`}
                                    >
                                        {page}
                                    </button>
                                )
                            )}

                            <button
                                type="button"
                                onClick={() => gotToPage(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4"
                            >
                                <span className="hidden sm:inline">Next</span>
                                <i className="fa-solid fa-chevron-right"></i>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProductListing;
