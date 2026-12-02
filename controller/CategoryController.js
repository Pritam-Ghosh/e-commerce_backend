const { CategoryModel } = require("../model/CategoryModel");

const handleCreateCategory = async (req, resp) => {
    try {
        const categoryData = req.body;
        if (!categoryData || Object.keys(categoryData).length === 0) {
            return resp.status(400).json({
                status: "failure",
                message: "please fill all the filed!",
            });
        }
        const category = await CategoryModel.create(categoryData)

        return resp.status(201).json({
            status: "success",
            message: "category create successfully",
            category: category,
        });

    } catch (err) {
        return resp.status(500).json({
            message: "need to fill email password",
            err: err.message,
        });
    }
};

const handleGetCategories = async (req, resp) => {
    try {

        const categories = await CategoryModel.find()

        if (!categories.length) {
            return resp.status(404).json({
                status: "failure",
                message: "no category found",

            });
        }

        return resp.status(200).json({
            status: "success",
            message: "here is the list of all categories",
            count: categories.length,
            categories: categories,
        });

    } catch (err) {
        return resp.status(500).json({
            message: "need to fill email password",
            err: err.message,
        });
    }
};

const handleCategories = async (req, resp) => {
    try {
        const { id } = req.params
        const category = await CategoryModel.findById(id)

        if (!category) {
            return resp.status(404).json({
                status: "failure",
                message: "no category found",

            });
        }

        return resp.status(200).json({
            status: "success",
            message: `category name ${category.name}`,

            category: category,
        });

    } catch (err) {
        return resp.status(500).json({
            message: "need to fill email password",
            err: err.message,
        });
    }
};

const handleUpdateCategory = async (req, resp) => {
    try {
        const { id } = req.params
        const categoryData = req.body;
        if (!id) {
            return resp.status(404).json({
                status: "failure",
                message: "no category found",

            });
        }
        const category = await CategoryModel.findByIdAndUpdate(id, categoryData,{
                new: true,
                runValidators: true,
            })
        if (!category) {
            return resp.status(404).json({
                status: "failure",
                message: "Category not found",
            });
        }

        return resp.status(200).json({
            status: "success",
            message: `category name ${category.name} updated successfully`,

            category: category,
        });

    } catch (err) {
        return resp.status(500).json({
            message: "need to fill email password",
            err: err.message,
        });
    }
};


const handleDeleteCategory = async (req, resp) => {
    try {
        const { id } = req.params
        
        if (!id) {
            return resp.status(404).json({
                status: "failure",
                message: "no category found",
                
            });
        }
        const category = await CategoryModel.findByIdAndDelete(id)
        if (!category) {
            return resp.status(404).json({
                status: "failure",
                message: "Category not found",
            });
        }
        return resp.status(200).json({
            status: "success",
            message: `category delete ${category.name}`,

            category: category,
        });

    } catch (err) {
        return resp.status(500).json({
            message: "need to fill email password",
            err: err.message,
        });
    }
};

module.exports = {
    handleCreateCategory,
    handleGetCategories,
    handleCategories,
    handleUpdateCategory,
handleDeleteCategory 
}