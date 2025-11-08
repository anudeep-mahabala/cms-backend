const express = require("express");
const { z } = require("zod");
const bcrypt = require("bcrypt");
const adminRouter = express.Router();
const jwt = require("jsonwebtoken");

const { AdminModel, CourseModel } = require("../db/db");
const { adminAuth, ADMIN_KEY } = require("../authenticate/auth");

adminRouter.use(express.json());

adminRouter.post("/signup", async (req, res) => {
  const require = z.object({
    username: z.string().min(4).max(30),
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
  const parsedrequest = require.safeParse(req.body);
  try {
    if (parsedrequest.success) {
      const hashedPassword = await bcrypt.hash(parsedrequest.data.password, 6);
      if (!hashedPassword)
        throw new Error({
          statusCode: 505,
          msg: "Failed to insert to db!! Try again",
        });
      const response = await AdminModel.create({
        username: parsedrequest.data.username,
        password: hashedPassword,
      });
      if (!response) {
        throw new Error({
          statusCode: 503,
          msg: "Unable to fetch data or connect to the db",
        });
      }
      res
        .status(200)
        .json({ msg: "You have successfully signed Up!!! Please sign in" });
    }
  } catch (error) {
    res.status(error.statusCode).json({ msg: error.msg });
  }
});

adminRouter.post("/signin", async (req, res) => {
  const require = z.object({
    username: z.string().min(4).max(30),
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
  const parsedrequest = require.safeParse(req.body);
  try {
    if (parsedrequest.success) {
      const response = await AdminModel.findOne({
        username: parsedrequest.data.username,
      });
      if (!response)
        throw new Error({ statusCode: 404, msg: "Could not find the user" });
      const passwordMatch = await bcrypt.compare(
        parsedrequest.data.password,
        response.password
      );
      if (!passwordMatch)
        throw new Error({
          statusCode: 404,
          msg: "Wrong Password please give correct credentials",
        });
      console.log(ADMIN_KEY);
      res.status(200).json({
        msg: "Successfully signed in",
        token: jwt.sign({ _id: response._id }, ADMIN_KEY),
      });
    }
  } catch (error) {
    res.status(error.statusCode).json({ msg: error.msg });
  }
});

adminRouter.post("/create", adminAuth, async (req, res) => {
  const adminId = req.adminId;
  const courseDetails = req.body;
  try {
    const response = await AdminModel.updateOne(
      { _id: adminId },
      {
        $addToSet: {
          cources: {
            title: courseDetails.title,
            description: courseDetails.description,
            duration: courseDetails.duration,
            prise: courseDetails.price,
          },
        },
      }
    );
    if (!response)
      throw new Error({
        statusCode: 505,
        msg: "Failed to update the database",
      });
    await CourseModel.create({
      title: courseDetails.title,
      description: courseDetails.description,
      duration: courseDetails.duration,
      price: courseDetails.price,
      adminId: adminId,
    });
    res.status(200).json({ msg: "Successfully added your course" });
  } catch (error) {}
});

adminRouter.delete("/delete", adminAuth, async (req, res) => {
  const adminId = req.adminId;
  const title = req.body.title;
  try {
    const courseResponse = await CourseModel.deleteOne({
      adminId: adminId,
      title: title,
    });
    const adminResponse = await AdminModel.updateOne(
      { _id: adminId },
      { $pull: { cources: { title: title } } }
    );
    if (!courseResponse)
      throw new Error({
        statusCode: 505,
        msg: "Failed to the fetch the data from the db!!!",
      });
    if (!adminResponse)
      throw new Error({
        statusCode: 505,
        msg: "Failed to fetch data from the db!!!",
      });
    res.json({ msg: "Successfully edited the db" });
  } catch (error) {
    res.json({ msg: "ewsdfs" });
  }
});

adminRouter.patch("/update", (req, res) => {
  res.json({ msg: "update endpoint" });
});

module.exports = {
  adminRouter,
};
