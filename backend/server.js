import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Load .env early so later modules see environment variables during import
dotenv.config();

// Import modules that rely on env after dotenv is configured
const { default: connectDB } = await import("./config/db.js");
const { default: orderRoutes } = await import("./routes/orders.js");

const app = express();

const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 4000;

connectDB();

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(express.json());

const allowedOrigins = [
  "http://localhost:5173",       // local dev (Vite default port)
  "https://vishowear.vercel.app", // production frontend
];

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like Postman, curl, server-to-server)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS: " + origin));
    }
  },
  credentials: true,
}));

app.use("/api/orders", orderRoutes);

app.get("/", (req, res) => {
    res.send({ status: "ok", message: "Pressed backend running" });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || "Server error" });
});

function startServer(port = DEFAULT_PORT, retries = 5) {
    const server = app.listen(port, () => {
        console.log(`Backend listening on port ${port}`);
    });

    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE' && retries > 0) {
            console.error(`Port ${port} in use, trying port ${port + 1}...`);
            setTimeout(() => startServer(port + 1, retries - 1), 1000);
            return;
        }
        console.error('Server error:', err);
        process.exit(1);
    });
}

startServer();
