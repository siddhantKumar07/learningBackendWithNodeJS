const express = require("express");
const authRouter = express.Router();
const userModel = require("../model/user");
const bcrpt = require("bcrypt");
const multer = require("multer")
const uploadImage = require("../service/storage.service");
const { userAuth,signupAuth} = require("../middleware/auth");

const isProduction =
  process.env.NODE_ENV === "production" ||
  process.env.VERCEL === "1" ||
  Boolean(process.env.RENDER) ||
  process.env.VERCEL_ENV === "production";

const getCookieOptions = (req) => {
  const isSecure = Boolean(
    isProduction ||
      req.secure ||
      req.headers["x-forwarded-proto"] === "https" ||
      (req.headers.origin && req.headers.origin.startsWith("https://"))
  );
  return {
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: isSecure,
    sameSite: isSecure ? "none" : "lax",
  };
};

// for login api we will use json web token to send the user id to the client side in the form of token so that the client can use it to access the protected routes. it generates a token using the user id and the secret key which is stored in the environment variable. the token is then sent to the client side in the form of cookie so that the client can use it to access the protected routes.
authRouter.post("/login", async (req, res) => {
  try {
    const { emailId, password } = req.body;
    const user = await userModel.findOne({ emailId: emailId });
    if (!user) {
      return res.status(401).json({
        message: "invalid Credentials",
      });
    }

    const isMatch = await bcrpt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid Credentials",
      });
    } else {
      const token = user.getJWT();
      res.cookie("token", token, getCookieOptions(req));
      return res.status(200).json({
        message: "login successful",
        token: token,
        user: user,
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
});

const upload = multer({// it will store the image in the memory of the server and will not store it in the disk. it will also limit the size of the image to 5mb.
  storage:multer.memoryStorage(),
      limits:{
        fileSize:5*1024*1024 // 5mb
    }
})
authRouter.post("/signUp", upload.single("image"), signupAuth, async (req, res) => {
  try {
    const data = req.body;
    const image = req.file;
    let photoUrl =
      "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";

    if (image) {
      const result = await uploadImage(image.buffer, image.originalname);
      if (result.error) {
        return res.status(500).json({
          message: result.message,
        });
      }
      photoUrl = result.url;
    }

    const { password } = data;
    const hashedPassword = await bcrpt.hash(password, 10);

    let parsedSkills = [];
    if (Array.isArray(data.skills)) {
      parsedSkills = data.skills;
    } else if (typeof data.skills === "string" && data.skills.trim()) {
      parsedSkills = data.skills.split(",").map((s) => s.trim()).filter(Boolean);
    }

    const user = await userModel.create({
      firstName: data.firstName,
      lastName: data.lastName,
      emailId: data.emailId,
      age: data.age ? Number(data.age) : undefined,
      password: hashedPassword,
      gender: data.gender ? data.gender.toLowerCase() : undefined,
      skills: parsedSkills,
      about: data.about || undefined,
      photoUrl: photoUrl,
    });

    try {
      const { getIO } = require("../utils/socket");
      const io = getIO();
      if (io) {
        io.emit("user:signedUp", {
          user: {
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            photoUrl: user.photoUrl,
            age: user.age,
            gender: user.gender,
            skills: user.skills || [],
            about: user.about,
          },
        });
      }
    } catch (_) {}

    res.status(200).json({
      message: "User created successfully",
      user: user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// for logout
authRouter.post("/logout", (req, res) => {
  try {
    const isSecure = Boolean(
      isProduction ||
        req.secure ||
        req.headers["x-forwarded-proto"] === "https" ||
        (req.headers.origin && req.headers.origin.startsWith("https://"))
    );
    res.clearCookie("token", {
      httpOnly: true,
      secure: isSecure,
      sameSite: isSecure ? "none" : "lax",
    });
    res.status(200).json({
      message: "logout successful",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = authRouter;