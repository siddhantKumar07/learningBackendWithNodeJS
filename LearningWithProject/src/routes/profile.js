const express = require("express");
const { userAuth } = require("../middleware/auth");
const { checkChanges, validatePassword } = require("../utils/validation");
const userModel = require("../model/user");
const bcrypt = require("bcrypt");
const multer = require("multer");
const uploadImage = require("../service/storage.service");
const profileRouter = express.Router();

profileRouter.get("/profile/view", userAuth, async (req, res) => {
  const user = req.user;
  res.status(200).json({
    message: "user fetched successfully",
    user: user,
  });
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5mb
  },
});

profileRouter.patch(
  "/profile/edit",
  upload.single("image"),
  userAuth,
  async (req, res) => {
    try {
      const loggedInUser = req.user;
      const data = req.body;
      const image = req.file;

      checkChanges(data); // it will check whether the data is allowed to update or not if not then it will throw an error

      // Clean update fields: only update fields that have actual values or non-empty strings
      const updateFields = {};

      if (data.age !== undefined && data.age !== null && data.age !== "") {
        const parsedAge = Number(data.age);
        if (!isNaN(parsedAge)) updateFields.age = parsedAge;
      }
      if (data.gender !== undefined && data.gender !== null && data.gender.trim() !== "") {
        updateFields.gender = data.gender.trim().toLowerCase();
      }
      if (data.about !== undefined && data.about !== null) {
        updateFields.about = data.about;
      }
      if (data.skills !== undefined) {
        let skillsArr = [];
        if (Array.isArray(data.skills)) {
          skillsArr = data.skills;
        } else if (typeof data.skills === "string") {
          skillsArr = data.skills.split(",").map((s) => s.trim()).filter(Boolean);
        }
        updateFields.skills = skillsArr;
      }

      if (image) {
        const result = await uploadImage(image.buffer, image.originalname);
        if (result.error) {
          return res.status(500).json({
            message: result.message,
          });
        }
        updateFields.photoUrl = result.url;
      }

      const updatedUser = await userModel.findByIdAndUpdate(
        loggedInUser._id,
        { $set: updateFields },
        { new: true, runValidators: true },
      );
      const {
        _id,
        firstName,
        lastName,
        age,
        gender,
        photoUrl,
        about,
        skills = [],
      } = updatedUser;

      try {
        const { getIO } = require("../utils/socket");
        const io = getIO();
        if (io) {
          io.emit("user:profileUpdated", {
            user: {
              _id,
              firstName,
              lastName,
              age,
              gender,
              photoUrl,
              about,
              skills,
            },
          });
        }
      } catch (_) {}

      res.status(200).json({
        message: `${updatedUser.firstName} ${updatedUser.lastName}, your profile has been updated successfully`,
        updatedUser: {
          firstName,
          lastName,
          age,
          gender,
          photoUrl,
          about,
          skills,
        },
      });
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  },
);

profileRouter.delete("/profile/delete", userAuth, async (req, res) => {
  try {
    const user = req.user;
    await userModel.findByIdAndDelete(user._id);

    res.status(200).json({
      message: "user deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

profileRouter.post("/profile/updatePassword", userAuth, async (req, res) => {
  try {
    const user = req.user;
    const { oldPassword } = req.body;
    const { newPassword } = req.body;

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "old password is incorrect",
      });
    } else {
      if (validatePassword(newPassword)) {
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        const updatedUser = await userModel.findByIdAndUpdate(
          user._id,
          { password: hashedNewPassword },
          { new: true, runValidators: true },
        );

        return res.status(200).json({
          message: `${updatedUser.firstName} ${updatedUser.lastName}, your password has been updated successfully`,
        });
      }
    }
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});
module.exports = profileRouter;
