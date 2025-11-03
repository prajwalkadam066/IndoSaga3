// ✅ load .env before anything else
import "dotenv/config";

import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { initializeMySQLDatabase } from "./mysql-init";
import { seedMySQLDatabase } from "./mysql-seed";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve static files from public directory
app.use(express.static("public"));
app.use("/uploads", express.static("public/uploads"));

// Logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) logLine = logLine.slice(0, 79) + "…";
      log(logLine);
    }
  });

  next();
});

(async () => {
  // Initialize and seed MySQL database before starting server
  try {
    await initializeMySQLDatabase();
    await seedMySQLDatabase();
    console.log('✅ Database ready');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    console.error('Please check your MySQL database credentials in .env file');
    process.exit(1); // Exit if database initialization fails
  }

  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // Force port 5000 for Replit webview compatibility
  const port = 5060;

  // Add error handling for server
  server.on("error", (err) => {
    console.error("Server listen error:", err);
    process.exit(1);
  });

  // Start listening
  server.listen(port, "0.0.0.0", () => {
    log(`🚀 Serving on port ${port}`);
  });

  if (app.get("env") === "development") {
    setupVite(app, server).catch((e) => console.error("Vite setup failed", e));
  } else {
    serveStatic(app);
  }
})();
