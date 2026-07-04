import axios from "axios";
import type { ChatMessage } from "../../types/chat";
import { chatApi } from "./config";
import { storage } from "../../utils/storage";
import { api, api2, api3 } from "./config";

// Generate chat token based on product category
export const generateChatToken = async (
  email: string,
  category: string,
): Promise<{ data: string; patientId: string }> => {
  try {
    const response = await api.post("/get_tokens", {
      email: email,
      is_cat: category,
    });

    if (response.data.status === 1 && response.data.data) {
      return {
        data: response.data.data,
        patientId: response.data.patientId,
      };
    }
    throw new Error("Failed to generate chat token");
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

// Configure chatApi with the new token
export const configureChatApi = (token: string) => {
  chatApi.defaults.headers.common["Authorization"] = `Bearer ${token}`;
};

export const getChatMessages = async (): Promise<ChatMessage[]> => {
  try {
    const email = storage.getUserData()?.email ?? "";
    const patientId = storage.getPatientId();
    if (!patientId) {
      throw new Error("Patient ID not found");
    }

    const token = storage.getAuthToken();
    if (!token) {
      throw new Error("Chat token not found");
    }

    const loginToken = storage.getLoginToken();
    if (!loginToken) {
      throw new Error("Login token not found");
    }

    // Backend expects chat `token` in the payload, plus `email` as a param
    // and `login_token` as Authorization header.
    const response = await api2.post(
      "/patient_message",
      {
        patient_id: patientId,
        channel: "patient",
        token,
        email,
      },
      {
        headers: { Authorization: loginToken },
      },
    );

    const data = response.data as any;

    const rawMessages: any[] =
      (Array.isArray(data?.data) && data.data) ||
      (Array.isArray(data?.messages) && data.messages) ||
      (Array.isArray(data?.data?.data) && data.data.data) ||
      (Array.isArray(data) && data) ||
      [];

    return rawMessages.map((msg: any) => ({
      id: String(msg.id ?? msg.message_id ?? ""),
      content: msg.text ?? msg.content ?? msg.message ?? null,
      sender:
        typeof msg.user_type === "string" && msg.user_type.includes("Patient")
          ? "user"
          : "doctor",
      timestamp: msg.created_at ?? msg.timestamp ?? msg.time ?? "",
      files: msg.files,
    }));
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const sendChatMessage = async (text: string): Promise<any> => {
  try {
    const patientId = storage.getPatientId();
    if (!patientId) {
      throw new Error("Patient ID not found");
    }

    const token = storage.getAuthToken();
    if (!token) {
      throw new Error("Chat token not found");
    }

    const loginToken = storage.getLoginToken();
    if (!loginToken) {
      throw new Error("Login token not found");
    }

    const email = storage.getUserData()?.email ?? "";
    if (!email) {
      throw new Error("User email not found");
    }

    // Send patient message to doctor (v2 API)
    const response = await api2.post(
      "/send_patient_message",
      {
        patient_id: patientId,
        channel: "patient",
        token,
        text,
        email,
      },
      {
        headers: { Authorization: loginToken },
      },
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const sendFileMessage = async (file: File) => {
  try {
    const patientId = storage.getPatientId();
    if (!patientId) {
      throw new Error("Patient ID not found");
    }

    const token = storage.getAuthToken();
    if (!token) {
      throw new Error("Chat token not found");
    }

    const loginToken = storage.getLoginToken();
    if (!loginToken) {
      throw new Error("Login token not found");
    }

    const email = storage.getUserData()?.email ?? "";
    if (!email) {
      throw new Error("User email not found");
    }

    const formData = new FormData();
    formData.append("patient_id", patientId);
    formData.append("channel", "patient");
    formData.append("token", token);
    formData.append("file", file);
    formData.append("email", email);

    // For file messages use the same send_patient_message API with `file` param.
    const response = await api2.post("/send_patient_message", formData, {
      headers: { Authorization: loginToken },
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};
