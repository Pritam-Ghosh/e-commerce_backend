const express = require("express")
const { handleCreateProduct,handleGetProducts,handleGetSingleProduct} = require("../controller/ProductController")

const productRouter = express.Router()



productRouter
    .post("/createProduct", handleCreateProduct)
    .get("/allProduct", handleGetProducts)

    .get("/product/:id", handleGetSingleProduct)

    module.exports = {productRouter}