import { useEffect, useState } from "react";
import { api } from "../../services/api/config";
import { storage } from "../../utils/storage";
import { Button } from "../../components/ui/Button";
import { AlertCircle, Loader2, CheckCircle } from "lucide-react";
import { Chatwithdoctor } from "../chatwithdr/Chatwithdoctor";
import { useUserDetails } from "../../hooks/useUserDetails";

interface CaseIdResponse {
  status: number;
  email: string;
  case_id: string;
}

export function MemberSupport() {
  const { userDetails } = useUserDetails();
  const [activeTab, setActiveTab] = useState<
    "chat-with-doctor" | "request-doctor"
  >("chat-with-doctor");
  const [caseId, setCaseId] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [isLoadingCaseId, setIsLoadingCaseId] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    const fetchCaseId = async () => {
      try {
        setIsLoadingCaseId(true);
        setError(null);

        const userData = storage.getUserData();
        if (!userData?.email) {
          throw new Error("User data not found");
        }

        // Call the get_case_id_by_email_api endpoint
        const response = await api.post<CaseIdResponse>(
          "get_case_id_by_email_api",
          {
            email: userData.email,
          }
        );

        console.log("Case ID API Response:", response.data);

        if (response.data.status === 1 && response.data.case_id) {
          setCaseId(response.data.case_id);
        } else {
          console.warn("Invalid response structure or no case_id:", response.data);
          setCaseId("");
        }
      } catch (err) {
        console.error("Failed to fetch case_id:", err);
        setError(err instanceof Error ? err.message : "Failed to fetch case ID");
        setCaseId("");
      } finally {
        setIsLoadingCaseId(false);
      }
    };

    fetchCaseId();
  }, []);

  const handleSendMessage = async () => {
    if (!message.trim()) {
      setNotification({
        type: "error",
        message: "Please enter a message",
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    if (!caseId) {
      setNotification({
        type: "error",
        message: "Case ID not available. Please try again later.",
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    setIsSending(true);
    setNotification(null);

    try {
      const userData = storage.getUserData();
      if (!userData?.email) {
        throw new Error("User data not found");
      }
      // Use API data if available, fallback to localStorage data
      const customerName = userDetails?.first_name && userDetails?.last_name
        ? `${userDetails.first_name} ${userDetails.last_name}`
        : userData
          ? `${userData.firstName || ""} ${userData.lastName || ""}`.trim() ||
          userData.email
          : "Unknown";

      // Call the API endpoint with customer_name, case_id, and message
      const response = await api.post(
        "/slack_webhook",
        {
          email: userData.email,
          customer_name: customerName,
          case_id: caseId,
          message: message.trim(),
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 15000, // 15 second timeout
        }
      );

      // Check for success
      if (
        response.data &&
        (response.data.ok === true ||
          response.data.status === 1 ||
          response.status === 200 ||
          response.data.status === "success")
      ) {
        setNotification({
          type: "success",
          message: "Message sent successfully",
        });
        setMessage("");
        setTimeout(() => setNotification(null), 3000);
      } else {
        throw new Error("Failed to send message");
      }
    } catch (error: any) {
      console.error("Failed to send message:", error);

      // Provide more specific error message
      let errorMessage = "Failed to send message. Please try again.";
      if (error.code === "ERR_NETWORK" || error.message?.includes("CORS")) {
        errorMessage =
          "Network error. Please check your connection or contact support.";
      } else if (error.response?.status === 404) {
        errorMessage = "Service unavailable. Please contact support.";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      setNotification({
        type: "error",
        message: errorMessage,
      });
      setTimeout(() => setNotification(null), 5000);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 max-w-md p-4 rounded-lg shadow-lg border-l-4 ${notification.type === "success"
            ? "bg-green-50 border-green-400 text-green-800"
            : "bg-red-50 border-red-400 text-red-800"
            }`}
        >
          <div className="flex items-start">
            <div className="flex-shrink-0">
              {notification.type === "success" ? (
                <CheckCircle className="w-5 h-5 text-green-400" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-400" />
              )}
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium">{notification.message}</p>
            </div>
            <div className="ml-4 flex-shrink-0">
              <button
                onClick={() => setNotification(null)}
                className={`inline-flex ${notification.type === "success"
                  ? "text-green-400 hover:text-green-600"
                  : "text-red-400 hover:text-red-600"
                  }`}
              >
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Member Support
        </h1>
        <p className="text-gray-600 text-sm">
          Talk to the doctor, or send a message to support team.
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8" aria-label="Tabs">
          <button
            onClick={() => setActiveTab("chat-with-doctor")}
            className={`
              py-4 px-1 border-b-2 font-medium text-sm transition-colors
              ${activeTab === "chat-with-doctor"
                ? "border-gray-900 text-gray-900"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }
            `}
          >
            Talk to My Doctor
          </button>
          {/* {caseId && (
            <button
              onClick={() => setActiveTab("request-doctor")}
              className={`
                py-4 px-1 border-b-2 font-medium text-sm transition-colors
                ${activeTab === "request-doctor"
                  ? "border-gray-900 text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }
              `}
            >
              Request Doctor Attention
            </button>
          )} */}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="pt-6">
        {activeTab === "request-doctor" && (
          <div className="space-y-6">
            {isLoadingCaseId ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-gray-700 animate-spin" />
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-medium text-red-800">
                      Error loading case ID
                    </h3>
                    <p className="text-sm text-red-600 mt-1">{error}</p>
                  </div>
                </div>
              </div>
            ) : !caseId ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-medium text-yellow-800">
                      Case ID not available
                    </h3>
                    <p className="text-sm text-yellow-600 mt-1">
                      Unable to retrieve your case ID. Please contact support.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="message-input"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Message
                  </label>
                  <textarea
                    id="message-input"
                    rows={6}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your concern if you haven't received a response through chat."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 text-sm text-gray-900 placeholder-gray-400 resize-none"
                  />
                </div>

                <Button
                  onClick={handleSendMessage}
                  disabled={isSending || !message.trim() || !caseId}
                  className="w-full bg-primary hover:bg-primary-700 text-white disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Send Message"
                  )}
                </Button>

                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-700">
                    Use this only if you haven't received a response through
                    chat. This will notify the care team to assist you promptly.
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === "chat-with-doctor" && (
          <div>
            <Chatwithdoctor />
          </div>
        )}

      </div>
    </div>
  );
}
