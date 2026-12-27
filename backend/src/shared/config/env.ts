import dotenv from "dotenv";

dotenv.config();

export type NodeEnvironment = "development" | "test" | "production";

interface EnvConfig {
  nodeEnv: NodeEnvironment;
  port: number;
  mongodbUri: string;
  jwtSecret: string;
  authorityInviteCode: string;
  corsOrigins: string[];
}

const parseNodeEnv = (value: string | undefined): NodeEnvironment => {
  if (value === "production" || value === "test" || value === "development") {
    return value;
  }
  return "development";
};

const parsePort = (value: string | undefined): number => {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return 5000;
  }
  return parsed;
};

const requireValue = (value: string | undefined, key: string): string => {
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const parseCorsOrigins = (value: string | undefined): string[] => {
  const origins = (value ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);
  return origins.length > 0 ? origins : ["http://localhost:5173"];
};

export const env: EnvConfig = {
  nodeEnv: parseNodeEnv(process.env.NODE_ENV),
  port: parsePort(process.env.PORT),
  mongodbUri: requireValue(process.env.MONGODB_URI, "MONGODB_URI"),
  jwtSecret: requireValue(process.env.JWT_SECRET, "JWT_SECRET"),
  authorityInviteCode: requireValue(process.env.AUTHORITY_INVITE_CODE, "AUTHORITY_INVITE_CODE"),
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN)
};
