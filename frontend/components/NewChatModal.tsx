"use client";

import { useState } from "react";
import { X, Search, UserPlus, Loader2 } from "lucide-react";
import client from "@/api/client";
import { useChatStore } from "@/store/chatStore";

export default function NewChatModal({ onClose }: { onClose: () => void }) {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { setConversations } = useChatStore();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;
    setLoading(true);
    try {
      const { data } = await client.get(`/users/search?query=${search}`);
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startConversation = async (contactId: string) => {
    try {
      await client.post("/contacts", { contact_phone: users.find(u => u.id === contactId).phone });
      await client.post("/conversations/direct", { contact_id: contactId });
      
      const convRes = await client.get("/conversations");
      setConversations(convRes.data);
      
      useChatStore.getState().setActiveConversation(convRes.data[0].id);
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div className="bg-white dark:bg-signal-panelDark w-full max-w-md rounded-lg shadow-xl flex flex-col max-h-[80vh]">
        <div className="flex items-center justify-between p-4 border-b border-signal-border dark:border-signal-borderDark">
          <h2 className="text-lg font-semibold text-signal-text dark:text-signal-textDark">New Chat</h2>
          <button onClick={onClose} className="p-1 hover:bg-signal-hover dark:hover:bg-signal-hoverDark rounded-full text-signal-subtleText">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSearch} className="p-4 border-b border-signal-border dark:border-signal-borderDark">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-signal-subtleText" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name or phone..."
              className="w-full pl-9 pr-3 py-2 bg-signal-hover dark:bg-signal-hoverDark rounded-md text-sm outline-none focus:ring-1 focus:ring-signal-blue text-signal-text dark:text-signal-textDark"
            />
          </div>
        </form>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center p-4">
              <Loader2 className="animate-spin text-signal-subtleText" />
            </div>
          ) : users.length > 0 ? (
            users.map((u) => (
              <div 
                key={u.id} 
                onClick={() => startConversation(u.id)}
                className="flex items-center gap-3 p-3 cursor-pointer hover:bg-signal-hover dark:hover:bg-signal-hoverDark border-b border-signal-border dark:border-signal-borderDark"
              >
                <div className="w-12 h-12 rounded-full bg-signal-blue flex items-center justify-center text-white font-semibold">
                  {u.display_name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-signal-text dark:text-signal-textDark">{u.display_name}</h3>
                  <p className="text-sm text-signal-subtleText">{u.phone}</p>
                </div>
                <UserPlus size={20} className="text-signal-subtleText" />
              </div>
            ))
          ) : (
            <div className="p-4 text-center text-signal-subtleText text-sm">
              Search for Alice, Bob, Charlie, or Diana!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}