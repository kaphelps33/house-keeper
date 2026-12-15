import type { Request, Response } from "express";
import User from "../models/user.model";
import Home from "../models/home.model";

export const getHome = async (req: Request, res: Response) => {
  const home_id = User.getUserHomeById(parseInt(req.userId!));
  if (home_id === null) {
    return res
      .status(200)
      .json({ message: "no homes found for this user", home: null });
  }
  return res.status(200).json({ message: "success", home: home_id });
};

export const addHome = async (req: Request, res: Response) => {
  const { homeName } = req.body;
  if (!homeName) {
    return res.status(404).json({ error: "missing home name" });
  }
  const { home_id } = Home.createNewHome(homeName);

  // update the home_id field in the respective user row
  User.addHome(home_id, parseInt(req.userId!));

  return res.status(200).json({ message: "success", home: home_id });
};
