import { verifyAccessToken } from "../auth/token.js";

export function protect(req, res, next) {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer "))
        return res.status(401).json({ error: "Missing access token" });

    try {
        req.user = verifyAccessToken(header.slice(7));
        next();
    } catch {
        res.status(401).json({ error: "Invalid or expired access token" });
    }
}
