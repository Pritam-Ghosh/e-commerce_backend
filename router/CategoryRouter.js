const express = require("express")
const { handleGetCategories, handleCreateCategory, handleCategories, handleUpdateCategory, handleDeleteCategory } = require("../controller/CategoryController")
const { handleIsAdmin } = require("../middleware/AdminMiddleware")
const { handleProtectedRoute } = require("../middleware/AuthMiddleware")

const categoryRouter = express.Router()



categoryRouter
    .post("/createCategory", handleProtectedRoute, handleIsAdmin, handleCreateCategory)
    .get("/allCategory", handleGetCategories)

    .get("/category/:id", handleCategories)

    .patch("/category/:id", handleProtectedRoute, handleIsAdmin, handleUpdateCategory)

    .delete("/category/:id", handleProtectedRoute, handleIsAdmin, handleDeleteCategory)
module.exports = { categoryRouter }