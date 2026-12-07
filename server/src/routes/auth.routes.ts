import type { Router } from "express";
import { signUp, login, refresh, logout } from "../controllers/auth.controller";

const express = require("express");
const router: Router = express.Router();

// Public routes
router.post("/sign-up", signUp);
router.post("/login", login);
router.get("/refresh", refresh);

// Private routes
// TODO: MAKE THIS ROUTE PROTECTED
router.get("/logout", logout);

module.exports = router;
