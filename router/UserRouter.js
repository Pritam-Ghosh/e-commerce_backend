const express = require("express");

const {
    handleGetAllUsers,
} = require("../controller/UserController");
const { handleProtectedRoute } = require("../middleware/AuthMiddleware");
const { handleIsAdmin } = require("../middleware/AdminMiddleware");

const userRouter = express.Router();

userRouter.get(
    "/allUsers",
    handleProtectedRoute,
    handleIsAdmin,
    handleGetAllUsers
);

module.exports = { userRouter };