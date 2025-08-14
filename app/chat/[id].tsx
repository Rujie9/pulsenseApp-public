import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { ModernTheme } from "../../theme/color";
import { useChatContext } from "../../context/ChatContext";
import { useAppUserContext } from "../../hooks/AppUserContext";
import { Message } from "../../types/chat";

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const conversationId = parseInt(id || "0");

  const [messageText, setMessageText] = useState("");
  const scrollViewRef = useRef<ScrollView>(null);

  const { appUser } = useAppUserContext();
  const {
    messages,
    activeConversation,
    conversations,
    loading,
    error,
    loadMessages,
    sendMessage,
    setActiveConversation,
    markAsRead,
  } = useChatContext();

  // Cargar la conversación al entrar
  useEffect(() => {
    if (conversationId) {
      const conversation = conversations.find((c) => c.id === conversationId);
      if (conversation) {
        setActiveConversation(conversation);
        loadMessages(conversationId);
        markAsRead(conversationId);
      } else {
        Alert.alert("Error", "Conversación no encontrada");
        router.back();
      }
    }
  }, [conversationId]);

  // Scroll automático al final cuando llegan nuevos mensajes
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!messageText.trim() || !conversationId || !appUser) return;

    const text = messageText.trim();
    setMessageText("");

    try {
      await sendMessage(conversationId, text);
    } catch (error) {
      console.error("Error sending message:", error);
      Alert.alert("Error", "No se pudo enviar el mensaje");
      setMessageText(text); // Restaurar el texto si falla
    }
  };

  const formatMessageTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatMessageDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Hoy";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Ayer";
    } else {
      return date.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    }
  };

  const renderMessage = (message: Message, index: number) => {
    const isMyMessage = message.sender_id === appUser?.user_id;
    const showDate =
      index === 0 ||
      formatMessageDate(message.sent_at) !==
        formatMessageDate(messages[index - 1]?.sent_at);

    return (
      <View key={message.id}>
        {showDate && (
          <View style={styles.dateContainer}>
            <Text style={styles.dateText}>
              {formatMessageDate(message.sent_at)}
            </Text>
          </View>
        )}

        <View
          style={[
            styles.messageContainer,
            isMyMessage
              ? styles.myMessageContainer
              : styles.otherMessageContainer,
          ]}
        >
          <View
            style={[
              styles.messageBubble,
              isMyMessage ? styles.myMessageBubble : styles.otherMessageBubble,
            ]}
          >
            <Text
              style={[
                styles.messageText,
                isMyMessage ? styles.myMessageText : styles.otherMessageText,
              ]}
            >
              {message.message}
            </Text>

            <View style={styles.messageFooter}>
              <Text
                style={[
                  styles.messageTime,
                  isMyMessage ? styles.myMessageTime : styles.otherMessageTime,
                ]}
              >
                {formatMessageTime(message.sent_at)}
              </Text>

              {isMyMessage && (
                <View style={styles.messageStatus}>
                  {message.status === "sent" && (
                    <Ionicons name="checkmark" size={16} color="#999" />
                  )}
                  {message.status === "delivered" && (
                    <Ionicons name="checkmark-done" size={16} color="#999" />
                  )}
                  {message.status === "read" && (
                    <Ionicons
                      name="checkmark-done"
                      size={16}
                      color={ModernTheme.primary}
                    />
                  )}
                </View>
              )}
            </View>
          </View>
        </View>
      </View>
    );
  };

  const getDisplayName = () => {
    if (!activeConversation) return "Chat";

    if (activeConversation.is_group) {
      return activeConversation.title || "Grupo sin nombre";
    }

    return activeConversation.otherUser?.name || "Usuario desconocido";
  };

  if (loading && messages.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={ModernTheme.primary} />
          <Text style={styles.loadingText}>Cargando conversación...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={ModernTheme.text} />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{getDisplayName()}</Text>
          {activeConversation && !activeConversation.is_group && (
            <Text style={styles.headerSubtitle}>
              @{activeConversation.otherUser?.user_name}
            </Text>
          )}
        </View>

        <TouchableOpacity style={styles.moreButton}>
          <Ionicons
            name="ellipsis-vertical"
            size={20}
            color={ModernTheme.secondary}
          />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          onContentSizeChange={() =>
            scrollViewRef.current?.scrollToEnd({ animated: true })
          }
        >
          {messages.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="chatbubbles-outline"
                size={50}
                color={ModernTheme.secondary}
              />
              <Text style={styles.emptyText}>No hay mensajes</Text>
              <Text style={styles.emptySubtext}>
                Inicia la conversación enviando un mensaje
              </Text>
            </View>
          ) : (
            messages.map((message, index) => renderMessage(message, index))
          )}

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>Error: {error}</Text>
            </View>
          )}
        </ScrollView>

        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.textInput}
              placeholder="Escribe un mensaje..."
              placeholderTextColor={ModernTheme.secondary}
              value={messageText}
              onChangeText={setMessageText}
              multiline
              maxLength={1000}
              onFocus={() => {
                setTimeout(() => {
                  scrollViewRef.current?.scrollToEnd({ animated: true });
                }, 100);
              }}
            />

            <TouchableOpacity
              style={[
                styles.sendButton,
                messageText.trim()
                  ? styles.sendButtonActive
                  : styles.sendButtonInactive,
              ]}
              onPress={handleSendMessage}
              disabled={!messageText.trim() || loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Ionicons
                  name="send"
                  size={20}
                  color={messageText.trim() ? "white" : ModernTheme.secondary}
                />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: ModernTheme.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: ModernTheme.secondary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  backButton: {
    padding: 5,
    marginRight: 10,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: ModernTheme.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: ModernTheme.secondary,
    marginTop: 2,
  },
  moreButton: {
    padding: 5,
  },
  container: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  messagesContent: {
    padding: 15,
    paddingBottom: 20,
  },
  dateContainer: {
    alignItems: "center",
    marginVertical: 15,
  },
  dateText: {
    fontSize: 12,
    color: ModernTheme.secondary,
    backgroundColor: "white",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: "hidden",
  },
  messageContainer: {
    marginVertical: 2,
  },
  myMessageContainer: {
    alignItems: "flex-end",
  },
  otherMessageContainer: {
    alignItems: "flex-start",
  },
  messageBubble: {
    maxWidth: "80%",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginVertical: 1,
  },
  myMessageBubble: {
    backgroundColor: ModernTheme.primary,
    borderBottomRightRadius: 6,
  },
  otherMessageBubble: {
    backgroundColor: "white",
    borderBottomLeftRadius: 6,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  myMessageText: {
    color: "white",
  },
  otherMessageText: {
    color: ModernTheme.text,
  },
  messageFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 5,
  },
  messageTime: {
    fontSize: 11,
    marginRight: 5,
  },
  myMessageTime: {
    color: "rgba(255, 255, 255, 0.8)",
  },
  otherMessageTime: {
    color: ModernTheme.secondary,
  },
  messageStatus: {
    marginLeft: 2,
  },
  inputContainer: {
    backgroundColor: "white",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#f5f5f5",
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 5,
    minHeight: 45,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: ModernTheme.text,
    maxHeight: 100,
    paddingVertical: 10,
  },
  sendButton: {
    width: 35,
    height: 35,
    borderRadius: 17.5,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },
  sendButtonActive: {
    backgroundColor: ModernTheme.primary,
  },
  sendButtonInactive: {
    backgroundColor: "#e0e0e0",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: ModernTheme.text,
    marginTop: 15,
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: ModernTheme.secondary,
    textAlign: "center",
  },
  errorContainer: {
    padding: 15,
    margin: 10,
    backgroundColor: "#ffebee",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#f44336",
  },
  errorText: {
    color: "#f44336",
    fontSize: 14,
    textAlign: "center",
  },
});
