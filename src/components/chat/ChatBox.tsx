import React, { useState } from "react";
import { MessageCircle, Stethoscope, Maximize2, Minimize2 } from "lucide-react";
import { useChat } from "../../hooks/useChat";
import { useAutoResizeTextArea } from "../../hooks/useAutoResizeTextArea";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { Button } from "../ui/Button";

interface ChatBoxProps {
  title?: string;
  subtitle?: string;
  placeholder?: string;
  productCategory?: string;
  orderId?: string;
  /** Embedded in chat detail page: no header, full height, card-style messages */
  embedded?: boolean;
}

export function ChatBox({
  title = "Talk to Doctor",
  subtitle,
  placeholder = "Send message to doctor...",
  productCategory,
  orderId,
  embedded,
}: ChatBoxProps) {
  const { messages, sendMessage, handleFileUpload, isLoading } = useChat({
    productCategory,
    orderId,
  });
  const [newMessage, setNewMessage] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const textAreaRef = useAutoResizeTextArea();

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() && !isLoading) {
      await sendMessage({ type: "text", content: newMessage });
      setNewMessage("");
    }
  };

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div
      className={`
      flex flex-col transition-all duration-300 relative
      ${embedded ? "flex-1 min-h-0 min-w-0" : "card h-[320px]"}
      ${isExpanded ? "fixed inset-4 z-50 m-0 rounded-xl bg-white" : ""}
    `}
    >
      {!embedded && (
        <div className="flex items-center justify-between gap-3 p-4 border-b bg-white sticky top-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center">
              <Stethoscope className="w-6 h-6 text-gray-700" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
                {title}
              </h3>
              <div className="flex items-center gap-2">
                <p className="text-sm text-gray-500">Available 24/7</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Message list area */}
      <div
        className={`flex-1 min-h-0 flex flex-col overflow-hidden ${embedded ? "bg-[#e5e7eb]" : "bg-gray-50"}`}
      >
        <MessageList messages={messages} isLoading={isLoading} embedded={embedded} />
      </div>

      <div className={`shrink-0 ${embedded ? "px-3 py-2 bg-white border-t border-gray-200" : "p-4 border-t bg-white"}`}>
        <MessageInput
          newMessage={newMessage}
          setNewMessage={setNewMessage}
          textAreaRef={textAreaRef}
          onSendMessage={handleSendMessage}
          onFileUpload={handleFileUpload}
          isLoading={isLoading}
          placeholder={placeholder}
          variant={embedded ? "detail" : "default"}
        />
      </div>
    </div>
  );
}
