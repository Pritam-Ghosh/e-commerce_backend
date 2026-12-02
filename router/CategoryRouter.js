const express = require("express")
const { handleGetCategories, handleCreateCategory, handleCategories, handleUpdateCategory, handleDeleteCategory } = require("../controller/CategoryController")

const categoryRouter = express.Router()



categoryRouter
    .post("/createCategory", handleCreateCategory)
    .get("/allCategory", handleGetCategories)

    .get("/category/:id", handleCategories)

    .patch("/category/:id", handleUpdateCategory)

    .delete("/category/:id", handleDeleteCategory)
module.exports = { categoryRouter }