import { UserModel } from "../model/UserModel";




const handleIsAdmin = async (req, resp, next) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                status: "failure",
                message: "Authentication required",
            });
        }


        const user = await UserModel.findById(req.userId).select("role")

        if (!user || user.role != "admin") {
            return res.status(403).json({
                status: "failure",
                message: "Access denied. Admin permission required.",
            });
        }

        next()
    } catch (err) {
return res.status(500).json({
      status: "failure",
      message: "Internal server error",
    });
    }
}


module.exports = {handleIsAdmin}