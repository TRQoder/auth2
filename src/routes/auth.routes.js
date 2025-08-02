const express = require("express");
const userModel = require("../model/user.model");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");

const router = express.Router();

//register api

router.post("/register", async (req, res) => {
  const { username, password } = req.body;

  const userAlreadyExist = await userModel.findOne({
    username,
  });

  if (userAlreadyExist) {
    return res.status(409).json({
      message: "Username already exists",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await userModel.create({
    username,
    password: hashedPassword,
  });

  const token = await jwt.sign(
    {
      id: user._id,
    },
    process.env.JWT_SECRET
  );

  res.cookie("token", token);

  res.status(201).json({
    message: "User created successfully",
    user,
  });
});

// /user api
router.get("/user", async (req, res) => {
  const { token } = req.cookies;

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized user",
    });
  }

  try {
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);

    const user = await userModel
      .findOne({
        _id: decoded.id,
      })
      .select("-password");

    res.status(200).json({
      message: "User fetched successfully",
      user,
    });
  } catch (error) {
    res.status(401).json({
      message: "Unauthorized - Invalid or expired token",
    });
  }
});

//logout api
router.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.status(200).json({
    message: "logout successfully",
  });
});

//login api
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (req.cookies.token) {
    return res.status(409).json({
      message: "User already logged in ... please Logout!",
    });
  }

  try {
    const user = await userModel.findOne({
      username,
    });

    if (!user) {
      return res.status(401).json({
        message: "Username not found",
      });
    }

    const validPassword = await bcrypt.compare(password, user.password);

    // const validPassword = password == user.password;
    if (!validPassword) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const token = await jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    res.cookie("token", token);

    res.status(200).json({
      message: "User login successfully",
    });
  } catch (error) {
    console.log(`login error : ${error}`);
    return res.status(500).json({
      message: "server error",
    });
  }
});

//account delete
router.post("/delete", async (req, res) => {
  const { token } = req.cookies;

  const decoded = await jwt.verify(token, process.env.JWT_SECRET);

  const deletedUser = await userModel.findOneAndDelete({
    _id: decoded.id,
  });

  if (!deletedUser) {
    return res.status(401).json({
      message: "please login first",
    });
  }

  res.clearCookie("token");
  res.status(200).json({
    message: "User deleted successfully",
    deletedUser,
  });
});




module.exports = router;
