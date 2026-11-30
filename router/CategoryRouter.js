const express = require("express")
const { handleGetCategories,handleCreateCategory, handleCategories } = require("../controller/CategoryController")

const categoryRouter = express.Router()



categoryRouter
    .post("/createCategory", handleCreateCategory)
    .get("/allCategory", handleGetCategories)

    .get("/category/:id", handleCategories)
    module.exports = {categoryRouter}