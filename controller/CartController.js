
const { CartModel } = require("../model/CartModel");
const { ProductModel } = require("../model/ProductModel");

const handleGetCart = async (req, res) => {
    try {
        const cart = await CartModel.findOne({
            user: req.userId,
        }).populate("items.product");

        return res.status(200).json({
            status: "success",
            cart: cart || { items: [] },
        });
    } catch (err) {
        return res.status(500).json({
            status: "failure",
            message: "Failed to fetch cart",
            error: err.message,
        });
    }
};

const handleAddToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                status: "failure",
                message: "Invalid product quantity",
            });
        }

        const product = await ProductModel.findById(productId);

        if (!product || !product.isActive) {
            return res.status(404).json({
                status: "failure",
                message: "Product not found",
            });
        }

        let cart = await CartModel.findOne({
            user: req.userId,
        });

        if (!cart) {
            cart = new CartModel({
                user: req.userId,
                items: [],
            });
        }

        const existingItem = cart.items.find(
            (item) => item.product.toString() === productId
        );

        const newQuantity = existingItem
            ? existingItem.quantity + quantity
            : quantity;

        if (newQuantity > product.stock) {
            return res.status(400).json({
                status: "failure",
                message: "Requested quantity exceeds available stock",
            });
        }

        if (existingItem) {
            existingItem.quantity = newQuantity;
        } else {
            cart.items.push({
                product: productId,
                quantity,
            });
        }
        await cart.save();

        await cart.populate("items.product");

        return res.status(200).json({
            status: "success",
            message: "Product added to cart",
            cart,
        });
    } catch (err) {
        return res.status(500).json({
            status: "failure",
            message: "Failed to add product to cart",
            error: err.message,
        });
    }
};

const handleUpdateCartQuantity = async (req, res) => {
    try {
        const { productId } = req.params;
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                status: "failure",
                message: "Quantity must be a positive whole number",
            });
        }

        const product = await ProductModel.findById(productId);

        if (!product || !product.isActive) {
            return res.status(404).json({
                status: "failure",
                message: "Product not found",
            });
        }

        if (quantity > product.stock) {
            return res.status(400).json({
                status: "failure",
                message: "Requested quantity exceeds available stock",
            });
        }

        const cart = await CartModel.findOne({
            user: req.userId,
        });

        if (!cart) {
            return res.status(404).json({
                status: "failure",
                message: "Cart not found",
            });
        }

        const item = cart.items.find(
            (item) => item.product.toString() === productId
        );

        if (!item) {
            return res.status(404).json({
                status: "failure",
                message: "Product not found in cart",
            });
        }

        item.quantity = quantity;

        await cart.save();

        // Populate product details
        await cart.populate("items.product");

        return res.status(200).json({
            status: "success",
            message: "Cart quantity updated",
            cart,
        });
    } catch (err) {
        return res.status(500).json({
            status: "failure",
            message: "Failed to update cart quantity",
            error: err.message,
        });
    }
};


const handleRemoveFromCart = async (req, res) => {
    try {
        const { productId } = req.params;

        const cart = await CartModel.findOne({
            user: req.userId,
        });

        if (!cart) {
            return res.status(404).json({
                status: "failure",
                message: "Cart not found",
            });
        }

        const initialLength = cart.items.length;

        cart.items = cart.items.filter(
            (item) => item.product.toString() !== productId
        );

        if (cart.items.length === initialLength) {
            return res.status(404).json({
                status: "failure",
                message: "Product not found in cart",
            });
        }

        await cart.save();

        return res.status(200).json({
            status: "success",
            message: "Product removed from cart",
            cart,
        });
    } catch (err) {
        return res.status(500).json({
            status: "failure",
            message: "Failed to remove product from cart",
            error: err.message,
        });
    }
};


const handleClearCart = async (req, res) => {
    try {
        const cart = await CartModel.findOne({
            user: req.userId,
        });

        if (!cart) {
            return res.status(200).json({
                status: "success",
                message: "Cart is already empty",
            });
        }

        cart.items = [];

        await cart.save();

        return res.status(200).json({
            status: "success",
            message: "Cart cleared successfully",
            cart,
        });
    } catch (err) {
        return res.status(500).json({
            status: "failure",
            message: "Failed to clear cart",
            error: err.message,
        });
    }
};

module.exports = {
    handleGetCart,
    handleAddToCart,
    handleUpdateCartQuantity,
    handleRemoveFromCart,
    handleClearCart,
};
