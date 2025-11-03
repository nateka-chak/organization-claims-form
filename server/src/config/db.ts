import mysql from "mysql2";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const {
  DB_HOST,
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
  DB_PORT,
} = process.env as Record<string, string | undefined>;

if (!DB_HOST || !DB_USER || !DB_NAME) {
  console.error(
    "❌ Missing required DB environment variables. Ensure DB_HOST, DB_USER, DB_NAME (and DB_PASSWORD if needed) are set."
  );
}

const pool = mysql.createPool({
  host: DB_HOST || "192.168.1.10",
  user: DB_USER || "root",
  password: DB_PASSWORD || "",
  database: DB_NAME || "chak_claims_form",
  port: Number(DB_PORT || 3306),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Fail faster on unreachable hosts
  connectTimeout: 10_000,
});

// ✅ Test the connection immediately
pool.getConnection((err, connection) => {
  if (err) {
    console.error("❌ MySQL pool connection error:", err.code, err.message);
    console.error(
      "DB connection details:",
      {
        host: (DB_HOST || "192.168.1.10"),
        user: (DB_USER || "root"),
        name: (DB_NAME || "chak_claims_form"),
        port: Number(DB_PORT || 3306),
      }
    );
  } else {
    console.log("✅ Connected to MySQL");
    connection.release();
  }
});

// Export the pool with promise support (like your example)
const promisePool = pool.promise();
export default promisePool;
