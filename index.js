const express = require("express");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("dotenv").config();

const { userRouter } = require("./routes/user");
const { adminRouter } = require("./routes/admin");

mongoose.connect(process.env.DB_CONNECTION);

const app = express();

app.use("/user", userRouter);
app.use("/admin", adminRouter);

app.listen(3000);
