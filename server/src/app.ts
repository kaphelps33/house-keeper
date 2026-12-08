import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import type { NextFunction, Request, Response } from "express";
import User from "./models/user.model";
import Home from "./models/home.model";
import database from "./db/db";
import router from "./routes";
import formatDate from "./services/date.service";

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

const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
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

app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

// HOMES ROUTES
app.get("/home", verifyJWT, async (req: Request, res: Response) => {
  const home_id = User.getUserHomeById(parseInt(req.userId!));
  if (home_id === null) {
    return res
      .status(200)
      .json({ message: "no homes found for this user", home: null });
  }
  return res.status(200).json({ message: "success", home: home_id });
});

app.post("/home", verifyJWT, async (req: Request, res: Response) => {
  const { homeName } = req.body;
  if (!homeName) {
    return res.status(404).json({ error: "missing home name" });
  }
  const { home_id } = Home.createNewHome(homeName);

  // update the home_id field in the respective user row
  User.addHome(home_id, parseInt(req.userId!));

  const verify = database
    .prepare("SELECT home_id FROM User WHERE user_id = ?;")
    .get(req.userId);

  if (verify != home_id) {
    return res
      .status(200)
      .json({ error: "inserted home id does not match on created!" });
  } else {
    return res.status(200).json({ message: "success", home: home_id });
  }
});

interface Room {
  room_id: number;
  name: string;
  date_created: string;
  home_id: number;
}

app.get("/room", verifyJWT, (req: Request, res: Response) => {
  const home = User.getUserHomeById(parseInt(req.userId!));
  const rooms = database
    .prepare("SELECT * FROM Room WHERE home_id = ?;")
    .all(home) as [Room];
  return res.status(200).json({ rooms: rooms });
});

app.post("/room", verifyJWT, (req: Request, res: Response) => {
  const home = User.getUserHomeById(parseInt(req.userId!));
  const { roomName } = req.body;

  if (!roomName) {
    return res.status(404).json({ error: "missing room name" });
  }

  database
    .prepare("INSERT INTO Room (name, date_created, home_id) VALUES (?, ?, ?);")
    .run(roomName, formatDate(new Date()), home);

  return res.status(200);
});
