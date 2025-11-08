const jwt = require("jsonwebtoken");
require("dotenv").config();
const ADMIN_KEY = process.env.ADMIN_SECRET_KEY;
const USER_KEY = process.env.USER_SECRET_KEY;

const { UserModel, AdminModel } = require("../db/db");

async function adminAuth(req, res, next) {
  const url = req.originalUrl;
  const token = req.headers.token;
  const urlArray = url.split("/");
  const adminFlag = urlArray.includes("admin") ? 1 : 0;
  console.log(ADMIN_KEY, url);
  if (adminFlag) {
    console.log("you reahed");
    const decoded = jwt.verify(token, ADMIN_KEY);
    try {
      const response = await AdminModel({ _id: decoded._id });
      if (response) {
        req.adminId = decoded._id;
        req.user = "admin";
        next();
      } else {
        throw new Error("Wrong Credentials");
      }
    } catch (error) {
      res.status(401).json({ msg: error });
    }
  } else {
    const decoded = jwt.verify(token, USER_KEY);
    try {
      const response = await UserModel({ _id: decoded._id });
      if (response) {
        req.userId = decoded._id;
        req.user = "user";
        next();
      } else {
        throw new Error("Wrong Credentials");
      }
    } catch (error) {
      res.status(401).json({ msg: error });
    }
  }
}

module.exports = { adminAuth, ADMIN_KEY, USER_KEY };
