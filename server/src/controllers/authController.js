import { z } from "zod";
import crypto from "crypto";
import { User } from "../models/User.js";
import { RefreshToken } from "../models/RefreshToken.js";
import { PasswordResetToken } from "../models/PasswordResetToken.js";
import { generateRefreshToken, generateResetToken, signAccessToken } from "../utils/tokens.js";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["super_admin", "admin", "manager", "trainer", "member"]).optional(),
  phone: z.string().optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10)
});

const resetRequestSchema = z.object({
  email: z.string().email()
});

const resetSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(6)
});

const buildAuthResponse = (user, accessToken, refreshToken) => ({
  accessToken,
  refreshToken,
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  }
});

const saveRefreshToken = async (userId, tokenHash, req) => {
  const days = Number(process.env.REFRESH_TOKEN_DAYS || 7);
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  await RefreshToken.create({
    user: userId,
    tokenHash,
    expiresAt,
    ip: req.ip,
    userAgent: req.headers["user-agent"]
  });
  return expiresAt;
};

export const register = async (req, res) => {
  const payload = registerSchema.parse(req.body);
  const existing = await User.findOne({ email: payload.email });
  if (existing) {
    return res.status(409).json({ message: "Email already in use" });
  }

  const allowPublic = process.env.ALLOW_PUBLIC_SIGNUP === "true";
  if (!allowPublic) {
    return res.status(403).json({ message: "Public signup disabled" });
  }

  const user = await User.create(payload);
  const accessToken = signAccessToken(user);
  const { token, tokenHash } = generateRefreshToken();
  await saveRefreshToken(user._id, tokenHash, req);

  return res.status(201).json(buildAuthResponse(user, accessToken, token));
};

export const authConfig = async (req, res) => {
  const allowPublic = process.env.ALLOW_PUBLIC_SIGNUP === "true";
  return res.json({ allowPublicSignup: allowPublic });
};

export const login = async (req, res) => {
  const payload = loginSchema.parse(req.body);
  const user = await User.findOne({ email: payload.email });
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const ok = await user.comparePassword(payload.password);
  if (!ok) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const accessToken = signAccessToken(user);
  const { token, tokenHash } = generateRefreshToken();
  await saveRefreshToken(user._id, tokenHash, req);

  return res.json(buildAuthResponse(user, accessToken, token));
};

export const me = async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  return res.json(user);
};

export const refresh = async (req, res) => {
  const payload = refreshSchema.parse(req.body);
  const tokenHash = crypto.createHash("sha256").update(payload.refreshToken).digest("hex");
  const stored = await RefreshToken.findOne({ tokenHash });
  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    return res.status(401).json({ message: "Invalid refresh token" });
  }

  const user = await User.findById(stored.user);
  if (!user) return res.status(401).json({ message: "Invalid refresh token" });

  const accessToken = signAccessToken(user);
  const { token, tokenHash: newHash } = generateRefreshToken();

  stored.revokedAt = new Date();
  stored.replacedByTokenHash = newHash;
  await stored.save();
  await saveRefreshToken(user._id, newHash, req);

  return res.json(buildAuthResponse(user, accessToken, token));
};

export const logout = async (req, res) => {
  const payload = refreshSchema.parse(req.body);
  const tokenHash = crypto.createHash("sha256").update(payload.refreshToken).digest("hex");
  await RefreshToken.findOneAndUpdate(
    { tokenHash, revokedAt: { $exists: false } },
    { revokedAt: new Date() }
  );
  return res.json({ message: "Logged out" });
};

export const requestPasswordReset = async (req, res) => {
  const payload = resetRequestSchema.parse(req.body);
  const user = await User.findOne({ email: payload.email });
  if (!user) {
    return res.json({ message: "If the account exists, a reset email will be sent" });
  }

  const { token, tokenHash } = generateResetToken();
  const minutes = Number(process.env.RESET_TOKEN_MINUTES || 30);
  const expiresAt = new Date(Date.now() + minutes * 60 * 1000);

  await PasswordResetToken.create({ user: user._id, tokenHash, expiresAt });

  return res.json({
    message: "Password reset token generated",
    resetToken: token
  });
};

export const resetPassword = async (req, res) => {
  const payload = resetSchema.parse(req.body);
  const tokenHash = crypto.createHash("sha256").update(payload.token).digest("hex");
  const stored = await PasswordResetToken.findOne({ tokenHash, usedAt: { $exists: false } });
  if (!stored || stored.expiresAt < new Date()) {
    return res.status(400).json({ message: "Invalid or expired reset token" });
  }

  const user = await User.findById(stored.user);
  if (!user) return res.status(400).json({ message: "Invalid reset token" });

  user.password = payload.password;
  await user.save();
  stored.usedAt = new Date();
  await stored.save();

  return res.json({ message: "Password reset successful" });
};
