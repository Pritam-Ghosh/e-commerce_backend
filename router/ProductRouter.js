const express = require("express")
const { handleCreateProduct, handleGetProducts, handleGetSingleProduct, handleGetProductsByCategory } = require("../controller/ProductController")

const productRouter = express.Router()



productRouter
    .post("/createProduct", handleCreateProduct)
    .get("/allProduct", handleGetProducts)
    .get("/product/:id", handleGetSingleProduct)
    .get("/category/:slug", handleGetProductsByCategory)
module.exports = { productRouter }