import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth";

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET environment variable is not set");
  process.exit(1);
}

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);

app.listen(4000, () => {
  console.log("Backend running on http://localhost:4000");
});
