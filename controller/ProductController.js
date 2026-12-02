const { CategoryModel } = require("../model/CategoryModel");
const { ProductModel } = require("../model/ProductModel");
const { uploadToCloudinary } = require("../service/Cloudinary");


// const handleCreateProduct = async (req, resp) => {
//     try {
//         const productData = req.body;
//         if (!productData || Object.keys(productData).length === 0) {
//             return resp.status(400).json({
//                 status: "failure",
//                 message: "please fill all the filed!",
//             });
//         }
//         const product = await ProductModel.create(productData)

//         return resp.status(201).json({
//             status: "success",
//             message: "product create successfully",
//             product: product,
//         });

//     } catch (err) {
//         return resp.status(500).json({
//             err: err.message,
//         });
//     }
// };




const handleCreateProduct = async (req, resp) => {
    try {
        const { name, description, price, stock, category } = req.body;

        if (!name || !description || price === undefined || stock === undefined || !category) {
            return resp.status(400).json({
                status: "failure",
                message: "Please fill all required fields!",
            });
        }

        if (!req.file) {
            return resp.status(400).json({
                status: "failure",
                message: "Product image is required!",
            });
        }

        // Generate product slug
        const slug = name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");


        const image = await uploadToCloudinary(req.file.buffer);


        const product = await ProductModel.create({
            name,
            slug,
            description,
            price: Number(price),
            stock: Number(stock),
            category,
            images: [
                {
                    url: image.url,
                    publicId: image.publicId,
                },
            ],
        });

        return resp.status(201).json({
            status: "success",
            message: "Product created successfully",
            product,
        });

    } catch (err) {
        console.error("Create Product Error:", err.message);

        return resp.status(500).json({
            status: "failure",
            message: err.message,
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
        const { id } = req.params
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

const handleGetProductsByCategory = async (req, resp) => {
    try {
        const { slug } = req.params
        const category = await CategoryModel.findOne({
            slug: slug,
            isActive: true
        })
        if (!category) {
            return resp.status(404).json({
                status: "failure",
                message: "Category not found",
            });
        }

const products = await ProductModel.find({
    category: category._id,
    isActive: true
}).populate("category", "name")

        return resp.status(200).json({
            status: "success",
            message: "Products fetched successfully",
            category: category,
            count: products.length,
            products: products,
        });

    } catch (err) {
        return resp.status(500).json({
            status: "failure",
            message: "Internal server error",
            err: err.message,
        });
    }
}


const handleUpdateProduct = async (req, resp) => {
    try {
        const { id } = req.params;

        const { name, description, price, stock } = req.body;

        const updateData = {
            name,
            description,
            price: Number(price),
            stock: Number(stock),
        };

        const product = await ProductModel.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!product) {
            return resp.status(404).json({
                status: "failure",
                message: "Product not found",
            });
        }

        return resp.status(200).json({
            status: "success",
            message: "Product updated successfully",
            product,
        });

    } catch (err) {
        return resp.status(500).json({
            status: "failure",
            message: "Internal server error",
            err: err.message,
        });
    }
};

const handleDeleteProduct = async (req, resp) => {
    try {
        const { id } = req.params
        const product = await ProductModel.findByIdAndDelete(id)
        if (!product) {
            return resp.status(404).json({
                status: "failure",
                message: "no product found",

            });
        }
        return resp.status(200).json({
            status: "success",
            message: `product delete`,
            product: product,
        });
    } catch {
        return resp.status(500).json({
            err: err.message,
        });
    }
}




module.exports = {
    handleCreateProduct,
    handleGetProducts,
    handleGetSingleProduct,
    handleGetProductsByCategory,
    handleDeleteProduct,
handleUpdateProduct,

    
}