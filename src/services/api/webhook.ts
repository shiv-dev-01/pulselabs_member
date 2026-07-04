import axios from "axios";
import { storage } from "../../utils/storage";
import { panelApi } from "./panelApi";

const WEBHOOK_URL = panelApi.ageshiftUrl("member_portal_geckos");
//   "https://stage-api.whitelabelmd.com/webhook/member-portal-geckos/238/";
const WEBHOOK_AUTH_TOKEN = "erictemp";

const LEADCONNECTOR_WEBHOOK_URL = panelApi.ageshiftUrl(
  "leadconnectorhq_webhook",
);

// Get user IP address
async function getUserIP(): Promise<string> {
  try {
    // Try to get IP from a public service
    const response = await axios.get("https://api.ipify.org?format=json", {
      timeout: 3000,
    });
    return response.data.ip || "0.0.0.0";
  } catch (error) {
    console.warn("Failed to fetch IP address:", error);
    // Return a default IP if fetch fails
    return "0.0.0.0";
  }
}

export interface WebhookPayload {
  action: string;
  email: string;
  user_id: string;
  ip: string;
  user: string;
}

/**
 * Send webhook notification
 * @param action - The action name (e.g., "login", "dashboard", "order_list", etc.)
 * @param emailOverride - Optional email to use instead of stored user data (useful for pre-login actions)
 */
export async function sendWebhook(
  action: string,
  emailOverride?: string,
): Promise<void> {
  try {
    const userData = storage.getUserData();
    const email = emailOverride || userData?.email || "";
    const userId = userData?.userId ? String(userData.userId) : "";
    const ip = await getUserIP();

    const payload: WebhookPayload = {
      action,
      email,
      user_id: userId,
      ip,
      user: "geckos-mp-live",
    };

    await axios.post(WEBHOOK_URL, payload, {
      //   headers: {
      //     Authorization: WEBHOOK_AUTH_TOKEN,
      //   },
      timeout: 5000, // 5 second timeout
    });

    console.log(`Webhook sent successfully for action: ${action}`);
  } catch (error) {
    // Silently fail - don't interrupt user flow
    console.warn(`Webhook failed for action: ${action}:`, error);
  }
}

/**
 * Send webhook notification when doctor message is read
 * @param orderId - The order ID
 * @param timestamp - The timestamp of the doctor's last message (created_at)
 * @param email - User's email
 */
export async function sendDoctorMessageReadWebhook(
  orderId: string,
  timestamp: string,
  email: string,
): Promise<void> {
  console.log("=== WEBHOOK FUNCTION CALLED ===");
  console.log("Function parameters:", { orderId, timestamp, email });
  console.log("Axios available?", typeof axios !== "undefined");
  console.log("Webhook URL:", LEADCONNECTOR_WEBHOOK_URL);

  try {
    const payload = {
      orderStatus: "DCTMSGREAD",
      orderId: orderId,
      timestamp: timestamp,
      email: email,
    };

    console.log("=== PREPARING WEBHOOK REQUEST ===");
    console.log("URL:", LEADCONNECTOR_WEBHOOK_URL);
    console.log("Payload:", JSON.stringify(payload, null, 2));
    console.log("About to make axios.post request...");
    console.log("Axios.post type:", typeof axios.post);

    // Make the request
    console.log("Making axios.post call NOW...");
    const response = await axios.post(LEADCONNECTOR_WEBHOOK_URL, payload, {
      timeout: 10000, // 10 second timeout
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("Axios.post call completed, got response");

    console.log("=== WEBHOOK SUCCESS ===");
    console.log(
      `Doctor message read webhook sent successfully for order: ${orderId}`,
    );
    console.log("Response status:", response.status);
    console.log("Response data:", response.data);
  } catch (error) {
    console.error("=== WEBHOOK ERROR ===");
    // Log error details for debugging
    if (axios.isAxiosError(error)) {
      console.error(
        `Doctor message read webhook failed for order ${orderId}:`,
        {
          message: error.message,
          code: error.code,
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          url: LEADCONNECTOR_WEBHOOK_URL,
          payload: {
            orderStatus: "DCTMSGREAD",
            orderId: orderId,
            timestamp: timestamp,
            email: email,
          },
        },
      );

      // Also log the full error object
      console.error("Full axios error:", error);
    } else {
      console.error(
        `Doctor message read webhook failed for order ${orderId}:`,
        error,
      );
    }

    // Re-throw to let caller know it failed
    throw error;
  }
}

/**
 * Send Slack webhook notification for member support messages
 * This calls the backend API which proxies to Slack to avoid CORS issues
 * @param customerName - Customer's full name
 * @param caseId - The case ID from the selected order
 * @param message - The user's message
 */
export async function sendMemberSupportWebhook(
  customerName: string,
  caseId: string,
  message: string,
): Promise<void> {
  try {
    const payload = {
      Alert: `Customer Name: ${customerName}\ncase_id: ${caseId}\nmessage: ${message}`,
    };

    // Call backend API endpoint that will proxy to Slack
    const response = await axios.post(
      panelApi.ageshiftUrl("slack_webhook_proxy"),
      {
        webhook_url:
          "https://hooks.slack.com/triggers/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",
        payload: payload,
      },
      {
        timeout: 10000, // 10 second timeout
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    console.log("Member support webhook sent successfully");
    return response.data;
  } catch (error) {
    console.error("Failed to send member support webhook:", error);
    throw error;
  }
}
