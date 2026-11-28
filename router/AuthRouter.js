const express = require("express");
const { handleLogin, handleSignup, handleProtectedRoute, handleProfile, handleResetPassword } = require("../controller/AuthController");

const AuthRouter = express.Router()


AuthRouter
.post("/login", handleLogin)
.post("/signup", handleSignup)
.get("/profile", handleProtectedRoute, handleProfile)
.get("/forgetPassword", handleResetPassword)


module.exports={AuthRouter}