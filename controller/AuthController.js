const { UserModel } = require("../model/UserModel")
const dotenv = require("dotenv");
const jwt = require('jsonwebtoken');
const util = require("util")
const promisify = util.promisify
const promisifyJWTSign = promisify(jwt.sign);
const promisifyJWTverify = promisify(jwt.verify);
const cookieParser = require('cookie-parser');
const { sendEmail } = require("../service/EmailSender");
const bcrypt = require("bcryptjs");


const handleSignup = async (req, resp) => {
  try {
    let userObject = req.body;
    userObject.role = "user";
    if (userObject === null) {
      return resp.status(400).json({
        status: "failure",
        message: "please fill all the filed!",
      });
    }
    const existingUser = await UserModel.findOne({
      email: userObject.email,
    });
    if (existingUser) {
      return resp.status(409).json({
        status: "failure",
        message: "Email already registered. Please login.",
      });
    }
    const user = await UserModel.create(userObject);

    try {
      await sendEmail({
        to: user.email,
        subject: "Welcome to ShopSphere!",
        text: `Hello ${user.name}, welcome to ShopSphere!`,
        template: "welcome.ejs",
        data: {
          name: user.name,
          shopUrl: "https://your-shopsphere-domain.com",
          year: new Date().getFullYear(),
        },

      })
      console.log("Welcome email sent successfully");
    } catch (err) {
      console.error("Welcome email failed:", err.message);
    }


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

    if (!user || !(await bcrypt.compare(password, user.password))) {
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
      user: user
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
      message: `user name: ${user.name}`,
        user: {
    _id: user._id,
    name: user.name,
    email: user.email,
  },
    });
  } catch (err) {
    return resp.status(404).json({
      status: "failure",
      message: "internal server error",
      err: err.message
    });
  }
}

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000);
}

const handleForgetPassword = async (req, resp) => {
  try {
    if (!req.body?.email) {
      return resp.status(400).json({
        status: "failure",
        message: "please enter correct email",

      });
    }


    const user = await UserModel.findOne({
      email: req.body.email
    })

    if (!user) {
      return resp.status(404).json({
        status: "failure",
        message: "user not found",
      });
    }

    const otp = generateOTP()

    user.otp = otp
    user.otpExpiry = Date.now() + 1000 * 60 * 10

    await user.save({ validateBeforeSave: false })

    await sendEmail({
      to: user.email,
      subject: "ShopSphere - Password Reset OTP",
      text: `Your OTP is ${otp}. It expires in 10 minutes.`,
      template: "otp.ejs",
      data: {
        name: user.name,
        otp,
        year: new Date().getFullYear(),
      },

    })

    return resp.status(200).json({
      status: "success",
      message: "otp is send successfully",
      otp: otp
    });




  } catch (err) {
    return resp.status(404).json({
      status: "failure",
      message: "internal server error",
      err: err.message
    });
  }
}
const handleResetPassword = async (req, resp) => {
  try {

    const { email, otp, password, confirmPassword } = req.body

    if (!email || !otp || !password || !confirmPassword) {
      return resp.status(400).json({
        status: "failure",
        message: "Please fill in all fields"
      });
    }

    if (password != confirmPassword) {
      return resp.status(400).json({
        status: "failure",
        message: "password and confirmPassword not match"
      });
    }

    const user = await UserModel.findOne({ email })
    if (!user) {
      return resp.status(404).json({
        status: "failure",
        message: "user not found!"
      });
    }
    if (!user.otp) {
      return resp.status(404).json({
        status: "failure",
        message: "otp not found!"
      });
    }
    if (Date.now() > new Date(user.otpExpiry).getTime()) {
      return resp.status(401).json({
        status: "failure",
        message: "OTP expired. Please request a new OTP"
      })
    }

    if (String(user.otp).trim() !== String(otp).trim()) {
      return resp.status(400).json({
        status: "failure",
        message: "OTP is incorrect"
      });
    }


    user.password = password
    user.confirmPassword = confirmPassword
    user.otp = undefined
    user.otpExpiry = undefined
    await user.save()


    return resp.status(200).json({
      status: "success",
      message: "Password reset successfully"
    });

  } catch (err) {
    return resp.status(404).json({
      status: "failure",
      message: "internal server error",
      err: err.message
    });
  }
}
const handleLogout = async (req, resp) => {
  try {
    resp.clearCookie("userInfo")
    return resp.status(200).json({
      status: "success",
      message: "Logout Successfully",

    });
  } catch (err) {
    return resp.status(404).json({
      status: "failure",
      message: "internal server error",
      err: err.message
    });
  }
}


const handleAdminLogin = async (req, resp) => {
  try {
    const { email, password } = req.body;

    const user = await UserModel.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return resp.status(401).json({
        status: "failure",
        message: "Invalid email or password",
      });
    }


    if (user.role !== "admin") {
      return resp.status(403).json({
        status: "failure",
        message: "Access denied. Admin privileges required.",
      });
    }

    const authToken = await promisifyJWTSign(
      { userId: user._id },
      process.env.JWT_SECRET_KEY
    );

    resp.cookie("userInfo", authToken, {
      maxAge: 1000 * 60 * 60 * 24,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return resp.status(200).json({
      status: "success",
      message: "Admin login successful",
      user: user.email,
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
  handleSignup,
  handleLogin,
  handleProfile,
  handleResetPassword,
  handleForgetPassword,
  handleLogout,
  handleAdminLogin
}