import { useState, useCallback } from "react";
import { supabase } from "./supabaseClient";
import { useAppUserContext } from "./AppUserContext";
import {
  Message,
  Conversation,
  ConversationWithDetails,
  ChatUser,
  ContactWithDetails,
} from "../types/chat";

export const useChatApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { appUser } = useAppUserContext();

  const getUserConversations = useCallback(async (): Promise<
    ConversationWithDetails[]
  > => {
    if (!appUser?.user_id) return [];

    setLoading(true);
    setError(null);

    try {
      const currentUserId = appUser.user_id;

      const { data, error } = await supabase
        .from("conversations")
        .select(
          `

        *,
        conversation_members!inner(
          user_id,
          joined_at,
          app_user!inner(
            user_id,
            name,
            user_name,
            email
          )
        ),
        messages(
          id,
          message,
          sent_at,
          sender_id,
          status,
          app_user!inner(
            user_id,
            name,
            user_name
          )
        )
      `,
        )
        .eq("conversation_members.user_id", currentUserId)
        .order("updated_at", { ascending: false });

      if (error) throw error;

      return (
        data?.map((conv: any) => ({
          ...conv,
          otherUser: conv.is_group
            ? null
            : conv.conversation_members.find(
                (member: any) => member.user_id !== currentUserId,
              )?.app_user,
          lastMessage:
            conv.messages?.sort(
              (a: any, b: any) =>
                new Date(b.sent_at).getTime() - new Date(a.sent_at).getTime(),
            )[0] || null,
          unreadCount:
            conv.messages?.filter(
              (msg: any) =>
                msg.sender_id !== currentUserId && msg.status !== "read",
            ).length || 0,
        })) || []
      );
    } catch (error) {
      console.error("Error fetching conversations:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [appUser?.user_id]);

  const getConversationMessages = useCallback(
    async (conversationId: number): Promise<Message[]> => {
      setLoading(true);
      setError(null);

      try {
        const { data, error } = await supabase
          .from("messages")
          .select(
            `
            *,
            app_user!inner(
              user_id,
              name,
              user_name
            )
          `,
          )
          .eq("conversation_id", conversationId)
          .order("sent_at", { ascending: true });

        if (error) throw error;

        return data || [];
      } catch (error) {
        console.error("Error fetching messages:", error);
        setError(
          error instanceof Error ? error.message : "Error fetching messages",
        );
        return [];
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const sendMessage = useCallback(
    async (
      conversationId: number,
      message: string,
      fileUrl?: string,
      fileType?: string,
      fileName?: string,
    ): Promise<Message | null> => {
      if (!appUser?.user_id) return null;

      setLoading(true);
      setError(null);

      try {
        const { data, error } = await supabase
          .from("messages")
          .insert({
            conversation_id: conversationId,
            sender_id: appUser.user_id,
            message,
            status: "sent",
          })
          .select(
            `
          *,
          app_user!inner(
            user_id,
            name,
            user_name
          )
        `,
          )
          .single();

        if (error) throw error;

        await supabase
          .from("conversations")
          .update({ updated_at: new Date().toISOString() })
          .eq("id", conversationId);

        return data;
      } catch (error) {
        console.error("Error sending message:", error);
        setError(
          error instanceof Error ? error.message : "Error sending message",
        );
        return null;
      } finally {
        setLoading(false);
      }
    },
    [appUser?.user_id],
  );

  const createConversation = useCallback(
    async (
      otherUserId: string,
      isGroup: boolean = false,
      title?: string,
    ): Promise<Conversation | null> => {
      if (!appUser?.user_id) return null;

      setLoading(true);
      setError(null);

      try {
        const currentUserId = appUser.user_id;

        // Verificar si ya existe una conversación entre estos usuarios
        if (!isGroup) {
          const { data: existingConv } = await supabase
            .from("conversation_members")
            .select(
              `
              conversation_id,
              conversations!inner(id, is_group, title, created_at, updated_at)
            `,
            )
            .eq("user_id", currentUserId)
            .eq("conversations.is_group", false);

          if (existingConv && existingConv.length > 0) {
            // Buscar conversación con el otro usuario
            const { data: sharedConversations } = await supabase
              .from("conversation_members")
              .select("conversation_id")
              .eq("user_id", otherUserId)
              .in(
                "conversation_id",
                existingConv.map((c) => c.conversation_id),
              );

            if (sharedConversations && sharedConversations.length > 0) {
              const conversation = existingConv.find((c) =>
                sharedConversations.some(
                  (sc) => sc.conversation_id === c.conversation_id,
                ),
              );
              if (conversation) {
                return conversation.conversations[0] as Conversation;
              }
            }
          }
        }

        const { data: newConv, error: convError } = await supabase
          .from("conversations")
          .insert({
            is_group: isGroup,
            ...(title && { title }),
          })
          .select()
          .single();

        if (convError) throw convError;

        // Agregar miembros usando user_id (NO auth_user_id)
        const { error: membersError } = await supabase
          .from("conversation_members")
          .insert([
            { conversation_id: newConv.id, user_id: currentUserId },
            { conversation_id: newConv.id, user_id: otherUserId },
          ]);

        if (membersError) throw membersError;

        return newConv;
      } catch (error) {
        console.error("Error creating conversation:", error);
        setError(
          error instanceof Error
            ? error.message
            : "Error creating conversation",
        );
        return null;
      } finally {
        setLoading(false);
      }
    },
    [appUser?.user_id],
  );

  // Marcar mensajes como leídos
  const markMessagesAsRead = useCallback(
    async (conversationId: number): Promise<void> => {
      if (!appUser?.user_id) return;

      try {
        const { error } = await supabase
          .from("messages")
          .update({ status: "read" })
          .eq("conversation_id", conversationId)
          .neq("sender_id", appUser.user_id)
          .neq("status", "read");

        if (error) throw error;
      } catch (error) {
        console.error("Error marking messages as read:", error);
        throw error;
      }
    },
    [appUser?.user_id],
  );

  // Buscar usuarios para chat
  const searchUsers = useCallback(
    async (query: string): Promise<ChatUser[]> => {
      if (!appUser?.user_id || query.length < 2) return [];

      setLoading(true);
      setError(null);

      try {
        const currentUserId = appUser.user_id;

        const { data, error } = await supabase
          .from("app_user")
          .select("user_id, name, user_name, email")
          .or(
            `name.ilike.%${query}%,user_name.ilike.%${query}%,email.ilike.%${query}%`,
          )
          .neq("user_id", currentUserId)
          .limit(10);

        if (error) throw error;

        return data as ChatUser[];
      } catch (error) {
        console.error("Error searching users:", error);
        setError(
          error instanceof Error ? error.message : "Error searching users",
        );
        return [];
      } finally {
        setLoading(false);
      }
    },
    [appUser?.user_id],
  );

  const getUserContacts = useCallback(async (): Promise<
    ContactWithDetails[]
  > => {
    if (!appUser?.user_id) return [];

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase
        .from("user_contacts")
        .select(
          `
          *,
          contact_user:app_user!user_contacts_contact_id_fkey(
            user_id,
            name,
            user_name,
            email
          )
        `,
        )
        .eq("user_id", appUser.user_id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      return data as ContactWithDetails[];
    } catch (error) {
      console.error("Error fetching contacts:", error);
      setError(
        error instanceof Error ? error.message : "Error fetching contacts",
      );
      return [];
    } finally {
      setLoading(false);
    }
  }, [appUser?.user_id]);

  // Agregar contacto
  const addContact = useCallback(
    async (
      contactUserId: string,
      type: "friend" = "friend",
    ): Promise<boolean> => {
      if (!appUser?.user_id) return false;

      setLoading(true);
      setError(null);

      try {
        // Verificar si ya existe el contacto
        const { data: existingContact } = await supabase
          .from("user_contacts")
          .select("id")
          .eq("user_id", appUser.user_id)
          .eq("contact_id", contactUserId)
          .single();

        if (existingContact) {
          setError("Este usuario ya está en tus contactos");
          return false;
        }

        const { error } = await supabase.from("user_contacts").insert({
          user_id: appUser.user_id,
          contact_id: contactUserId,
          type,
          status: "pending",
        });

        if (error) throw error;

        return true;
      } catch (error) {
        console.error("Error adding contact:", error);
        setError(
          error instanceof Error ? error.message : "Error adding contact",
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [appUser?.user_id],
  );

  // Actualizar estado de contacto
  const updateContactStatus = useCallback(
    async (
      contactId: number,
      status: "accepted" | "declined",
    ): Promise<boolean> => {
      if (!appUser?.user_id) return false;

      setLoading(true);
      setError(null);

      try {
        const { error } = await supabase
          .from("user_contacts")
          .update({ status })
          .eq("id", contactId);

        if (error) throw error;

        return true;
      } catch (error) {
        console.error("Error updating contact status:", error);
        setError(
          error instanceof Error
            ? error.message
            : "Error updating contact status",
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [appUser?.user_id],
  );

  // Eliminar contacto
  const removeContact = useCallback(
    async (contactId: number): Promise<boolean> => {
      if (!appUser?.user_id) return false;

      setLoading(true);
      setError(null);

      try {
        const { error } = await supabase
          .from("user_contacts")
          .delete()
          .eq("id", contactId);

        if (error) throw error;

        return true;
      } catch (error) {
        console.error("Error removing contact:", error);
        setError(
          error instanceof Error ? error.message : "Error removing contact",
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [appUser?.user_id],
  );

  return {
    loading,
    error,
    getUserConversations,
    getConversationMessages,
    sendMessage,
    createConversation,
    markMessagesAsRead,
    searchUsers,
    getUserContacts,
    addContact,
    updateContactStatus,
    removeContact,
  };
};
