const express = require("express");
const router = express.Router();

const userRoutes = require("./user.routes");
// const homeRoutes = require("./home.routes");

router.use("/user", userRoutes);
// router.use("/homes", homeRoutes);

export default router;
