import type { Request, Response, NextFunction } from "express";

var jwt = require("jsonwebtoken");

export const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.sendStatus(401);
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, process.env.JWT_PRIVATE_KEY, (err, decoded) => {
    if (err) {
      // invalid token
      return res.sendStatus(403);
    }
    if (!decoded || !decoded.id) {
      return res.sendStatus(403);
    }

    req.userId = decoded.id;
    next();
  });
};
