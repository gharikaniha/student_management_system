require('dotenv').config({ path: __dirname + '/.env' });

console.log("DEBUG .env path:", __dirname + '/.env');
console.log("Loaded MONGO_URL:", process.env.MONGO_URL);

if (!process.env.MONGO_URL) {
    console.error("❌ MONGO_URL is missing or undefined. Check your .env file.");
} else {
    console.log("✅ .env loaded successfully.");
}
