"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import Sidebar from "@/components/Sidebar";
import ChatWindow from "@/components/ChatWindow";

export default function ChatPage() {
  const router = useRouter();
  const { loadFromStorage, user, token } = useAuthStore();
  useWebSocket();

  useEffect(() => {
    loadFromStorage();
    if (!user || !token) {
      router.push("/");
    }
  }, [user, token, router, loadFromStorage]);

  if (!user || !token) {
    return <div className="h-screen w-screen bg-signal-light dark:bg-signal-dark" />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-signal-light dark:bg-signal-dark">
      {/* Sidebar */}
      <div className="w-96 h-full shrink-0 border-r border-signal-border dark:border-signal-borderDark">
        <Sidebar />
      </div>
      {/* Chat Window */}
      <div className="flex-1 h-full min-w-0">
        <ChatWindow />
      </div>
    </div>
  );
}