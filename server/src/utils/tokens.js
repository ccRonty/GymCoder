import crypto from "crypto";
import jwt from "jsonwebtoken";

export const signAccessToken = (user) => {
  const ttl = process.env.ACCESS_TOKEN_TTL || "15m";
  return jwt.sign(
    { id: user._id, role: user.role, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: ttl }
  );
};

export const generateRefreshToken = () => {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  return { token, tokenHash };
};

export const generateResetToken = () => {
  const token = crypto.randomBytes(24).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  return { token, tokenHash };
};
