import { useEffect, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import { useChatStore } from "@/store/chatStore";

export const useWebSocket = () => {
  const { token } = useAuthStore();
  const { addMessage, setTyping } = useChatStore();
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!token) return;

    const ws = new WebSocket(`ws://127.0.0.1:8000/api/v1/ws?token=${token}`);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === "new_message") {
        addMessage(data.message);
      } else if (data.type === "typing") {
        setTyping(data.user_id, data.is_typing);
      } else if (data.type === "read_receipt") {
        useChatStore.setState((state) => ({
          messages: state.messages.map((m) => 
            m.sender_id === data.reader_id ? { ...m, status: "read" } : m
          )
        }));
      }
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected. Reconnecting in 3s...");
      setTimeout(() => {
        if (wsRef.current?.readyState !== WebSocket.OPEN) {
          window.location.reload(); 
        }
      }, 3000);
    };

    return () => {
      ws.close();
    };
  }, [token, addMessage, setTyping]);

  const sendMessage = (conversationId: string, body: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "send_message",
        conversation_id: conversationId,
        body: body
      }));
    }
  };

  const sendTyping = (conversationId: string, isTyping: boolean) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "typing",
        conversation_id: conversationId,
        is_typing: isTyping
      }));
    }
  };

  const sendReadReceipt = (conversationId: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "read_receipt",
        conversation_id: conversationId
      }));
    }
  };

  return { sendMessage, sendTyping, sendReadReceipt };
};