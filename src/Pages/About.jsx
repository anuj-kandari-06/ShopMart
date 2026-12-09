function About() {
    return (
        <main className="bg-[#f1f6ff] min-h-screen">
            <section className="bg-gradient-to-r from-blue-700 to-blue-500 text-white px-5 py-20 md:py-28">
                <div className="max-w-7xl mx-auto text-center">
                    <span className="inline-block bg-white/15 px-4 py-2 rounded-full text-sm mb-5">
                        About ShopMart
                    </span>
                    <h1 className="text-4xl md:text-6xl font-bold mb-5">
                        Shopping Made Simple
                    </h1>
                    <p className="max-w-2xl mx-auto text-blue-50 text-base md:text-lg leading-relaxed">
                        Welcome to ShopMart, your trusted destination for quality products,
                        great value and a smooth online shopping experience.
                    </p>
                </div>
            </section>

            <section className="max-w-7xl mx-auto px-5 py-16 md:py-20">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div>
                        <span className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
                            Who We Are
                        </span>
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mt-3 mb-5">
                            Your Everyday Shopping Partner
                        </h2>
                        <p className="text-slate-600 leading-8 mb-4">
                            ShopMart is an online shopping platform designed to make
                            discovering and purchasing products easier and more convenient.
                        </p>
                        <p className="text-slate-600 leading-8">
                            From browsing products to placing your order, we aim to provide
                            a simple, comfortable and reliable shopping experience.
                        </p>
                    </div>

                    <div className="bg-white rounded-3xl p-5 shadow-sm border border-blue-100">
                        <img
                            src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=900"
                            alt="Online shopping experience"
                            className="w-full h-72 md:h-96 object-cover rounded-2xl"
                        />
                    </div>
                </div>
            </section>

            <section className="bg-white py-16 md:py-20">
                <div className="max-w-7xl mx-auto px-5">
                    <div className="text-center mb-12">
                        <span className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
                            Our Purpose
                        </span>
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mt-3">
                            What Drives Us
                        </h2>
                        <p className="text-slate-500 mt-3 max-w-xl mx-auto">
                            Our goal is to make online shopping convenient and enjoyable.
                        </p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            {
                                icon: "fa-bullseye",
                                title: "Our Mission",
                                description: "Make everyday shopping simple, accessible and convenient for everyone."
                            },
                            {
                                icon: "fa-eye",
                                title: "Our Vision",
                                description: "Build a shopping destination people can browse and use with confidence."
                            },
                            {
                                icon: "fa-heart",
                                title: "Our Values",
                                description: "Focus on customer experience, transparency and continuous improvement."
                            }
                        ].map((item, index) => (
                            <div key={index} className="bg-[#f1f6ff] border border-blue-100 rounded-2xl p-7 hover:shadow-lg hover:-translate-y-1 transition duration-300">
                                <div className="w-14 h-14 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center text-2xl mb-5">
                                    <i className={`fa-solid ${item.icon}`}></i>
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-3">
                                    {item.title}
                                </h3>
                                <p className="text-slate-600 leading-7">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="max-w-7xl mx-auto px-5 py-16 md:py-20">
                <div className="text-center mb-12">
                    <span className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
                        Why ShopMart
                    </span>
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mt-3">
                        Why Choose Us?
                    </h2>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                    {[
                        ["fa-box-open", "Wide Selection", "Explore products across categories."],
                        ["fa-tags", "Great Value", "Find products at competitive prices."],
                        ["fa-lock", "Secure Experience", "A simple and secure shopping journey."],
                        ["fa-headset", "Customer Focus", "We value your shopping experience."]
                    ].map((item, index) => (
                        <div key={index} className="bg-white border border-blue-100 rounded-2xl p-5 md:p-7 text-center shadow-sm">
                            <div className="w-12 h-12 mx-auto rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl mb-4">
                                <i className={`fa-solid ${item[0]}`}></i>
                            </div>
                            <h3 className="font-bold text-slate-800 mb-2">{item[1]}</h3>
                            <p className="text-slate-500 text-sm leading-6">{item[2]}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="bg-blue-600 px-5 py-14 text-center text-white">
                <h2 className="text-2xl md:text-4xl font-bold mb-4">
                    Ready to Start Shopping?
                </h2>
                <p className="text-blue-100 mb-7">
                    Discover products and enjoy a simple shopping experience with ShopMart.
                </p>
                <a href="/products" className="inline-flex bg-white text-blue-700 px-7 py-3 rounded-xl font-semibold hover:bg-blue-50 transition">
                    Explore Products <i className="fa-solid fa-arrow-right ml-2 mt-1"></i>
                </a>
            </section>
        </main>
    );
}

export default About;
