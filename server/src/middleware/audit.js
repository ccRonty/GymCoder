import { AuditLog } from "../models/AuditLog.js";

export const audit = (action, entity) => {
  return async (req, res, next) => {
    res.on("finish", async () => {
      if (res.statusCode >= 400) return;
      try {
        await AuditLog.create({
          actor: req.user?.id,
          action,
          entity,
          entityId: res.locals?.entityId,
          method: req.method,
          path: req.originalUrl,
          ip: req.ip,
          userAgent: req.headers["user-agent"],
          metadata: res.locals?.metadata
        });
      } catch {
        // ignore audit errors
      }
    });
    next();
  };
};
