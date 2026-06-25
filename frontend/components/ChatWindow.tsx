"use client";

import { useEffect, useState, useRef } from "react";
import { ArrowLeft, Send, Check, CheckCheck } from "lucide-react";
import client from "@/api/client";
import { useAuthStore } from "@/store/authStore";
import { useChatStore } from "@/store/chatStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import { cn } from "@/lib/utils";

export default function ChatWindow() {
  const { user } = useAuthStore();
  const { activeConversationId, conversations, messages, setMessages, typingUsers } = useChatStore();
  const { sendMessage, sendTyping, sendReadReceipt } = useWebSocket();
  
  const [input, setInput] = useState("");
  const [loadingMessages, setLoadingMessages] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeConv = conversations.find(c => c.id === activeConversationId);
  const otherMember = activeConv?.members.find((m: any) => m.user.id !== user?.id);
  const displayName = activeConv?.type === "group" ? activeConv.title : otherMember?.user.display_name;

  useEffect(() => {
    if (!activeConversationId) return;
    
    const fetchMessages = async () => {
      setLoadingMessages(true);
      try {
        const { data } = await client.get(`/messages/${activeConversationId}`);
        setMessages(data);
        sendReadReceipt(activeConversationId);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingMessages(false);
      }
    };
    fetchMessages();
  }, [activeConversationId, setMessages, sendReadReceipt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeConversationId) return;
    
    sendMessage(activeConversationId, input);
    setInput("");
  };

  const isTyping = typingUsers.includes(otherMember?.user.id);

  if (!activeConversationId) {
    return (
      <div className="flex-1 flex items-center justify-center bg-signal-chatBG dark:bg-signal-dark h-full min-w-0">
        <div className="text-center p-8 bg-signal-light/80 dark:bg-signal-panelDark/80 rounded-lg shadow-sm">
          <h2 className="text-xl font-medium text-signal-text dark:text-signal-textDark">Signal Clone</h2>
          <p className="text-signal-subtleText mt-2 text-sm max-w-xs">
            Select a conversation from the sidebar to start messaging. Your messages are end-to-end mocked.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-signal-chatBG dark:bg-signal-dark min-w-0">
      {/* Header */}
      <div className="h-16 flex items-center px-4 border-b border-signal-border dark:border-signal-borderDark bg-signal-panel dark:bg-signal-panelDark shrink-0">
        <button onClick={() => useChatStore.getState().setActiveConversation(null)} className="md:hidden mr-2 text-signal-subtleText">
          <ArrowLeft size={20} />
        </button>
        <div className="w-10 h-10 rounded-full bg-signal-blue flex items-center justify-center text-white font-semibold shrink-0">
          {displayName?.charAt(0).toUpperCase()}
        </div>
        <div className="ml-3 min-w-0">
          <h3 className="font-medium text-signal-text dark:text-signal-textDark truncate">{displayName}</h3>
          <p className="text-xs text-signal-subtleText">
            {isTyping ? "typing..." : "online"}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 min-h-0">
        {loadingMessages ? (
          <div className="text-center text-signal-subtleText">Loading messages...</div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.sender_id === user?.id;
            return (
              <div key={msg.id} className={cn("flex", isOwn ? "justify-end" : "justify-start")}>
                <div className={cn(
                  "max-w-[70%] rounded-lg p-2 pl-3 shadow-sm relative",
                  isOwn 
                    ? "bg-signal-blue text-white rounded-tr-none" 
                    : "bg-white dark:bg-signal-panelDark text-signal-text dark:text-signal-textDark rounded-tl-none"
                )}>
                  <p className="text-sm break-words">{msg.body}</p>
                  <div className={cn(
                    "flex items-center gap-1 justify-end mt-1",
                    isOwn ? "text-blue-100" : "text-signal-subtleText"
                  )}>
                    <span className="text-[10px]">{new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    {isOwn && (
                      msg.status === "read" 
                        ? <CheckCheck size={14} className="text-blue-100" /> 
                        : msg.status === "delivered" 
                        ? <CheckCheck size={14} /> 
                        : <Check size={14} />
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 bg-signal-panel dark:bg-signal-panelDark border-t border-signal-border dark:border-signal-borderDark flex items-center gap-2 shrink-0">
        <input
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            sendTyping(activeConversationId, true);
          }}
          onBlur={() => sendTyping(activeConversationId, false)}
          placeholder="Type a message"
          className="flex-1 p-3 bg-signal-hover dark:bg-signal-hoverDark rounded-full outline-none focus:ring-1 focus:ring-signal-blue text-signal-text dark:text-signal-textDark min-w-0"
        />
        <button type="submit" disabled={!input.trim()} className="p-3 bg-signal-blue hover:bg-signal-blueDark text-white rounded-full disabled:opacity-50 shrink-0">
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}