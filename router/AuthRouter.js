const express = require("express");
const { handleLogin, handleSignup, handleProfile, handleResetPassword, handleLogout, handleForgetPassword,handleAdminLogin } = require("../controller/AuthController");
const {handleProtectedRoute} = require("../middleware/AuthMiddleware");
const { handleIsAdmin } = require("../middleware/AdminMiddleware");

const AuthRouter = express.Router()


AuthRouter
    .post("/login", handleLogin)
    .post("/signup", handleSignup)
    .get("/profile", handleProtectedRoute, handleProfile)
    .post("/forgetPassword", handleForgetPassword)
    .post("/resetPassword", handleResetPassword)
    .post("/logout", handleLogout)
    .post("/admin/login", handleAdminLogin)
    .get(
    "/admin/verify",
    handleProtectedRoute,
    handleIsAdmin,
    (req, resp) => {
        return resp.status(200).json({
            status: "success",
            message: "Admin verified successfully",
        });
    }
)

module.exports = { AuthRouter }