
import connectDB from "./db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import User from "./User.js";
import session from "express-session";
import MongoStore from "connect-mongo";
import Order from "./Order.js";
import adminMiddleware from "./middleware/adminMiddleware.js";
import Product, { ProductCounter } from "./Product.js";
import Category from "./Category.js";
import mongoose from "mongoose";

dotenv.config();

const app = express();
const USD_TO_INR = 92;

app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true
    })
);

app.use(express.json());

 const customerSession = session({
        name: "shopmart.customer.sid",
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
            mongoUrl: process.env.MONGO_URI,
            collectionName: "customer_sessions"
        }),
        cookie: {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 1000 * 60 * 60 * 24,
            path: "/"
        }
    });

    const adminSession = session({
        name: "shopmart.admin.sid",
        secret: process.env.ADMIN_SESSION_SECRET || process.env.SESSION_SECRET,
        resave:false,
        saveUninitialized: false,
        store:MongoStore.create({mongoUrl:process.env.MONGO_URI,
            collectionName:"admin_sessions"
        }),
        cookie:{
            httpOnly:true,
            secure:false,
            sameSite:"lax",
            maxAge:1000*60*60*24,
            path: "/"
        }
    });
    
    app.use("/api/admin", adminSession);

    app.use((req, res, next)=>{
        if(req.path.startsWith("/api/admin")){
            return next();
        }
        customerSession(req, res, next);
    });

app.get("/", (req, res) => {
    res.send("ShopMart Backend is running!");
});

app.post("/api/register", async (req, res) => {
    try {
        const { name, email, mobile, password } = req.body;

        if (!name || !email || !mobile || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedMobile = mobile.trim();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const mobilePattern = /^[6-9]\d{9}$/;

        if (!emailPattern.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        if (!mobilePattern.test(normalizedMobile)) {
            return res.status(400).json({
                message: "Enter a valid mobile number"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { email: normalizedEmail },
                { mobile: normalizedMobile }
            ]
        });

        if (existingUser) {
            if (existingUser.email === normalizedEmail) {
                return res.status(400).json({
                    message: "Email already registered. Please login."
                });
            }

            return res.status(400).json({
                message: "Mobile number already registered. Please login."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            mobile: normalizedMobile,
            password: hashedPassword
        });

        req.session.userId = newUser._id.toString();

        await new Promise((resolve, reject) => {
            req.session.save(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        return res.status(200).json({
            message: "Registration Successful",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role || "user"
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered. Please login"
            });
        }

        console.error("Registration error:", error.message);

        return res.status(500).json({
            message: "Registration failed. Please try again."
        });
    }
});

app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        req.session.userId = user._id.toString();

        await new Promise((resolve, reject) => {
            req.session.save(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        return res.status(200).json({
            message: "Login Successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role || "user"
            }
        });
    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            message: "Login failed. Please try again."
        });
    }
});

app.get("/api/me", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Not logged in"
            });
        }

        const user = await User.findById(req.session.userId)
            .select("-password");

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "User authenticated",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role || "user"
            }
        });
    } catch (error) {
        console.error("Session check error:", error.message);

        return res.status(500).json({
            message: "Unable to check session"
        });
    }
});

app.post("/api/admin/login", async (req, res)=>{
    try{
        const { email, password} = req.body;
        if(!email || !password){
            return res.status(400).json({
                message: "Email and password are required"
            });
        }
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });
        if(!user || user.role !=="admin"){
            return res.status(401).json({
                message:"Invalid admin credentials"
            });
        }
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if(!isPasswordCorrect){
            return res.status(401).json({
                message:"Invalid admin credentials"
            });
        }
        await new Promise((resolve, reject)=>{
            req.session.regenerate(error =>{
                if(error) reject(error);
                else resolve();
            });
        });

        req.session.userId = user._id.toString();
        await new Promise((resolve, reject)=>{
            req.session.save(error =>{
                if(error) reject(error);
                else resolve();
            });
        });

        return res.status(200).json({
            message:"Admin login successful",
            user:{
                id:user._id,
                name: user.name,
                email:user.email,
                role:user.role
            }
        });
    }catch(error){
        console.error("Admin login error:", error);
        return res.status(500).json({
            message:"Admin login failed"
        });
    }
});

app.get("/api/admin/me", adminMiddleware, async (req, res)=>{
    try{
        const user = await User.findById(req.session.userId).select("-password");
        if(!user || user.role !=="admin"){
            return res.status(401).json({
                message:"Admin not found"
            });
        }
        return res.status(200).json({
            user: {
                id: user._id,
                name: user.name,
                email:user.email,
                role:user.role
            }
        });
    }catch(error){
        console.error("Admin session error:", error);
        return res.status(500).json({
            message: "Unable to check admin session"
        });
    }
});

app.post("/api/admin/logout", (req, res)=>{
    req.session.destroy(error =>{
        if(error){
            return res.status(500).json({
                message: "Admin logout failed"
            });
        }

        res.clearCookie("shopmart.admin.sid", {
            httpOnly: true,
            secure:false,
            sameSite:"lax",
            path:"/"
        });
        return res.status(200).json({
            message:"Admin logout successful"
        });
    });
});

app.get("/api/admin/dashboard", adminMiddleware, async (req, res) => {
    try {
        const [
            totalOrders,
            totalProducts,
            totalCustomers,
            revenueData
        ] = await Promise.all([
            Order.countDocuments(),
            Product.countDocuments(),
            User.countDocuments({ role: { $ne: "admin" } }),
            Order.aggregate([
                {
                    $group: {
                        _id: null,
                        totalRevenue: {
                            $sum: "$totalAmount"
                        }
                    }
                }
            ])
        ]);

        return res.status(200).json({
            success: true,
            message: "Welcome To The Admin Dashboard",
            stats: {
                totalRevenue: revenueData[0]?.totalRevenue || 0,
                totalOrders,
                totalProducts,
                totalCustomers
            }
        });
    } catch (error) {
        console.error("Dashboard error:", error);

        return res.status(500).json({
            message: "Unable to fetch dashboard data"
        });
    }
});

app.get("/api/admin/customers", adminMiddleware, async (req, res) => {
    try {
        const customers = await User.find({
            role: { $ne: "admin" }
        })
            .select("name email mobile createdAt")
            .sort({ createdAt: -1 });

        const customerIds = customers.map(customer => customer._id);

        const orders = await Order.find({
            user: { $in: customerIds }
        })
            .sort({ createdAt: -1 })
            .select("user shippingAddress");

        const latestOrders = {};

        orders.forEach(order => {
            const userId = order.user.toString();

            if (!latestOrders[userId]) {
                latestOrders[userId] = order.shippingAddress;
            }
        });

        const customersWithAddress = customers.map(customer => {
            const address = latestOrders[customer._id.toString()];

            return {
                ...customer.toObject(),
                address: address
                    ? `${address.address}, ${address.city}, ${address.state} - ${address.pincode}`
                    : ""
            };
        });

        return res.status(200).json({
            success: true,
            customers: customersWithAddress
        });
    } catch (error) {
        console.error("Fetch customers error:", error);

        return res.status(500).json({
            message: "Unable to fetch customers"
        });
    }
});

app.get("/api/admin/categories", adminMiddleware, async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });

        return res.status(200).json({
            categories
        });
    } catch (error) {
        console.error("Fetch categories error:", error);

        return res.status(500).json({
            message: "Unable to fetch categories"
        });
    }
});

app.post("/api/admin/categories", adminMiddleware, async (req, res) => {
    try {
        const name = req.body.name?.trim();

        if (!name) {
            return res.status(400).json({
                message: "Category name is required"
            });
        }

        const nameLower = name.toLowerCase();

        const existingCategory = await Category.findOne({
            nameLower
        });

        if (existingCategory) {
            return res.status(409).json({
                message: "Category already exists"
            });
        }

        const category = await Category.create({
            name,
            nameLower
        });

        return res.status(201).json({
            message: "Category added successfully",
            category
        });
    } catch (error) {
        console.error("Add category error:", error);

        return res.status(500).json({
            message: "Unable to add category"
        });
    }
});

app.put("/api/admin/categories/:id", adminMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const name = req.body.name?.trim();

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid category ID"
            });
        }

        if (!name) {
            return res.status(400).json({
                message: "Category name is required"
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        const nameLower = name.toLowerCase();

        const duplicate = await Category.findOne({
            nameLower,
            _id: { $ne: id }
        });

        if (duplicate) {
            return res.status(409).json({
                message: "Category already exists"
            });
        }

        const oldName = category.name;

        category.name = name;
        category.nameLower = nameLower;

        await category.save();

        await Product.updateMany(
            { category: oldName },
            {
                $set: {
                    category: name
                }
            }
        );

        return res.status(200).json({
            message: "Category updated successfully",
            category
        });
    } catch (error) {
        console.error("Update category error:", error);

        return res.status(500).json({
            message: "Unable to update category"
        });
    }
});

app.delete("/api/admin/categories/:id", adminMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid category ID"
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        const productCount = await Product.countDocuments({
            category: category.name
        });

        if (productCount > 0) {
            return res.status(409).json({
                message: `Cannot delete. ${productCount} products are using this category.`
            });
        }

        await Category.findByIdAndDelete(id);

        return res.status(200).json({
            message: "Category deleted successfully"
        });
    } catch (error) {
        console.error("Delete category error:", error);

        return res.status(500).json({
            message: "Unable to delete category"
        });
    }
});

app.get("/api/admin/products", adminMiddleware, async (req, res) => {
    try {
        const allProducts = await Product.find()
            .sort({ createdAt: -1 });

        return res.status(200).json({
            products: allProducts
        });
    } catch (error) {
        console.error("Fetch products error:", error);

        return res.status(500).json({
            message: "Unable to fetch products"
        });
    }
});

app.post("/api/admin/import-dummyjson", adminMiddleware, async (req, res) => {
    try {
        const importCollection = mongoose.connection.collection("shopmartimports");

        const importDone = await importCollection.findOne({
            _id: "dummyjson-v1"
        });

        const legacyImportDone = await importCollection.findOne({
            _id: "dimmyjson -v1"
        });

        if (importDone || legacyImportDone) {
            return res.status(400).json({
                message: "DummyJSON data has already been imported"
            });
        }

        const productResponse = await fetch(
            "https://dummyjson.com/products?limit=0"
        );

        const categoryResponse = await fetch(
            "https://dummyjson.com/products/categories"
        );

        if (!productResponse.ok || !categoryResponse.ok) {
            throw new Error("Unable to fetch DummyJSON data");
        }

        const productData = await productResponse.json();
        const categoryData = await categoryResponse.json();

        let importedProducts = 0;
        let importedCategories = 0;

        for (const item of productData.products) {
            const existingProduct = await Product.findOne({
                dummyJsonId: item.id
            });

            if (!existingProduct) {
                await Product.create({
                    dummyJsonId: item.id,
                    title: item.title,
                    brand: item.brand || "",
                    price: Number(item.price) * USD_TO_INR,
                    discountPercentage: item.discountPercentage || 0,
                    category: item.category,
                    stock: item.stock || 0,
                    thumbnail: item.thumbnail || item.images?.[0] || "",
                    description: item.description || ""
                });

                importedProducts++;
            }
        }

        for (const item of categoryData) {
            const categoryName = typeof item === "string"
                ? item
                : item.name;

            if (!categoryName) continue;

            const name = categoryName.trim();
            const nameLower = name.toLowerCase();

            const existingCategory = await Category.findOne({
                nameLower
            });

            if (!existingCategory) {
                await Category.create({
                    name,
                    nameLower
                });

                importedCategories++;
            }
        }

        await importCollection.insertOne({
            _id: "dummyjson-v1",
            completedAt: new Date()
        });

        return res.status(200).json({
            message: "DummyJSON import completed successfully",
            importedProducts,
            importedCategories
        });
    } catch (error) {
        console.error("DummyJSON Import Error:", error);

        return res.status(500).json({
            message: "DummyJSON import failed",
            error: error.message
        });
    }
});

app.get("/api/products", async (req, res) => {
    try {
        const products = await Product.find()
            .sort({ createdAt: -1 });

        return res.status(200).json({
            products
        });
    } catch (error) {
        console.error("Public products fetch error:", error);

        return res.status(500).json({
            message: "Unable to fetch products"
        });
    }
});

app.post("/api/admin/products", adminMiddleware, async (req, res) => {
    try {
        const {
            title,
            brand,
            price,
            discountPercentage,
            category,
            stock,
            thumbnail,
            description
        } = req.body;

        if (
            !title?.trim() ||
            !category?.trim() ||
            price === undefined ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0
        ) {
            return res.status(400).json({
                message: "Please enter valid product details"
            });
        }

        const product = await Product.create({
            title: title.trim(),
            brand,
            price: Number(price),
            discountPercentage: Number(discountPercentage) || 0,
            category: category.trim(),
            stock: Number(stock) || 0,
            thumbnail,
            description
        });

        return res.status(201).json({
            message: "Product added successfully",
            product
        });
    } catch (error) {
        console.error("Add product error:", error);

        return res.status(500).json({
            message: "Unable to add product"
        });
    }
});

app.put("/api/admin/products/:id", adminMiddleware, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        return res.status(200).json({
            message: "Product updated successfully",
            product: updatedProduct
        });
    } catch (error) {
        console.error("Update product error:", error);

        return res.status(500).json({
            message: "Unable to update product"
        });
    }
});

app.delete("/api/admin/products/:id", adminMiddleware, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const deletedProduct = await Product.findByIdAndDelete(
            req.params.id
        );

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        return res.status(200).json({
            message: "Product deleted successfully"
        });
    } catch (error) {
        console.error("Delete product error:", error);

        return res.status(500).json({
            message: "Unable to delete product"
        });
    }
});

app.get("/api/cart-wishlist", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const user = await User.findById(req.session.userId)
            .select("cartItems wishlistItems");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            cartItems: user.cartItems,
            wishlistItems: user.wishlistItems
        });
    } catch (error) {
        console.error("Load cart error:", error.message);

        return res.status(500).json({
            message: "Failed to load cart and wishlist"
        });
    }
});

app.put("/api/cart-wishlist", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const { cartItems, wishlistItems } = req.body;
        const updateData = {};

        if (Array.isArray(cartItems)) {
            updateData.cartItems = cartItems;
        }

        if (Array.isArray(wishlistItems)) {
            updateData.wishlistItems = wishlistItems;
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "Cart or wishlist data is required"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.session.userId,
            { $set: updateData },
            {
                returnDocument: "after",
                runValidators: true
            }
        ).select("cartItems wishlistItems");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "Cart and wishlist saved",
            cartItems: user.cartItems,
            wishlistItems: user.wishlistItems
        });
    } catch (error) {
        console.error("Save cart error:", error.message);

        return res.status(500).json({
            message: "Failed to save cart and wishlist"
        });
    }
});

app.post("/api/logout", (req, res) => {
    req.session.destroy(error => {
        if (error) {
            console.error("Logout error:", error.message);

            return res.status(500).json({
                message: "Logout failed"
            });
        }

        res.clearCookie("shopmart.customer.sid", {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            path: "/"
        });

        return res.status(200).json({
            message: "Logout Successful"
        });
    });
});

app.get("/api/profile", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const user = await User.findById(req.session.userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.json({
            user
        });
    } catch (error) {
        console.error("Get profile error:", error);

        return res.status(500).json({
            message: "Failed to fetch profile"
        });
    }
});

app.put("/api/profile", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const {
            name,
            email,
            mobile,
            address,
            profileImage
        } = req.body;

        if (!name?.trim() || !email?.trim() || !mobile?.trim()) {
            return res.status(400).json({
                message: "Name, email and mobile are required"
            });
        }

        const cleanEmail = email.trim().toLowerCase();
        const cleanMobile = mobile.trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                message: "Enter a valid email address"
            });
        }

        if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
            return res.status(400).json({
                message: "Enter a valid 10-digit mobile number"
            });
        }

        const existingUser = await User.findOne({
            _id: { $ne: req.session.userId },
            $or: [
                { email: cleanEmail },
                { mobile: cleanMobile }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: "This email or mobile number is already registered"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.session.userId,
            {
                name: name.trim(),
                email: cleanEmail,
                mobile: cleanMobile,
                address: address?.trim() || "",
                profileImage: profileImage?.trim() || ""
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.json({
            message: "Profile updated successfully",
            user
        });
    } catch (error) {
        console.error("Update profile error:", error);

        return res.status(500).json({
            message: "Failed to update profile"
        });
    }
});

app.post("/api/orders", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const {
            items,
            shippingAddress,
            paymentMode
        } = req.body;

        if (
            !Array.isArray(items) ||
            items.length === 0 ||
            !shippingAddress ||
            !paymentMode
        ) {
            return res.status(400).json({
                message: "Incomplete order details"
            });
        }

        if (!["cod", "online"].includes(paymentMode)) {
            return res.status(400).json({
                message: "Invalid payment method"
            });
        }

        const requiredAddressFields = [
            "name",
            "mobile",
            "email",
            "address",
            "city",
            "state",
            "pincode"
        ];

        const validAddress = requiredAddressFields.every(field =>
            typeof shippingAddress[field] === "string" &&
            shippingAddress[field].trim().length > 0
        );

        if (!validAddress) {
            return res.status(400).json({
                message: "Please provide complete shipping details"
            });
        }

        const validItems = items.every(item =>
            item &&
            item.productId !== undefined &&
            item.productId !== null &&
            String(item.productId).trim() !== "" &&
            typeof item.title === "string" &&
            item.title.trim() !== "" &&
            Number.isFinite(Number(item.price)) &&
            Number(item.price) >= 0 &&
            Number.isInteger(Number(item.quantity)) &&
            Number(item.quantity) >= 1
        );

        if (!validItems) {
            return res.status(400).json({
                message: "Invalid product details"
            });
        }

        const orderItems = items.map(item => ({
            productId: String(item.productId),
            title: item.title.trim(),
            price: Number(item.price),
            currency: "INR",
            quantity: Number(item.quantity),
            thumbnail: item.thumbnail || ""
        }));

        const totalAmount = orderItems.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        if (!Number.isFinite(totalAmount)) {
            return res.status(400).json({
                message: "Invalid order total"
            });
        }

        const order = await Order.create({
            user: req.session.userId,
            items: orderItems,
            shippingAddress: {
                name: shippingAddress.name.trim(),
                mobile: shippingAddress.mobile.trim(),
                email: shippingAddress.email.trim().toLowerCase(),
                address: shippingAddress.address.trim(),
                city: shippingAddress.city.trim(),
                state: shippingAddress.state.trim(),
                pincode: shippingAddress.pincode.trim()
            },
            paymentMode,
            totalAmount
        });

        return res.status(201).json({
            message: "Order placed successfully",
            order
        });
    } catch (error) {
        console.error("Place order error:", error);

        return res.status(500).json({
            message: "Unable to place order"
        });
    }
});

app.get("/api/admin/orders", adminMiddleware, async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "name email mobile")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            orders
        });
    } catch (error) {
        console.error("Admin orders error:", error);

        return res.status(500).json({
            message: "Unable to fetch orders"
        });
    }
});

app.get("/api/my-orders", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const orders = await Order.find({
            user: req.session.userId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            orders
        });
    } catch (error) {
        console.error("Fetch orders error:", error);

        return res.status(500).json({
            message: "Unable to fetch orders"
        });
    }
});

export default app;

