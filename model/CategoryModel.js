
const mongoose = require("mongoose");

const CategorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            unique: true,
        },

        slug: {
            type: String,
            required: [true, "Category slug is required"],
            lowercase: true,
            trim: true,
            unique: true,
        },

        description: {
            type: String,
            trim: true,
            default: "",
        },

        image: {
            url: {
                type: String,
                default: "",
            },
            publicId: {
                type: String,
                default: "",
            },
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

const CategoryModel = mongoose.model("Category", CategorySchema);

module.exports = { CategoryModel };
