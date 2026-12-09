function Footer() {
    return (
        <footer className="bg-[#f1f6ff] text-slate-600 mt-10 sm:mt-14 border-t border-blue-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 md:gap-12">
                    <div>
                        <h2 className="text-2xl font-extrabold text-blue-700 mb-3">
                            ShopMart<span className="text-slate-800">.</span>
                        </h2>
                        <p className="text-sm leading-7 max-w-sm text-slate-500">
                            Discover quality products at great prices.
                            Shop your favourites in one place with a smooth
                            and reliable shopping experience.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-base font-bold text-slate-800 mb-4">
                            Quick Links
                        </h3>
                        <ul className="space-y-3 text-sm">
                            <li>
                                <a href="/" className="hover:text-blue-600 transition-colors">
                                    Home
                                </a>
                            </li>
                            <li>
                                <a href="/products" className="hover:text-blue-600 transition-colors">
                                    Products
                                </a>
                            </li>
                            <li>
                                <a href="/about" className="hover:text-blue-600 transition-colors">
                                   About
                                </a>
                            </li>
                            <li>
                                <a href="/contact" className="hover:text-blue-600 transition-colors">
                                    Contact
                                </a>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-base font-bold text-slate-800 mb-4">
                            Follow Us
                        </h3>
                        <div className="flex gap-3">
                            <a href="/" aria-label="Facebook" className="w-10 h-10 flex items-center justify-center rounded-full bg-white text-blue-600 shadow-sm border border-blue-100 hover:bg-blue-600 hover:text-white transition-all">
                                <i className="fa-brands fa-facebook"></i>
                            </a>
                            <a href="/" aria-label="Instagram" className="w-10 h-10 flex items-center justify-center rounded-full bg-white text-blue-600 shadow-sm border border-blue-100 hover:bg-blue-600 hover:text-white transition-all">
                                <i className="fa-brands fa-instagram"></i>
                            </a>
                            <a href="/" aria-label="Twitter" className="w-10 h-10 flex items-center justify-center rounded-full bg-white text-blue-600 shadow-sm border border-blue-100 hover:bg-blue-600 hover:text-white transition-all">
                                <i className="fa-brands fa-twitter"></i>
                            </a>
                        </div>
                    </div>
                </div>

                <div className="border-t border-blue-100 mt-9 pt-5 text-center text-xs sm:text-sm text-slate-500">
                    © {new Date().getFullYear()} ShopMart. All rights reserved.
                </div>
            </div>
        </footer>
    );
}

export default Footer;
