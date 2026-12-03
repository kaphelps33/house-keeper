import type { Request, Response } from "express";
import User from "../models/user.model";
import Home from "../models/home.model";

export const getHomes = async (req: Request, res: Response) => {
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
};

export const addHome = async (req: Request, res: Response) => {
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

    User.getUserHomeById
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
};
