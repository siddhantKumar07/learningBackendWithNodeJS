import { createSlice } from "@reduxjs/toolkit";

const chatPreviewSlice = createSlice({
  name: "chatPreview",
  initialState: {},
  reducers: {
    updateChatPreview: (state, action) => {
      const { senderId, message, attachment, timestamp } = action.payload;

      state[String(senderId)] = {
        message,
        attachment,
        timestamp,
      };
    },
    clearChatPreviewForUser: (state, action) => {
      delete state[String(action.payload)];
    },
    clearChatPreview: () => ({}),
  },
});

export const {
  updateChatPreview,
  clearChatPreviewForUser,
  clearChatPreview,
} = chatPreviewSlice.actions;
export default chatPreviewSlice.reducer;