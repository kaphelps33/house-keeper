import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import type { NextFunction, Request, Response } from "express";
import User from "./models/user.model";
import database from "./db/db";
import router from "./routes";
import formatDate from "./services/date.service";
import Room from "./models/room.model";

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

  jwt.verify(token, process.env.JWT_PRIVATE_KEY, (err: Error, decoded) => {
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
  const existingRoom = database
    .prepare("SELECT * FROM Room WHERE home_id = ? AND name = ?;")
    .get(home, roomName);
  if (existingRoom) {
    return res.sendStatus(409);
  }
  Room.createNewRoom(roomName, home);

  return res.status(200);
});

app.delete("/room/:id", verifyJWT, (req: Request, res: Response) => {
  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({ error: "Invalid item ID" });
  }

  const roomId = parseInt(id, 10);

  database.prepare("DELETE FROM Item WHERE room_id = ?;").run(roomId);

  const result = database
    .prepare("DELETE FROM Room WHERE room_id = ?;")
    .run(roomId);

  if (result.changes === 0) {
    return res.status(404).json({ error: "room not found" });
  }

  return res.sendStatus(204);
});

app.patch("/room/:id", verifyJWT, (req: Request, res: Response) => {
  const { roomName } = req.body;

  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({ error: "Invalid item ID" });
  }

  const roomId = parseInt(id, 10);

  const existingRoom = Room.getRoomById(roomId);
  const duplicate = Room.checkForDuplicateRooms(existingRoom.home_id, roomName);
  if (duplicate) {
    return res.sendStatus(409);
  }
  Room.changeRoomName(roomName, roomId);
  return res.sendStatus(200);
});

interface Item {
  item_id: number;
  name: string;
  date_added: string;
  stock: "high" | "medium" | "low";
  added_by: string;
  room_id: number;
}

app.get("/:id/items", verifyJWT, (req: Request, res: Response) => {
  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({ error: "Invalid item ID" });
  }

  const roomId = parseInt(id, 10);
  const items = database
    .prepare("SELECT * FROM Item WHERE room_id = ?;")
    .all(roomId) as Array<Item>;

  res.status(200).json({ items: items });
});

app.post("/:id/item", verifyJWT, (req: Request, res: Response) => {
  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({ error: "Invalid item ID" });
  }

  const roomId = parseInt(id, 10);
  const added_by = User.getById(parseInt(req.userId!)).username;
  const { name }: { name: string } = req.body;
  // Item is added now
  const date_added = formatDate(new Date());
  const item = database
    .prepare(
      "INSERT INTO Item (name, date_added, added_by, room_id) VALUES (?,?,?,?);"
    )
    .run(name, date_added, added_by, roomId);
  res.status(200).json({ item: item });
});

/**
 * Deletes and item of the users choice.
 */
app.delete("/item/:id", verifyJWT, (req: Request, res: Response) => {
  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({ error: "Invalid item ID" });
  }

  const itemId = parseInt(id, 10);
  const result = database
    .prepare("DELETE FROM Item WHERE item_id = ?;")
    .run(itemId);
  if (result.changes === 0) {
    return res.status(404).json({ error: "item not found" });
  }

  return res.sendStatus(204);
});

/**
 * Changes the stock on the item based on users request.
 * If the user requests to raise an item stock (can only be done if the stock is not high),
 * the client sends 1 to the server. This is added to the current stock to get the new stock.
 * If the user requests to lower an item stock, the client sends -1. This works the same way.
 */
app.patch("/item/:id", verifyJWT, (req: Request, res: Response) => {
  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({ error: "Invalid item ID" });
  }

  const itemId = parseInt(id, 10);

  const { direction }: { direction: string } = req.body;

  // Safety check that item id is a number
  if (!Number.isInteger(itemId)) {
    return res.status(400).json({ error: "invalid item id" });
  }

  // Safety check for right directions: up and down
  if (direction !== "up" && direction !== "down") {
    return res.status(400).json({ error: "invalid stock direction" });
  }

  // Updates an items stock using SQLITEs CASE function
  // Protects against a stock moving out of bounds
  const updatedItem = database
    .prepare(
      `
    UPDATE Item
    SET stock = CASE
      WHEN ? = 'up' AND stock = 'low' THEN 'medium'
      WHEN ? = 'up' AND stock = 'medium' THEN 'high'
      WHEN ? = 'down' AND stock = 'high' THEN 'medium'
      WHEN ? = 'down' AND stock = 'medium' THEN 'low'
      ELSE stock
    END
    WHERE item_id = ?
    RETURNING stock;
    `
    )
    .get(direction, direction, direction, direction, itemId);

  // if no item returns from database, the item does not exist
  if (!updatedItem) {
    return res.status(404).json({ error: "item not found" });
  }

  // success
  return res.status(200).json({ message: "stock updated" });
});
