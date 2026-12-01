import { createSlice } from "@reduxjs/toolkit";

const connectionSlice = createSlice({
  name: "connection",
  initialState: [],
  reducers: {
    addConnection: (state, action) => {
      return action.payload;
    },
    upsertConnection: (state, action) => {
      const user = action.payload;
      if (!user?._id) return state;
      const idx = state.findIndex((u) => String(u._id) === String(user._id));
      if (idx !== -1) {
        state[idx] = { ...state[idx], ...user };
      } else {
        state.unshift(user);
      }
    },
    removeConnection: (state, action) => {
      return state.filter((user) => String(user._id) !== String(action.payload));
    },
    clearConnections: () => [],
  },
});

export const {
  addConnection,
  upsertConnection,
  removeConnection,
  clearConnections,
} = connectionSlice.actions;
export default connectionSlice.reducer;