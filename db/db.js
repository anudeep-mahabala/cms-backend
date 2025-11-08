const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const ObjectId = Schema.ObjectId;

const user = new Schema({
  username: String,
  email: String,
  password: String,
  cources: Array,
});

const admin = new Schema({
  username: String,
  password: String,
  cources: Array,
});

const course = new Schema({
  title: String,
  description: String,
  duration: String,
  price: Number,
  adminId: ObjectId,
});

const purchase = new Schema({
  courseId: ObjectId,
  title: String,
  duration: String,
  adminId: ObjectId,
  userId: ObjectId,
});

const UserModel = mongoose.model("user", user);
const AdminModel = mongoose.model("admin", admin);
const CourseModel = mongoose.model("cource", course);
const PurchaseModel = mongoose.model("purchase", purchase);

module.exports = {
  UserModel,
  AdminModel,
  CourseModel,
  PurchaseModel,
};
