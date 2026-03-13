import { ZodError } from "zod";

export const notFound = (req, res, next) => {
  res.status(404);
  return next(new Error(`Not Found: ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Validation failed",
      details: err.errors
    });
  }

  const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  res.status(status).json({
    message: err.message || "Server Error",
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack
  });
};
