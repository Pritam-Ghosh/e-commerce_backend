const {UserModel} = require("../model/UserModel")
const dotenv = require("dotenv");
const jwt = require('jsonwebtoken');
const util = require("util")
const promisify = util.promisify
const promisifyJWTSign = promisify(jwt.sign);
const promisifyJWTverify = promisify(jwt.verify);
const cookieParser = require('cookie-parser');

const handleSignup = async (req, resp) => {
  try {
    let userObject = req.body;
    if (userObject === null) {
      return resp.status(400).json({
        status: "failure",
        message: "please fill all the filed!",
      });
    }

    const user = await UserModel.create(userObject);
    return resp.status(200).json({
      status: "success",
      message: "user create successfully",
      user: user,
    });
  } catch (err) {
    console.log(err.name);
    console.log(err.message);
    console.log(err.errors);
    return resp.status(401).json({
      message: "internal server error",
      err: err.message,
    });
  }
};

const handleLogin = async (req, resp) => {
  try {
    const { email, password } = req.body
    const user = await UserModel.findOne({ email: email })

    if (!user || password != user.password) {
      return resp.status(401).json({
        status: "failure",
        message: "email or password incorrect",
      });
    }

    const authToken = await promisifyJWTSign({ userId: user._id }, process.env.JWT_SECRET_KEY)

    resp.cookie("userInfo", authToken, {
      maxAge: 1000 * 60 * 60 * 24,
      httpOnly: true
    })

    return resp.status(201).json({
      status: "success",
      message: "login successfully",
      user: user.email
    });

  } catch (err) {
    return resp.status(401).json({
      message: "need to fill email password",
      err: err.message,
    });
  }
};

const handleProfile = async (req, resp) => {
  try {
    const id = req.userId
    const user = await UserModel.findById(id)



    if (!user) {
      return resp.status(404).json({
        status: "failure",
        message: "no user found"
      });
    }
    return resp.status(201).json({
      status: "success",
      message: `user name: ${user.name}`
    });
  } catch (err) {
    return resp.status(404).json({
      status: "failure",
      message: "internal server error",
      err: err.message
    });
  }
}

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

const handleResetPassword = async (req, resp) => {
  try {
    const id = req.userId
    const user = await UserModel.findById(id)



    if (!user) {
      return resp.status(404).json({
        status: "failure",
        message: "no user found"
      });
    }
    return resp.status(201).json({
      status: "success",
      message: `user name: ${user.name}`
    });
  } catch (err) {
    return resp.status(404).json({
      status: "failure",
      message: "internal server error",
      err: err.message
    });
  }
}

module.exports={
    handleSignup,
    handleLogin,
    handleProfile,
    handleProtectedRoute,
    handleResetPassword
}