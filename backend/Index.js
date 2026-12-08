import dotenv from "dotenv";
dotenv.config();

import app from "./server.js";
import connectDB from "./db.js";

const PORT = process. env.PORT || 5000;

connectDB()
.then(()=>{
    app.listen(PORT, ()=>{
        console.log(`ShopMart Backend running on port ${PORT}`);
    });
})
.catch(error=>{
    console.error("Backend startup failed:", error.message);
    process.exit(1);
});