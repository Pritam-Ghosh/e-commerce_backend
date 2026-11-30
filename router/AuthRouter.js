const express = require("express");
const { handleLogin, handleSignup, handleProfile, handleResetPassword, handleLogout, handleForgetPassword } = require("../controller/AuthController");
const {handleProtectedRoute} = require("../middleware/AuthMiddleware");
const AuthRouter = express.Router()


AuthRouter
    .post("/login", handleLogin)
    .post("/signup", handleSignup)
    .get("/profile", handleProtectedRoute, handleProfile)
    .post("/forgetPassword", handleForgetPassword)
    .post("/resetPassword", handleResetPassword)
    .post("/logout", handleLogout)

module.exports = { AuthRouter }