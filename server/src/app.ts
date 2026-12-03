import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import type { NextFunction, Request, Response } from "express";
import User from "./models/user.model";
import Home from "./models/home.model";
import bcrypt from "bcryptjs";
import formatDate from "./services/date.service";
import database from "./db/db";
import type { UserModel } from "./models/user.model";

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

app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

// USER ROUTES
app.post("/sign-up", async (req: Request, res: Response) => {
  const {
    name,
    username,
    password
  }: { name: string; username: string; password: string } = req.body;

  // if proper information is not given, abort immediately
  if (!name || !username || !password) {
    return res
      .status(404)
      .json({ error: "Name, Username, and Password are required!" });
  }

  // check if user exists
  const user = User.doesUserExist(username);

  // if user does not exist, add them to the database
  if (!user) {
    // date and time of creation: date_time
    const date = formatDate(new Date());
    const hashedPassword = await bcrypt.hash(password, 10);
    // Add new user to database
    User.createNewUser(name, username, hashedPassword, date);
    console.log("User added to database");
    return res.status(201).json({ message: "user added to database" });
  } else {
    console.log(
      `User with username ${username} already exists! Process aborted`
    );
    return res.status(409).json({ message: "User already exists!" });
  }
});

app.post("/login", async (req: Request, res: Response) => {
  const { username, password } = req.body;

  // if proper information is not given, abort immediately
  if (!username || !password) {
    res.status(400).json({
      message: "username, password required"
    });
  }

  // get user from db with given username
  const user = database
    .prepare("SELECT * FROM User WHERE username = ?;")
    .get(username) as UserModel | undefined;

  // if the user does not exist, alert user
  if (!user) {
    console.log(`Could not find user with name ${username}`);
    res.status(401).json({ message: "username not found" });
  } else {
    const isMatch = await bcrypt.compare(password, user.password_hash);
    // check if passwords match; if not, alert; if so, log in
    if (!isMatch) {
      console.log("Incorrect password");
      res.status(401).json({ message: "incorrect password" });
    } else {
      // jwt access token
      const accessToken = jwt.sign(
        {
          username: user.username
        },
        process.env.JWT_PRIVATE_KEY,
        { expiresIn: "15s" }
      );
      // jwt refresh token
      const refreshToken = jwt.sign(
        { username: user.username },
        process.env.JWT_PRIVATE_KEY,
        { expiresIn: "1d" }
      ) as string;

      User.updateUserRefreshToken(refreshToken, user.user_id);

      res.cookie("jwt", refreshToken, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 1 day
      });

      console.log("All checks passed! User logged in!");
      return res.status(200).json({ message: "success", jwt: { accessToken } });
    }
  }
});

app.get("/refresh", async (req: Request, res: Response) => {
  console.log("refreshing...");
  const cookies = req.cookies;
  if (!cookies?.jwt) {
    return res.status(401);
  }
  const refreshToken = cookies.jwt;
  const foundUser = database
    .prepare("SELECT * FROM User WHERE refresh_token = ?")
    .get(refreshToken) as UserModel;

  if (!foundUser) {
    return res.status(403); // forbidden
  }
  jwt.verify(refreshToken, process.env.JWT_PRIVATE_KEY, (err, decoded) => {
    if (err || foundUser.username !== decoded.username) {
      return res.sendStatus(403);
    }
    const accessToken = jwt.sign(
      { id: decoded.id, username: decoded.username },
      process.env.JWT_PRIVATE_KEY,
      { expiresIn: "10s" }
    );
    res.json({ accessToken });
  });
});

app.get("/logout", async (req: Request, res: Response) => {
  console.log("Logging out...");
  const cookie = req.cookies;
  if (!cookie.jwt) {
    return res.sendStatus(204); // No content
  }
  const refreshToken = cookie.jwt;

  // is refresh token in db
  const foundUser = User.getUserByRefreshToken(refreshToken);

  if (!foundUser) {
    res.clearCookie("jwt", { httpOnly: true, secure: true });
    return res.sendStatus(204);
  }

  // clear users refresh token
  User.updateUserRefreshToken("", foundUser.user_id);

  res.clearCookie("jwt", { httpOnly: true, secure: true });
  res.sendStatus(204);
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
