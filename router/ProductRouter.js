const express = require("express")
const { handleCreateProduct, handleGetProducts, handleGetSingleProduct, handleGetProductsByCategory, handleDeleteProduct, handleUpdateProduct } = require("../controller/ProductController")
const { upload } = require("../middleware/UploadMiddleware")
const { handleIsAdmin } = require("../middleware/AdminMiddleware")
const { handleProtectedRoute } = require("../middleware/AuthMiddleware")

const productRouter = express.Router()

productRouter
    .get("/allProduct", handleGetProducts)
    .get("/product/:id", handleGetSingleProduct)
    .get("/category/:slug", handleGetProductsByCategory)
    .post("/createProduct", handleProtectedRoute, handleIsAdmin, upload.single("image"), handleCreateProduct)
    .patch("/product/:id", handleProtectedRoute, handleIsAdmin, upload.single("image"), handleUpdateProduct)
    .delete("/product/:id", handleProtectedRoute, handleIsAdmin, handleDeleteProduct)

module.exports = { productRouter }