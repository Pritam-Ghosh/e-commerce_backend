
const mongoose = require("mongoose");

const CartSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "eUser",
            required: true,
            unique: true,
        },

        items: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: true,
                },

                quantity: {
                    type: Number,
                    required: true,
                    default: 1,
                    min: [1, "Quantity must be at least 1"],
                    validate: {
                        validator: Number.isInteger,
                        message: "Quantity must be a whole number",
                    },
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

const CartModel = mongoose.model("Cart", CartSchema);

module.exports = { CartModel };
