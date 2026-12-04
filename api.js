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
// const { userInfo } = require("os");

dotenv.config();

const app = express();

const corsConfig = {
  origin: true,
  credentials: true,
};

app.use(express.json());
app.use(cors(corsConfig));
app.use(cookieParser());
const url = `mongodb+srv://${process.env.DB_NAME}:${process.env.DB_PASSWORD}@cluster0.woyjlpa.mongodb.net/`;

mongoose.connect(url).then(() => console.log("-----Connected!-----"));


const { AuthRouter } = require("./router/AuthRouter")
const { categoryRouter } = require("./router/CategoryRouter");
const { productRouter } = require("./router/ProductRouter");
const { userRouter } = require("./router/UserRouter");
const { CartRouter } = require("./router/CartRouter");
const { PaymentRouter } = require("./router/PaymentRouter");

app.use("/api/auth", AuthRouter)
app.use("/api/categories", categoryRouter)
app.use("/api/product", productRouter)
app.use("/api/users", userRouter)
app.use("/api/cart", CartRouter);
app.use("/api/payment", PaymentRouter);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`localhost:${PORT}`);
});
