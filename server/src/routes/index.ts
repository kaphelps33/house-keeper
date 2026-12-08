import type { Router } from "express";

const express = require("express");
const router: Router = express.Router();

const authRoutes = require("./auth.routes");
// const homeRoutes = require("./home.routes");

router.use("/auth", authRoutes);
// router.use("/homes", homeRoutes);

export default router;
