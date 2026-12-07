import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import type { NextFunction, Request, Response } from "express";
import User from "./models/user.model";
import Home from "./models/home.model";
import database from "./db/db";
import router from "./routes";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

require("dotenv").config();

export const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true
  })
);
app.use(express.json());
app.use(cookieParser());

var jwt = require("jsonwebtoken");

app.use("/", router);

app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

// HOMES ROUTES
app.get("/:username/homes", async (req: Request, res: Response) => {
  const foundUser = User.getByUsername(req.params.username as string);
  if (!foundUser) {
    return res.status(401).json({ error: "no user with that name exists" });
  }
  const home_id = User.getUserHomeById(foundUser.user_id);
  if (home_id === null) {
    return res
      .status(200)
      .json({ message: "no homes found for this user", home: undefined });
  } else {
    return res.status(200).json({ message: "success", home: home_id });
  }
});

app.post("/:username/homes", async (req: Request, res: Response) => {
  const foundUser = User.getByUsername(req.params.username as string);
  if (!foundUser) {
    return res.status(401).json({ error: "no user with that name exists" });
  }
  const { homeName } = req.body;
  if (!homeName) {
    return res.status(404).json({ error: "missing home name" });
  }
  const { home_id } = Home.createNewHome(homeName);

  // update the home_id field in the respective user row
  User.addHome(home_id, foundUser.user_id);

  database
    .prepare("UPDATE User SET home_id = ? WHERE user_id = ?;")
    .run(home_id, foundUser.user_id);

  const verify = database
    .prepare("SELECT home_id FROM User WHERE user_id = ?;")
    .get(foundUser.user_id);

  if (verify != home_id) {
    return res
      .status(200)
      .json({ error: "inserted home id does not match on created!" });
  } else {
    return res.status(200).json({ message: "success", home: home_id });
  }
});

const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) {
    return res.send(401);
  }
  console.log(authHeader);
  const token = authHeader.split(" ")[1];
  jwt.verify(token, process.env.JWT_PRIVATE_KEY, (err, decoded) => {
    if (err) {
      // invalid token
      return res.status(403);
    }
    req.user = decoded.username;
    next();
  });
};
