import { useState } from "react";

function Contact() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: ""
    });
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);
        setFormData({
            name: "",
            email: "",
            subject: "",
            message: ""
        });
    };

    return (
        <main className="bg-[#f1f6ff] min-h-screen">
            <section className="bg-gradient-to-r from-blue-700 to-blue-500 text-white px-5 py-20 md:py-24 text-center">
                <span className="inline-block bg-white/15 px-4 py-2 rounded-full text-sm mb-5">
                    Get In Touch
                </span>
                <h1 className="text-4xl md:text-6xl font-bold mb-5">
                    Contact Us
                </h1>
                <p className="max-w-2xl mx-auto text-blue-50 text-base md:text-lg leading-relaxed">
                    Have a question or need help? We'd love to hear from you.
                    Send us a message and let's connect.
                </p>
            </section>

            <section className="max-w-7xl mx-auto px-5 py-14 md:py-20">
                <div className="grid lg:grid-cols-5 gap-8">
                    <div className="lg:col-span-2 space-y-5">
                        <div>
                            <span className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
                                Contact Information
                            </span>
                            <h2 className="text-3xl font-bold text-slate-800 mt-3">
                                We'd Love to Hear From You
                            </h2>
                            <p className="text-slate-500 leading-7 mt-3">
                                Reach out to us with your questions, feedback or suggestions.
                            </p>
                        </div>

                        {[
                            {
                                icon: "fa-envelope",
                                title: "Email Us",
                                detail: "support@shopmart.com"
                            },
                            {
                                icon: "fa-phone",
                                title: "Call Us",
                                detail: "+91-9286474198"
                            },
                            {
                                icon: "fa-clock",
                                title: "Working Hours",
                                detail: "Monday - Saturday"
                            },
                            {
                                icon: "fa-location-dot",
                                title: "Our Location",
                                detail: "Connaught Place, New Delhi, Delhi - 110001, India"
                            }
                        ].map((item, index) => (
                            <div key={index} className="flex items-center gap-4 bg-white border border-blue-100 rounded-2xl p-5 shadow-sm">
                                <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
                                    <i className={`fa-solid ${item.icon}`}></i>
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800">{item.title}</h3>
                                    <p className="text-sm text-slate-500 mt-1 break-all">{item.detail}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="lg:col-span-3 bg-white border border-blue-100 rounded-3xl p-5 sm:p-8 md:p-10 shadow-sm">
                        <h2 className="text-2xl font-bold text-slate-800">
                            Send Us a Message
                        </h2>
                        <p className="text-slate-500 text-sm mt-2 mb-7">
                            Fill out the form below and share your thoughts with us.
                        </p>

                        {submitted && (
                            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-4 mb-6 text-sm">
                                <i className="fa-solid fa-circle-check mr-2"></i>
                                Form submitted successfully. Please note that message delivery is not connected to a backend yet.
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Your Name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter your name"
                                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter your email"
                                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Subject
                                </label>
                                <input
                                    type="text"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter message subject"
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Your Message
                                </label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    rows="6"
                                    placeholder="Write your message here..."
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition resize-none"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-semibold transition shadow-sm shadow-blue-200"
                            >
                                Send Message
                                <i className="fa-solid fa-paper-plane ml-2"></i>
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            <section className="max-w-7xl mx-auto px-5 pb-16">
                <div className="bg-white border border-blue-100 rounded-2xl p-7 md:p-10 text-center">
                    <div className="w-14 h-14 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto mb-4">
                        <i className="fa-solid fa-comments"></i>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800">
                        Your Feedback Matters
                    </h2>
                    <p className="text-slate-500 mt-3 max-w-xl mx-auto leading-7">
                        Your suggestions help us improve ShopMart and create a better
                        shopping experience.
                    </p>
                </div>
            </section>
        </main>
    );
}

export default Contact;
