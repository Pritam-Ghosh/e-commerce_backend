const express = require("express")
const { handleCreateProduct, handleGetProducts, handleGetSingleProduct, handleGetProductsByCategory, handleDeleteProduct, handleUpdateProduct } = require("../controller/ProductController")
const { upload } = require("../middleware/UploadMiddleware")

const productRouter = express.Router()



productRouter
    .post("/createProduct", upload.single("image"), handleCreateProduct)
    .get("/allProduct", handleGetProducts)
    .get("/product/:id", handleGetSingleProduct)
    .get("/category/:slug", handleGetProductsByCategory)
    .delete("/product/:id", handleDeleteProduct)
.patch("/product/:id", upload.single("image"), handleUpdateProduct)

module.exports = { productRouter }