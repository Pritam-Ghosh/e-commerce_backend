
const express = require("express");
const CartRouter = express.Router();

const {
    handleGetCart,
    handleAddToCart,
    handleUpdateCartQuantity,
    handleRemoveFromCart,
    handleClearCart,
} = require("../controller/CartController");

const { handleProtectedRoute } = require("../middleware/AuthMiddleware");


// CartRouter.use(handleProtectedRoute);

CartRouter.get("/", handleProtectedRoute ,handleGetCart);
CartRouter.post("/items", handleProtectedRoute, handleAddToCart);
CartRouter.patch("/items/:productId",handleProtectedRoute,  handleUpdateCartQuantity);
CartRouter.delete("/items/:productId",handleProtectedRoute, handleRemoveFromCart);
CartRouter.delete("/",handleProtectedRoute, handleClearCart);

module.exports = { CartRouter };
