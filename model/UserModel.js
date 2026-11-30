const mongoose = require("mongoose");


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
    maxlength: 20,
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
  otp:{
    type: String
  },
  otpExpiry: {
    type: Date
  }
};

const userSchema = new mongoose.Schema(schemaRules);

userSchema.pre = ("save",  function() {
    this.confirmPassword = undefined
})

const UserModel = mongoose.model("eUser", userSchema);




module.exports = {UserModel}