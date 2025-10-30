const express = require("express");
const { z } = require("zod");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const userRouter = express.Router();

const { adminAuth, USER_KEY } = require("../authenticate/auth");
const { UserModel, CourseModel, PurchaseModel } = require("../db/db");

userRouter.use(express.json());

userRouter.post("/signup", async (req, res) => {
  const requiredUser = z.object({
    username: z.string().max(30),
    email: z.string().min(5).max(30).email(),
    password: z
      .string()
      .min(8)
      .max(30)
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        {
          message:
            "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.",
        }
      ),
  });
  const user = req.body;
  const data = requiredUser.safeParse(user);
  if (!data.success) {
    return res.status(404).json({
      message: "incorrect format",
      error: data.error,
    });
  }
  const hashedPassword = await bcrypt.hash(data.data.password, 6);
  try {
    const response = await UserModel.create({
      username: data.data.username,
      email: data.data.email,
      password: hashedPassword,
    });
    if (!response) {
      throw new Error("Something went wrong while signup");
    } else res.status(200).json({ msg: "Successfully signed Up" });
  } catch (error) {
    res.status(404).json({ msg: error });
  }
});

userRouter.post("/signin", async (req, res) => {
  const requiredUser = z.object({
    username: z.string().max(30),
    password: z
      .string()
      .min(8)
      .max(30)
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        {
          message:
            "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.",
        }
      ),
  });
  const user = req.body;
  const data = requiredUser.safeParse(user);
  if (!data.success) {
    return res.status(400).json({
      message: "incorrect format",
      error: data.error,
    });
  }
  try {
    const response = await UserModel.findOne({
      username: data.data.username,
    });
    if (!response) {
      throw new Error("User not found. Please sign up first.");
    } else {
      const passwordMatch = await bcrypt.compare(
        data.data.password,
        response.password
      );
      console.log(passwordMatch);
      if (passwordMatch) {
        console.log("hell");
        res.status(200).json({
          msg: "Successfully signed Up",
          token: jwt.sign({ _id: response._id }, USER_KEY),
        });
      } else {
        throw new Error("No user found!!! Pleas signup");
      }
    }
  } catch (error) {
    res.status(403).json({ msg: error });
  }
});

userRouter.post("/purchase", adminAuth, async (req, res) => {
  const purchase = req.body;
  try {
    const response = await CourseModel.findOne({ title: purchase.title });
    if (response) {
      await PurchaseModel.create({
        courseId: response._id,
        title: response.title,
        duration: response.duration,
        adminId: response.adminId,
        userId: req.userId,
      });
      await UserModel.updateOne(
        { _id: req.userId },
        {
          $addToSet: {
            cources: { adminId: response.adminId, title: response.title },
          },
        }
      );
      res.status(200).json({ msg: "Successfully purchased course" });
    } else {
      res
        .status(404)
        .json({ msg: "Not found the course you are looking for :(" });
    }
  } catch (error) {
    res.json({ msg: error });
  }
});

userRouter.get("/view", adminAuth, async (req, res) => {
  const userId = req.userId;
  try {
    const response = await UserModel.findOne({ _id: userId });
    if (response) {
      res.status(200).json(response.cources);
    } else {
      throw new Error("Failed to Fetch User");
    }
  } catch (error) {
    res.status(404).json({ msg: error });
  }
});

userRouter.get("/cources", adminAuth, async (req, res) => {
  try {
    const response = await CourseModel.find({});
    if (response) {
      const cources = [];
      response.forEach((item) => {
        cources.push({ title: item.title, adminId: item.adminId });
      });
      res.status(200).json(cources);
    } else {
      throw new Error("Failed to Fetch User");
    }
  } catch (error) {
    res.status(404).json({ msg: error });
  }
});

module.exports = {
  userRouter,
};
