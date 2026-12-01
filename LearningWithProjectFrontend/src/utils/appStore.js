import { combineReducers, configureStore } from '@reduxjs/toolkit'
import userReducer from './userSlice.js'
import feedReducer from './feedSlice.js'
import unreadReducer from "./unreadMessageSlice.js";
import connectionReducer from './connectionSlice.js'
import chatPreviewReducer from "./chatPreviewSlice.js";
import allUsersReducer from "./allUsersSlice.js";
import projectReducer from "./projectSlice.js";
import projectRequestReducer from "./projectRequestSlice.js";
import notificationReducer from "./notificationSlice.js";

const appReducer = combineReducers({
  user: userReducer,
  allUsers: allUsersReducer,
  feed: feedReducer,
  connection: connectionReducer,
  unread: unreadReducer,
  chatPreview: chatPreviewReducer,
  projects: projectReducer,
  projectRequests: projectRequestReducer,
  notifications: notificationReducer,
});

const rootReducer = (state, action) => {
  // Wipe all user-scoped slices on logout or explicit store reset
  if (action.type === "user/removeUser" || action.type === "store/resetAll") {
    state = undefined;
  } else if (
    action.type === "user/addUser" &&
    state?.user?._id &&
    action.payload?._id &&
    String(state.user._id) !== String(action.payload._id)
  ) {
    // Also wipe previous user's state if logging directly into a different account
    state = undefined;
  }
  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
})
