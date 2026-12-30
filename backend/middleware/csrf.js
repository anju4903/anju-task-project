const crypto = require("crypto");

const csrfCookie = "taskflow_csrf";

function csrfCookieOptions() {
  return {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.COOKIE_SAME_SITE || "lax",
    path: "/"
  };
}

function issueCsrfToken(req, res, next) {
  const existingToken = req.cookies && req.cookies[csrfCookie];
  const token = existingToken || crypto.randomBytes(32).toString("hex");
  if (!existingToken) res.cookie(csrfCookie, token, csrfCookieOptions());
  res.json({ csrfToken: token });
}

function requireCsrf(req, res, next) {
  const cookieToken = req.cookies && req.cookies[csrfCookie];
  const headerToken = req.get("X-CSRF-Token");
  if (
    typeof cookieToken !== "string" ||
    typeof headerToken !== "string" ||
    cookieToken.length !== headerToken.length ||
    !crypto.timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken))
  ) {
    return res.status(403).json({ message: "Invalid CSRF token" });
  }
  next();
}

module.exports = { issueCsrfToken, requireCsrf };
