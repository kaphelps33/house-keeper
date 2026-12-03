import { addHome, getHomes } from "../controllers/home.controller";

const express = require("express");
const router = express.Router();

router.get("/:username/homes", getHomes);
router.post("/:username/homes", addHome);

export default router;
