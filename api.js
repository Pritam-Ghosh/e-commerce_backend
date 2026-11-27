const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const jwt = require('jsonwebtoken');
const util = require("util")
const promisify = util.promisify
const promisifyJWTSign = promisify(jwt.sign);
const promisifyJWTverify = promisify(jwt.verify);
const cookieParser = require('cookie-parser');
const { userInfo } = require("os");



dotenv.config();

const app = express();

const corsConfig = {
  origin: true,
  creadentials: true,
};

app.use(express.json());
app.use(cors(corsConfig));

const url = `mongodb+srv://${process.env.DB_NAME}:${process.env.DB_PASSWORD}@cluster0.woyjlpa.mongodb.net/`;

mongoose.connect(url).then(() => console.log("-----Connected!-----"));

const schemaRules = {
  name: {
    type: String,
    required: [true, "Name is required"],
  },

  email: {
    type: String,
    required: [true, "Email is required"],
  },

  password: {
    type: String,
    required: [true, "Password is required"],
    maxlength: 10,
  },
  confirmPassword: {
    type: String,
    required: ["confirmPassword is require", true],
    validate: [
      function () {
        return (this.password = this.confirmPassword);
      },
      "confrim password shoud be equal to password",
    ],
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },
};

const userSchema = new mongoose.Schema(schemaRules);
const UserModel = mongoose.model("eUser", userSchema);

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
      status: "sucess",
      message: "user create sucessfully",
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
      status: "sucess",
      message: "login sucessfully",
      user: user.email
    });

  } catch (err) {
    return resp.status(401).json({
      message: "need to fill email password",
      err: err.message,
    });
  }
};

const handleProfile = async (req,resp) => {
    try{
if(!req.cookie || !req.cookie.userInfo){
  
}
    }catch(err){

    }
}


app.post("/login", handleLogin);
app.post("/signup", handleSignup);
app.get("/profile", handleProfile);
const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`localhost:${PORT}`);
});

// const handleLogin = async (req,resp) => {
//     try{

//     }catch(err){

//     }
// }
