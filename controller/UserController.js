const { UserModel } = require("../model/UserModel");

const handleGetAllUsers = async (req, resp) => {
    try {
        const users = await UserModel.find(
            { role: { $ne: "admin" } } //	Excludes admin accounts
        )
        .select("-password") //Prevents password from being returned
        .sort({ createdAt: -1 });  //Shows newest users first

        return resp.status(200).json({
            status: "success",
            message: "Here is the list of all customers",
            count: users.length,
            users,
        });

    } catch (err) {
        return resp.status(500).json({
            status: "failure",
            message: "Internal server error",
            err: err.message,
        });
    }
};

module.exports = {
    handleGetAllUsers,
};