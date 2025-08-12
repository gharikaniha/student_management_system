require('dotenv').config();

console.log("Loaded MONGO_URL:", process.env.MONGO_URL);



const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");


// ✅ Corrected the path (route.js is singular)
const routes = require('./routes/route');
const Admin = require("./models/adminSchema");

const app = express();

// ====== Middlewares ======
app.use(cors());
app.use(express.json());

// ====== MongoDB Connection ======
mongoose.connect(process.env.MONGO_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log("✅ MongoDB Connected"))
.catch((err) => console.error("❌ MongoDB connection error:", err));

// ====== API Routes ======
app.use("/api", routes);

// ====== Example quick route to add an admin (for testing only) ======
app.post("/admin", async (req, res) => {
    try {
        const newAdmin = new Admin(req.body);
        await newAdmin.save();
        res.status(201).json(newAdmin);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ====== Default Route ======
app.get("/", (req, res) => {
    res.send("School Management API is running 🚀");
});

// ====== Start Server ======
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`✅ Server is running on port ${PORT}`);
});
