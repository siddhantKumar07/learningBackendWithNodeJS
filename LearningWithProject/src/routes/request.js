const express = require("express");
const { userAuth } = require("../middleware/auth");
const ConnectionRequestModel = require("../model/connectionRequest");
const userModel = require("../model/user");
const Notification = require("../model/notification");
const checkRequest = require("../middleware/checkRequest");
const { getIO } = require("../utils/socket");
const requestRouter = express.Router();

const emitToUser = (userId, event, payload) => {
  try {
    const io = getIO();
    if (io) {
      io.to(String(userId)).emit(event, payload);
    }
  } catch (_) {}
};

requestRouter.post(
  "/request/send/:status/:receiverId",
  userAuth,
  checkRequest,
  async (req, res) => {
    try {
      const senderId = req.user._id;
      const receiverId = req.params.receiverId;
      const status = req.params.status;
      const recieverData = req.recieverData
      const data = await ConnectionRequestModel.create({
        senderId: senderId,
        receiverId: receiverId,
        status: status,
      });
       
       if(status === "interested"){
        const senderName = `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim() || "Someone";
        let populatedNotification = null;
        try {
          const notifDoc = await Notification.create({
            recipient: receiverId,
            sender: senderId,
            type: "CONNECTION_REQUEST",
            message: `${senderName} sent you a connection request`,
          });
          populatedNotification = {
            ...notifDoc.toObject(),
            sender: {
              _id: req.user._id,
              firstName: req.user.firstName,
              lastName: req.user.lastName,
              photoUrl: req.user.photoUrl,
            },
          };
        } catch (notifErr) {
          console.error("Failed to create connection request notification:", notifErr.message);
        }

        emitToUser(receiverId, "connection:requestReceived", {
          notification: populatedNotification,
          requestId: String(data._id),
          senderId: String(senderId),
          senderName,
          senderPhotoUrl: req.user.photoUrl || "",
        });

        return res.status(200).json({
          message: `you send the request to ${recieverData.firstName} ${recieverData.lastName} successfully`,
          data: data,
        });
       }else{
          return res.status(200).json({
        message: `you ignored the request from ${recieverData.firstName} ${recieverData.lastName} successfully`,
        data: data,
      });
       }

    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message: "a connection request already exists between these users",
        });
      }

      res.status(500).json({
        message: error.message,
      });
    }
  },
);

requestRouter.post(
  "/request/review/:status/:requestId",
  userAuth,
 async (req, res) => {
    try {
      const loggedInUser = req.user;
      const { requestId, status } = req.params;
      const allowedStatus = ["accepted", "rejected"];

      if (!allowedStatus.includes(status)){
        return res.status(400).json({
          message: `${status} is not allowed status`,
        })
      }

      const connectionRequest = await ConnectionRequestModel.findOne({
          _id: requestId,
          receiverId: loggedInUser._id,
             status: "interested",
      }).populate("senderId", "firstName lastName photoUrl age gender skills about");
      if(!connectionRequest){
        return res.status(404).json({
          message: "request not found",
        })
      }
      connectionRequest.status = status;
      await connectionRequest.save();

      const senderDoc = connectionRequest.senderId;
      const senderIdStr = String(senderDoc?._id || senderDoc);

      if (status === "accepted") {
        const accepterName =
          `${loggedInUser.firstName || ""} ${loggedInUser.lastName || ""}`.trim() || "Someone";
        const accepterUser = {
          _id: loggedInUser._id,
          firstName: loggedInUser.firstName,
          lastName: loggedInUser.lastName,
          photoUrl: loggedInUser.photoUrl,
          age: loggedInUser.age,
          gender: loggedInUser.gender,
          skills: loggedInUser.skills || [],
          about: loggedInUser.about,
        };
        let populatedNotification = null;
        try {
          const notifDoc = await Notification.create({
            recipient: senderIdStr,
            sender: loggedInUser._id,
            type: "CONNECTION_ACCEPTED",
            message: `${accepterName} accepted your connection request`,
          });
          populatedNotification = {
            ...notifDoc.toObject(),
            sender: {
              _id: loggedInUser._id,
              firstName: loggedInUser.firstName,
              lastName: loggedInUser.lastName,
              photoUrl: loggedInUser.photoUrl,
            },
          };
        } catch (notifErr) {
          console.error("Failed to create connection accepted notification:", notifErr.message);
        }

        emitToUser(senderIdStr, "connection:requestAccepted", {
          notification: populatedNotification,
          requestId: String(connectionRequest._id),
          accepterId: String(loggedInUser._id),
          accepterName,
          accepterPhotoUrl: loggedInUser.photoUrl || "",
          accepterUser,
        });

        emitToUser(loggedInUser._id, "connection:added", {
          user: senderDoc,
        });
      }

      res.status(200).json({
        message: `request ${status} successfully`,
        data: connectionRequest,
        acceptedUser: status === "accepted" ? senderDoc : null,
      });




    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  },
);

module.exports = requestRouter;
