const { UserModel } = require("../model/UserModel")
const dotenv = require("dotenv");
const jwt = require('jsonwebtoken');
const util = require("util")
const promisify = util.promisify
const promisifyJWTSign = promisify(jwt.sign);
const promisifyJWTverify = promisify(jwt.verify);
const cookieParser = require('cookie-parser');


const handleProtectedRoute = async (req, resp, next) => {
  try {

    if (!req.cookies || !req.cookies.userInfo) {
      return resp.status(401).json({
        status: "failure",
        message: "Authentication required. Please log in to access this resource."
      });
    }


    const authToken = await req.cookies.userInfo;
    const unlockToken = await promisifyJWTverify(authToken, process.env.JWT_SECRET_KEY);
    req.userId = unlockToken.userId



    next()
  } catch (err) {
    return resp.status(400).json({
      status: "failure",
      message: "internal server error",
      err: err.message
    });
  }
}


module.exports = {handleProtectedRoute}