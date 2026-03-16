import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getConversations, getConversation, sendMessage, markMessagesAsRead, subscribeToMessages } from '../services/messageService';
import { getUserProfile } from '../services/userService';
import { formatMessageTime, getAvatarUrl, calculateAge } from '../lib/utils';
import { Database } from '../lib/database.types';

type UserProfile = Database['public']['Tables']['users']['Row'];
type Message = Database['public']['Tables']['messages']['Row'];

interface Conversation {
  userId: string;
  profile: UserProfile | null;
  lastMessage: Message;
  unreadCount: number;
}

export const Messages = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedUserId = searchParams.get('userId');

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const loadConversations = async () => {
      if (!user) return;
      const { data } = await getConversations(user.id);
      if (data) {
        setConversations(data);
      }
      setLoading(false);
    };

    loadConversations();
  }, [user]);

  useEffect(() => {
    const loadSelectedConversation = async () => {
      if (!selectedUserId) return;

      const { data: profile } = await getUserProfile(selectedUserId);
      if (profile) {
        setSelectedConversation(profile);
        loadMessages(selectedUserId);
      }
    };

    loadSelectedConversation();
  }, [selectedUserId]);

  useEffect(() => {
    if (!user) return;

    const channel = subscribeToMessages(user.id, (payload) => {
      const newMsg = payload.new as Message;
      if (selectedUserId && (newMsg.sender_id === selectedUserId || newMsg.receiver_id === selectedUserId)) {
        setMessages((prev) => [...prev, newMsg]);
        scrollToBottom();
      }
    });

    return () => {
      channel.unsubscribe();
    };
  }, [user, selectedUserId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async (otherUserId: string) => {
    if (!user) return;

    const { data } = await getConversation(user.id, otherUserId);
    if (data) {
      setMessages(data);
    }

    await markMessagesAsRead(user.id, otherUserId);
  };

  const handleSelectConversation = (userId: string) => {
    setSearchParams({ userId });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedUserId || !newMessage.trim()) return;

    await sendMessage(user.id, selectedUserId, newMessage.trim());
    setNewMessage('');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex">
      <div className="w-full md:w-1/3 border-r border-gray-200 bg-white overflow-y-auto">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Messages</h2>
        </div>

        {conversations.length === 0 ? (
          <div className="p-8 text-center">
            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserIcon className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-600">No conversations yet</p>
            <p className="text-sm text-gray-500 mt-2">Start matching to begin chatting!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {conversations.map((conv) => {
              const profile = conv.profile;
              if (!profile) return null;

              return (
                <button
                  key={conv.userId}
                  onClick={() => handleSelectConversation(conv.userId)}
                  className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition text-left ${
                    selectedUserId === conv.userId ? 'bg-rose-50' : ''
                  }`}
                >
                  <img
                    src={getAvatarUrl(profile.avatar_url)}
                    alt={profile.full_name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {profile.full_name}
                      </h3>
                      <span className="text-xs text-gray-500">
                        {formatMessageTime(conv.lastMessage.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">
                      {conv.lastMessage.message_text}
                    </p>
                    {conv.unreadCount > 0 && (
                      <div className="mt-1">
                        <span className="bg-rose-500 text-white text-xs px-2 py-0.5 rounded-full">
                          {conv.unreadCount}
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col bg-gray-50 hidden md:flex">
        {!selectedConversation ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="bg-gray-200 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserIcon className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Select a conversation</h3>
              <p className="text-gray-600">Choose a match to start chatting</p>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-white border-b border-gray-200 p-4 flex items-center gap-3">
              <img
                src={getAvatarUrl(selectedConversation.avatar_url)}
                alt={selectedConversation.full_name}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <h3 className="font-semibold text-gray-900">{selectedConversation.full_name}</h3>
                <p className="text-sm text-gray-600">
                  {calculateAge(selectedConversation.date_of_birth)} • {selectedConversation.city}
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => {
                const isOwn = message.sender_id === user?.id;
                return (
                  <div
                    key={message.id}
                    className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                        isOwn
                          ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white'
                          : 'bg-white text-gray-900 border border-gray-200'
                      }`}
                    >
                      <p className="break-words">{message.message_text}</p>
                      <p
                        className={`text-xs mt-1 ${
                          isOwn ? 'text-rose-100' : 'text-gray-500'
                        }`}
                      >
                        {formatMessageTime(message.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="bg-white border-t border-gray-200 p-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="bg-gradient-to-r from-rose-500 to-pink-600 text-white p-3 rounded-full hover:from-rose-600 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
