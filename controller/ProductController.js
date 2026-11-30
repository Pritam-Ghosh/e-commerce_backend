const { ProductModel } = require("../model/ProductModel");


const handleCreateProduct = async (req, resp) => {
    try {
        const productData = req.body;
        if (!productData || Object.keys(productData).length === 0) {
            return resp.status(400).json({
                status: "failure",
                message: "please fill all the filed!",
            });
        }
        const product = await ProductModel.create(productData)

        return resp.status(201).json({
            status: "success",
            message: "product create successfully",
            product: product,
        });

    } catch (err) {
        return resp.status(500).json({
            err: err.message,
        });
    }
};

const handleGetProducts = async (req, resp) => {
    try {

        const productObject = await ProductModel.find()

        if (!productObject.length) {
            return resp.status(404).json({
                status: "failure",
                message: "no product found",

            });
        }

        return resp.status(200).json({
            status: "success",
            message: "here is the list of all product",
            count: productObject.length,
            productObject: productObject,
        });

    } catch (err) {
        return resp.status(500).json({
            err: err.message,
        });
    }
};

const handleGetSingleProduct = async (req, resp) => {
    try {
const {id} = req.params
        const product = await ProductModel.findById(id)

        if (!product) {
            return resp.status(404).json({
                status: "failure",
                message: "no product found",

            });
        }

        return resp.status(200).json({
            status: "success",
            message: `product name ${product.name}`,

            product: product,
        });

    } catch (err) {
        return resp.status(500).json({

            err: err.message,
        });
    }
};



module.exports = {
    handleCreateProduct,
    handleGetProducts,
    handleGetSingleProduct
}