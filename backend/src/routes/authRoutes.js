import express from "express";
import jwt from "jsonwebtoken";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

const secret = process.env.JWT_SECRET;
const validUser = process.env.AUTH_USERNAME;
const validPass = process.env.AUTH_PASSWORD;

if (!secret) {
  throw new Error("JWT_SECRET is not set in environment variables");
}

router.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: "username and password are required" });
  }

  if (username !== validUser || password !== validPass) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign({ username }, secret, { expiresIn: "12h" });
  res.json({ token });
});

router.get("/me", authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

export default router;
