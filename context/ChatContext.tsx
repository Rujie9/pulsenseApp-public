import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { supabase } from "../hooks/supabaseClient";
import { useChatApi } from "../hooks/useChatApi";
import { useAppUserContext } from "../hooks/AppUserContext";
import {
  Message,
  Conversation,
  ConversationWithDetails,
  ChatUser,
} from "../types/chat";

interface ChatContextType {
  conversations: ConversationWithDetails[];
  activeConversation: ConversationWithDetails | null;
  messages: Message[];
  loading: boolean;
  error: string | null;
  searchResults: ChatUser[];
  isSearching: boolean;

  // Actions
  loadConversations: () => Promise<void>;
  loadMessages: (conversationId: number) => Promise<void>;
  sendMessage: (conversationId: number, message: string) => Promise<void>;
  createConversation: (
    otherUserId: string,
    title?: string,
  ) => Promise<Conversation | null>;
  searchUsers: (query: string) => Promise<void>;
  setActiveConversation: (conversation: ConversationWithDetails | null) => void;
  markAsRead: (conversationId: number) => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [conversations, setConversations] = useState<ConversationWithDetails[]>(
    [],
  );
  const [activeConversation, setActiveConversation] =
    useState<ConversationWithDetails | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchResults, setSearchResults] = useState<ChatUser[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const { appUser } = useAppUserContext();
  const {
    loading,
    error,
    getUserConversations,
    getConversationMessages,
    sendMessage: apiSendMessage,
    createConversation: apiCreateConversation,
    markMessagesAsRead,
    searchUsers: apiSearchUsers,
  } = useChatApi();

  // Cargar conversaciones
  const loadConversations = useCallback(async () => {
    const convs = await getUserConversations();
    setConversations(convs);
  }, [getUserConversations]);

  // Cargar mensajes de una conversación
  const loadMessages = useCallback(
    async (conversationId: number) => {
      const msgs = await getConversationMessages(conversationId);
      setMessages(msgs);

      // Marcar como leído
      await markMessagesAsRead(conversationId);
    },
    [getConversationMessages, markMessagesAsRead],
  );

  // Enviar mensaje
  const sendMessage = useCallback(
    async (conversationId: number, message: string) => {
      const sentMessage = await apiSendMessage(conversationId, message);
      if (sentMessage) {
        setMessages((prev) => [...prev, sentMessage]);

        // Actualizar última mensaje en conversaciones
        setConversations((prev) =>
          prev.map((conv) =>
            conv.id === conversationId
              ? {
                  ...conv,
                  lastMessage: sentMessage,
                  updated_at: sentMessage.sent_at,
                }
              : conv,
          ),
        );
      }
    },
    [apiSendMessage],
  );

  // Crear conversación
  const createConversation = useCallback(
    async (otherUserId: string, title?: string) => {
      const conv = await apiCreateConversation(otherUserId, false, title);
      if (conv) {
        await loadConversations(); // Recargar conversaciones
      }
      return conv;
    },
    [apiCreateConversation, loadConversations],
  );

  // Buscar usuarios
  const searchUsers = useCallback(
    async (query: string) => {
      setIsSearching(true);
      const users = await apiSearchUsers(query);
      setSearchResults(users);
      setIsSearching(false);
    },
    [apiSearchUsers],
  );

  // Marcar como leído
  const markAsRead = useCallback(
    async (conversationId: number) => {
      await markMessagesAsRead(conversationId);

      // Actualizar contador en el estado local
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv,
        ),
      );
    },
    [markMessagesAsRead],
  );

  // Configurar Realtime subscriptions
  useEffect(() => {
    if (!appUser?.user_id) return;

    // Subscription para mensajes nuevos
    const messagesSubscription = supabase
      .channel("messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const newMessage = payload.new as Message;

          // Si el mensaje es para la conversación activa, agregarlo
          if (
            activeConversation &&
            newMessage.conversation_id === activeConversation.id
          ) {
            setMessages((prev) => {
              // Evitar duplicados
              if (prev.some((msg) => msg.id === newMessage.id)) return prev;
              return [...prev, newMessage];
            });

            // Si no es del usuario actual, marcar como leído automáticamente
            if (newMessage.sender_id !== appUser.user_id) {
              markAsRead(newMessage.conversation_id);
            }
          }

          // Actualizar la lista de conversaciones
          setConversations((prev) =>
            prev.map((conv) => {
              if (conv.id === newMessage.conversation_id) {
                return {
                  ...conv,
                  lastMessage: newMessage,
                  updated_at: newMessage.sent_at,
                  unreadCount:
                    newMessage.sender_id !== appUser.user_id
                      ? conv.unreadCount + 1
                      : conv.unreadCount,
                };
              }
              return conv;
            }),
          );
        },
      )
      .subscribe();

    // Subscription para cambios en conversaciones
    const conversationsSubscription = supabase
      .channel("conversations")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "conversations",
        },
        () => {
          // Recargar conversaciones cuando se crea una nueva
          loadConversations();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(messagesSubscription);
      supabase.removeChannel(conversationsSubscription);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appUser?.user_id, activeConversation?.id, markAsRead, loadConversations]);

  // Cargar conversaciones iniciales
  useEffect(() => {
    if (appUser?.user_id) {
      loadConversations();
    }
  }, [appUser?.user_id, loadConversations]);

  const value: ChatContextType = {
    conversations,
    activeConversation,
    messages,
    loading,
    error,
    searchResults,
    isSearching,
    loadConversations,
    loadMessages,
    sendMessage,
    createConversation,
    searchUsers,
    setActiveConversation,
    markAsRead,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChatContext must be used within a ChatProvider");
  }
  return context;
};
