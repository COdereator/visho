import mongoose from "mongoose";


const rawUri = process.env.MONGO_URI;
// Trim and remove surrounding quotes if the .env value was quoted
const uri = rawUri ? rawUri.trim().replace(/^\s*["']|["']\s*$/g, "") : rawUri;

// Log a short, non-sensitive summary for debugging (do not print full secret)
if (uri) {
    const summary = `${uri.slice(0, 12)}... (len=${uri.length})`;
    console.log(`MONGO_URI present: ${summary}`);
} else {
    console.log("MONGO_URI is not set");
}

/**
 * Connect to MongoDB with retry/backoff.
 * If the connection cannot be established after retries,
 * the function logs the failure but does not exit the process —
 * allowing the server to start for development and retry later.
 */
const connectDB = async (maxRetries = 5) => {
    if (!uri) {
        console.error("MONGO_URI is required in .env");
        return;
    }

    let attempt = 0;

    const tryConnect = async () => {
        attempt += 1;
        try {
            console.log(`Connecting to MongoDB (attempt ${attempt})...`);
            await mongoose.connect(uri);
            console.log("MongoDB connected");
        } catch (err) {
            console.error(`MongoDB connection attempt ${attempt} failed:`, err.message);
            if (attempt >= maxRetries) {
                console.error(`Failed to connect to MongoDB after ${attempt} attempts. Will continue without DB; you can retry by restarting the server or fixing the URI.`);
                return;
            }
            const delay = Math.min(30000, 1000 * Math.pow(2, attempt));
            console.log(`Retrying MongoDB connection in ${delay / 1000}s...`);
            await new Promise((res) => setTimeout(res, delay));
            return tryConnect();
        }
    };

    return tryConnect();
};

export default connectDB;
