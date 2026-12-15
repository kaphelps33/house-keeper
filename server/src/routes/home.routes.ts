import type { Router } from "express";
import { addHome, getHome } from "../controllers/home.controller";
import { verifyJWT } from "../services/verify.service";

const express = require("express");
const router: Router = express.Router();

router.get("/home", verifyJWT, getHome);
router.post("/home", verifyJWT, addHome);

module.exports = router;
