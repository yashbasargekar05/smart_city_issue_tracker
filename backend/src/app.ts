import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import { authRouter } from "./modules/auth/auth.routes";
import { issueController } from "./modules/issue/issue.controller";
import { issueRouter } from "./modules/issue/issue.routes";
import { env } from "./shared/config/env";
import { errorMiddleware, notFoundMiddleware } from "./shared/middleware/error.middleware";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigins }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(morgan("dev"));

const createRateLimiter = (max: number) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: max,
    standardHeaders: true,
    legacyHeaders: false
  });

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/api/healthz", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

// Protect login and registration from brute-force attempts.
app.use("/api/auth", createRateLimiter(20));

// Apply a separate write limit to issue/report mutations. Read-only map requests
// and auth endpoints use their own policy and are not counted by this limiter.
const writeLimiter = createRateLimiter(60);
app.use("/api", (req, res, next) => {
  if (req.method === "GET" || req.path.startsWith("/auth/")) {
    next();
    return;
  }
  writeLimiter(req, res, next);
});

app.use("/api/auth", authRouter);

app.post("/api/report", (req, res, next) => {
  void issueController.createReport(req, res, next);
});

app.get("/api/reports", (req, res, next) => {
  void issueController.getReports(req, res, next);
});

app.use("/api/issues", issueRouter);

app.use(notFoundMiddleware);
app.use(errorMiddleware);
