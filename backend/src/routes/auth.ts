import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { db } from "../db";

const router = Router();

/* SIGNUP */
router.post("/signup", async (req, res) => {
  const { fullName, email, password } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const [existing]: any = await db.execute(
    "SELECT id FROM users WHERE email = ?",
    [email]
  );

  if (existing.length > 0) {
    return res.status(409).json({ message: "Email already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const [result]: any = await db.execute(
    "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
    [fullName, email, passwordHash]
  );

  const token = jwt.sign({ email }, process.env.JWT_SECRET, {
  expiresIn: "1d",
});

res.json({
  token,
  user: {
    fullName,
    email,
  },
});

});

/* LOGIN */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const [rows]: any = await db.execute(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );

  if (rows.length === 0) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const user = rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);

  if (!valid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

 const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
  expiresIn: "1d",
});

res.json({
  token,
  user: {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
  },
});

});

export default router;
