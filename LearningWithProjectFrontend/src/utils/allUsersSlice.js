import { createSlice } from "@reduxjs/toolkit";

const allUsersSlice = createSlice({
  name: "allUsers",
  initialState: [],
  reducers: {
    setAllUsers: (_, action) => action.payload,
    upsertUserInAllUsers: (state, action) => {
      const user = action.payload;
      if (!user?._id) return state;
      const idx = state.findIndex((item) => String(item._id) === String(user._id));
      if (idx !== -1) {
        state[idx] = {
          ...state[idx],
          ...user,
          connectionStatus: state[idx].connectionStatus || user.connectionStatus || "none",
        };
      } else {
        state.unshift({
          ...user,
          connectionStatus: user.connectionStatus || "none",
        });
      }
    },
    updateUserConnectionStatus: (state, action) => {
      const user = state.find((item) => String(item._id) === String(action.payload.userId));
      if (user) user.connectionStatus = action.payload.status;
    },
    clearAllUsers: () => [],
  },
});

export const {
  setAllUsers,
  upsertUserInAllUsers,
  updateUserConnectionStatus,
  clearAllUsers,
} = allUsersSlice.actions;
export default allUsersSlice.reducer;
