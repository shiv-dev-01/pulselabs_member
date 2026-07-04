import { useState, useEffect, useRef, useCallback } from "react";
import {
  sendChatMessage,
  getChatMessages,
  sendFileMessage,
  generateChatToken,
  configureChatApi,
} from "../services/api";
import type { Message } from "../types";
import { storage } from "../utils/storage";
// import {
//   sendWebhook,
//   sendDoctorMessageReadWebhook,
// } from "../services/api/webhook";

interface UseChatProps {
  productCategory?: string;
  orderId?: string;
}

export function useChat({ productCategory, orderId }: UseChatProps = {}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastDoctorMessageTimestampRef = useRef<string | null>(null);

  // Fetch messages function with webhook detection
  const fetchMessages = useCallback(async () => {
    try {
      const chatMessages = await getChatMessages();
      const mappedMessages = chatMessages.map((msg) => ({
        id: msg.id,
        content: msg.content,
        sender: msg.sender,
        timestamp: msg.timestamp,
        files: msg.files,
      }));

      // Get fresh user data and orderId
      const currentUserData = storage.getUserData();
      const currentOrderId = orderId;

      // Detect new doctor messages and call webhook
      if (currentOrderId && currentUserData?.email) {
        const doctorMessages = mappedMessages.filter(
          (msg) => msg.sender === "doctor",
        );

        if (doctorMessages.length > 0) {
          // Sort by timestamp to get the latest doctor message
          const sortedDoctorMessages = [...doctorMessages].sort(
            (a, b) =>
              new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
          );
          const latestDoctorMessage = sortedDoctorMessages[0];

          console.log(
            "Latest doctor message timestamp:",
            latestDoctorMessage.timestamp,
          );
          console.log(
            "Last tracked timestamp:",
            lastDoctorMessageTimestampRef.current,
          );
          console.log("OrderId:", currentOrderId);
          console.log("Email:", currentUserData.email);

          // Check if this is a new doctor message (different from last known timestamp)
          const isNewMessage =
            lastDoctorMessageTimestampRef.current === null ||
            latestDoctorMessage.timestamp !==
              lastDoctorMessageTimestampRef.current;

          console.log("=== WEBHOOK DECISION LOGIC ===");
          console.log("Is new message?", isNewMessage);
          console.log("Last tracked:", lastDoctorMessageTimestampRef.current);
          console.log("Current timestamp:", latestDoctorMessage.timestamp);
          console.log("OrderId present?", !!currentOrderId);
          console.log("Email present?", !!currentUserData?.email);

          if (isNewMessage && currentOrderId && currentUserData?.email) {
            // This is a new doctor message or first time detecting - call webhook
            console.log("=== CALLING WEBHOOK ===");
            console.log("Doctor message detected! Calling webhook...");
            console.log(
              "Is first time?",
              lastDoctorMessageTimestampRef.current === null,
            );
            console.log("Webhook parameters:", {
              orderId: currentOrderId,
              timestamp: latestDoctorMessage.timestamp,
              email: currentUserData.email,
            });

            // Verify function exists
            // if (typeof sendDoctorMessageReadWebhook !== "function") {
            //   console.error(
            //     "ERROR: sendDoctorMessageReadWebhook is not a function!"
            //   );
            //   console.error("Type:", typeof sendDoctorMessageReadWebhook);
            // } else {
            //   // Call webhook - fire and forget but with error handling
            //   console.log("Calling sendDoctorMessageReadWebhook now...");
            //   sendDoctorMessageReadWebhook(
            //     currentOrderId,
            //     latestDoctorMessage.timestamp,
            //     currentUserData.email
            //   )
            //     .then(() => {
            //       console.log("=== WEBHOOK SUCCESS (from promise) ===");
            //     })
            //     .catch((webhookError) => {
            //       console.error("=== WEBHOOK ERROR (from promise) ===");
            //       console.error("Error calling webhook:", webhookError);
            //       console.error("Error type:", typeof webhookError);
            //       console.error("Error details:", webhookError);
            //     });
            // }

            // Update the ref to track the latest doctor message timestamp
            lastDoctorMessageTimestampRef.current =
              latestDoctorMessage.timestamp;
          } else {
            console.log("=== SKIPPING WEBHOOK ===");
            console.log("Reason:", {
              isNewMessage,
              hasOrderId: !!currentOrderId,
              hasEmail: !!currentUserData?.email,
            });
          }
        }
      } else {
        console.log("Webhook conditions not met:", {
          hasOrderId: !!currentOrderId,
          hasEmail: !!currentUserData?.email,
        });
      }

      setMessages(mappedMessages);
      setError(null);
    } catch (error: any) {
      console.error("Failed to fetch messages:", error);
      setError(error.message || "Failed to load messages");
    }
  }, [orderId]);

  // Initialize chat with token
  useEffect(() => {
    const initializeChat = async () => {
      const currentUserData = storage.getUserData();
      if (!productCategory || !currentUserData?.email) return;

      try {
        setIsLoading(true);
        setError(null);

        // Reset the timestamp ref when re-initializing
        lastDoctorMessageTimestampRef.current = null;

        // Generate new token for each chat initialization
        const tokenResponse = await generateChatToken(
          currentUserData.email,
          productCategory,
        );

        console.log("Token response:", tokenResponse?.data);
        console.log("Patient ID:", tokenResponse?.patientId);

        const token = tokenResponse?.data;
        const patientId = tokenResponse?.patientId;

        if (token) {
          storage.setAuthToken(token);
          configureChatApi(token);
        }

        if (patientId) {
          storage.setPatientId(patientId);
        }

        // Send webhook when chat opens
        // sendWebhook("msg_opened");

        // Initial message fetch
        await fetchMessages();
      } catch (error: any) {
        console.error("Failed to initialize chat:", error);
        setError(error.message || "Failed to initialize chat");
      } finally {
        setIsLoading(false);
      }
    };

    initializeChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productCategory]); // Re-initialize when product category changes

  // Poll for new messages every 5 seconds
  useEffect(() => {
    const authToken = storage.getAuthToken();
    if (!authToken || !productCategory) return;

    console.log("Starting message polling...");
    const intervalId = setInterval(() => {
      fetchMessages();
    }, 5000); // Poll every 5 seconds

    return () => {
      console.log("Stopping message polling...");
      clearInterval(intervalId);
    };
  }, [productCategory, orderId, fetchMessages]);

  const sendMessage = async (message: { type: "text"; content: string }) => {
    const authToken = storage.getAuthToken();
    if (!authToken) {
      setError("Chat not initialized");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Add user message to UI immediately
      const userMessage: Message = {
        id: Date.now().toString(),
        content: message.content,
        sender: "user",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);

      // Send to API
      await sendChatMessage(message.content);

      // Send webhook on message send success
      // sendWebhook("msg_replied");

      // Refresh messages
      await fetchMessages();
    } catch (error: any) {
      setError(error.message || "Failed to send message");
      console.error("Failed to send message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    const authToken = storage.getAuthToken();
    if (!authToken) {
      setError("Chat not initialized");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Send message with file using send_patient_message API
      await sendFileMessage(file);

      // Refresh messages
      await fetchMessages();
    } catch (error: any) {
      setError(error.message || "Failed to upload file");
      console.error("Failed to upload file:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    messages,
    sendMessage,
    handleFileUpload,
    isLoading,
    error,
  };
}
