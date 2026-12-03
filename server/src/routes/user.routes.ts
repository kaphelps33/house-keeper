import { signUp, login, refresh, logout } from "../controllers/user.controller";

const express = require("express");
const router = express.Router();

// Public routes
router.post("/sign-up", signUp);
router.post("/login", login);
router.get("/refresh", refresh);

// Private routes
// TODO: MAKE THIS ROUTE PROTECTED
router.get("/logout", logout);

export default router;
