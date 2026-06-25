"use client";

import { useEffect, useState } from "react";
import { Search, MessageSquarePlus, Settings, Loader2 } from "lucide-react";
import client from "@/api/client";
import { useAuthStore } from "@/store/authStore";
import { useChatStore } from "@/store/chatStore";
import { cn } from "@/lib/utils";
import NewChatModal from "./NewChatModal";

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const { conversations, setConversations, setActiveConversation, activeConversationId } = useChatStore();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const { data } = await client.get("/conversations");
        setConversations(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, [setConversations]);

  const filteredConvs = conversations.filter(c => 
    c.title?.toLowerCase().includes(search.toLowerCase()) || 
    c.members.some((m: any) => m.user.display_name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="w-full h-full border-r border-signal-border dark:border-signal-borderDark flex flex-col bg-signal-panel dark:bg-signal-panelDark">
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-signal-border dark:border-signal-borderDark shrink-0">
        <h1 className="text-lg font-bold text-signal-text dark:text-signal-textDark truncate">Signal Clone</h1>
        <div className="flex items-center gap-1 shrink-0">
          <button onClick={() => setIsModalOpen(true)} className="p-2 hover:bg-signal-hover dark:hover:bg-signal-hoverDark rounded-full text-signal-subtleText">
            <MessageSquarePlus size={20} />
          </button>
          <button className="p-2 hover:bg-signal-hover dark:hover:bg-signal-hoverDark rounded-full text-signal-subtleText">
            <Settings size={20} />
          </button>
          <button onClick={logout} className="p-2 hover:bg-signal-hover dark:hover:bg-signal-hoverDark rounded-full text-signal-subtleText text-sm font-medium">
            Logout
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="p-3 border-b border-signal-border dark:border-signal-borderDark shrink-0">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-signal-subtleText" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search or start new chat"
            className="w-full pl-9 pr-3 py-2 bg-signal-hover dark:bg-signal-hoverDark rounded-md text-sm outline-none focus:ring-1 focus:ring-signal-blue text-signal-text dark:text-signal-textDark"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="animate-spin text-signal-subtleText" />
          </div>
        ) : filteredConvs.length === 0 ? (
          <div className="p-4 text-center text-signal-subtleText text-sm">
            No conversations found. Click the + icon to start one!
          </div>
        ) : (
          filteredConvs.map((conv) => {
            const otherMember = conv.members.find((m: any) => m.user.id !== user?.id);
            const displayName = conv.type === "group" ? conv.title : otherMember?.user.display_name;
            
            return (
              <div 
                key={conv.id}
                onClick={() => setActiveConversation(conv.id)}
                className={cn(
                  "flex items-center gap-3 p-3 cursor-pointer border-b border-signal-border dark:border-signal-borderDark",
                  activeConversationId === conv.id 
                    ? "bg-signal-hover dark:bg-signal-hoverDark" 
                    : "hover:bg-signal-hover dark:hover:bg-signal-hoverDark"
                )}
              >
                <div className="w-12 h-12 rounded-full bg-signal-blue flex items-center justify-center text-white font-semibold shrink-0">
                  {displayName?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 truncate min-w-0">
                  <div className="flex justify-between items-center">
                    <h3 className="font-medium text-signal-text dark:text-signal-textDark truncate">{displayName}</h3>
                    {conv.last_message && (
                      <span className="text-xs text-signal-subtleText ml-2 shrink-0">{new Date(conv.last_message.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-signal-subtleText truncate">
                      {conv.last_message?.body || "No messages yet"}
                    </p>
                    {conv.unread_count > 0 && (
                      <span className="bg-signal-blue text-white text-xs rounded-full px-2 py-0.5 ml-2 shrink-0">
                        {conv.unread_count}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {isModalOpen && <NewChatModal onClose={() => setIsModalOpen(false)} />}
    </div>
  );
}