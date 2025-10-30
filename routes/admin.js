const express = require("express");
const adminRouter = express.Router();

adminRouter.use(express.json());

adminRouter.post("/signup", (req, res) => {
  res.json({ msg: "signup endpoint" });
});

adminRouter.post("/signin", (req, res) => {
  res.json({ msg: "signin endpoint" });
});

adminRouter.post("/create", (req, res) => {
  res.json({ msg: "create endpoint" });
});

adminRouter.delete("/delete", (req, res) => {
  res.json({ msg: "delete endpoint" });
});

adminRouter.patch("/update", (req, res) => {
  res.json({ msg: "update endpoint" });
});

module.exports = {
  adminRouter,
};
