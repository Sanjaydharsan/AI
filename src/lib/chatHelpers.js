// src/lib/chatHelpers.js
import { useChatStore } from "@/store/chatstore";

// Update chat title
export const updateChatTitle = (chatId, newTitle) => {
  useChatStore.getState().updateChatTitle(chatId, newTitle);
};

// Save messages to chat
export const saveMessagesToChat = (chatId, messages) => {
  useChatStore.getState().saveMessagesToChat(chatId, messages);
};
