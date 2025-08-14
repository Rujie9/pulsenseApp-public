import React, { useState, useEffect, useCallback } from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Modal,
  Alert,
  StatusBar,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ModernTheme } from "../../theme/color";
import { useChatContext } from "../../context/ChatContext";
import {
  ChatUser,
  ConversationWithDetails,
  ContactWithDetails,
} from "../../types/chat";
import { useChatApi } from "../../hooks/useChatApi";
import { ContactCard } from "../../components/ContactCard";

// Extender el tema con colores adicionales para el diseño oscuro
const ExtendedTheme = {
  ...ModernTheme,
  textSecondary: "#B0B0B0",
  border: "#333333",
  surfaceLight: "#2A2F3E",
  backgroundDark: "#0A0E1A",
  surfaceDark: "#1A1F2E",
  white: "#FFFFFF",
};

export default function SocialScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<"chats" | "search" | "contacts">(
    "chats",
  );
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
  const [contacts, setContacts] = useState<ContactWithDetails[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(false);

  const {
    conversations,
    loading,
    searchResults,
    isSearching,
    loadConversations,
    searchUsers,
    createConversation,
    setActiveConversation,
  } = useChatContext();

  const { getUserContacts, addContact } = useChatApi();

  const loadContacts = useCallback(async () => {
    try {
      setLoadingContacts(true);
      const contactsData = await getUserContacts();
      setContacts(contactsData);
    } catch (error) {
      console.error("Error loading contacts:", error);
    } finally {
      setLoadingContacts(false);
    }
  }, [getUserContacts]);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  useEffect(() => {
    if (searchQuery.length > 2) {
      searchUsers(searchQuery);
      setActiveTab("search");
    } else if (activeTab === "search") {
      setActiveTab("chats");
    }
  }, [searchQuery, searchUsers]);

  const startChat = useCallback(
    async (user: ChatUser) => {
      try {
        // Buscar si ya existe una conversación con este usuario
        const existingConversation = conversations.find(
          (conv) => !conv.is_group && conv.otherUser?.user_id === user.user_id,
        );

        if (existingConversation) {
          // Si ya existe, abrir esa conversación
          setActiveConversation(existingConversation);
          router.push({
            pathname: "/chat/[id]",
            params: { id: existingConversation.id.toString() },
          } as any);
        } else {
          // Si no existe, crear nueva conversación
          const conversation = await createConversation(user.user_id);
          if (conversation) {
            router.push({
              pathname: "/chat/[id]",
              params: { id: conversation.id.toString() },
            } as any);
          } else {
            Alert.alert("Error", "No se pudo crear la conversación");
          }
        }
      } catch (error) {
        console.error("Error starting chat:", error);
        Alert.alert("Error", "Error al iniciar el chat");
      }
    },
    [conversations, createConversation, setActiveConversation],
  );

  const openChat = useCallback(
    (conversationId: number) => {
      const conversation = conversations.find((c) => c.id === conversationId);
      if (conversation) {
        setActiveConversation(conversation);
        router.push({
          pathname: "/chat/[id]",
          params: { id: conversationId.toString() },
        } as any);
      }
    },
    [conversations, setActiveConversation],
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadConversations();
    setRefreshing(false);
  }, [loadConversations]);

  const formatTime = useCallback((dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return "Ahora";
    } else if (diffInHours < 24) {
      return date.toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (diffInHours < 48) {
      return "Ayer";
    } else {
      return date.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
      });
    }
  }, []);

  const getInitials = useCallback((name: string | null | undefined) => {
    if (!name) return "👤";
    return name
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase())
      .join("")
      .slice(0, 2);
  }, []);

  const handleUserAction = useCallback((user: ChatUser) => {
    setSelectedUser(user);
    setShowAddContactModal(true);
  }, []);

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.searchContainer}>
        <Ionicons
          name="search"
          size={20}
          color={ExtendedTheme.secondary}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar usuarios..."
          placeholderTextColor={ExtendedTheme.secondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              setSearchQuery("");
              setActiveTab("chats");
            }}
            style={styles.clearButton}
          >
            <Ionicons
              name="close-circle"
              size={20}
              color={ExtendedTheme.secondary}
            />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "chats" && styles.activeTab]}
          onPress={() => setActiveTab("chats")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "chats" && styles.activeTabText,
            ]}
          >
            Chats ({conversations.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "search" && styles.activeTab]}
          onPress={() => setActiveTab("search")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "search" && styles.activeTabText,
            ]}
          >
            Buscar ({searchResults.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "contacts" && styles.activeTab]}
          onPress={() => setActiveTab("contacts")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "contacts" && styles.activeTabText,
            ]}
          >
            Contactos ({contacts.length})
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderChatItem = ({
    item: conversation,
  }: {
    item: ConversationWithDetails;
  }) => (
    <TouchableOpacity
      style={styles.chatItem}
      onPress={() => openChat(conversation.id)}
    >
      <View style={styles.chatAvatarContainer}>
        <View
          style={[
            styles.chatAvatar,
            { backgroundColor: ExtendedTheme.primary },
          ]}
        >
          <Text style={styles.chatAvatarText}>
            {conversation.is_group
              ? "G"
              : getInitials(conversation.otherUser?.name)}
          </Text>
        </View>
        {conversation.unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>
              {conversation.unreadCount > 99 ? "99+" : conversation.unreadCount}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.chatContent}>
        <View style={styles.chatHeader}>
          <Text style={styles.chatName} numberOfLines={1}>
            {conversation.is_group
              ? conversation.title || "Grupo sin nombre"
              : conversation.otherUser?.name || "Usuario desconocido"}
          </Text>
          <Text style={styles.chatTime}>
            {conversation.lastMessage
              ? formatTime(conversation.lastMessage.sent_at)
              : formatTime(conversation.updated_at)}
          </Text>
        </View>

        <View style={styles.chatMessageContainer}>
          <Text style={styles.chatLastMessage} numberOfLines={2}>
            {conversation.lastMessage
              ? conversation.lastMessage.message
              : "No hay mensajes"}
          </Text>
          {conversation.unreadCount > 0 && (
            <View style={styles.unreadIndicator} />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderUserItem = ({ item: user }: { item: ChatUser }) => (
    <TouchableOpacity style={styles.userItem} onPress={() => startChat(user)}>
      <View style={styles.userAvatarContainer}>
        <View
          style={[
            styles.userAvatar,
            { backgroundColor: ExtendedTheme.primary },
          ]}
        >
          <Text style={styles.userAvatarText}>{getInitials(user.name)}</Text>
        </View>
      </View>

      <View style={styles.userContent}>
        <Text style={styles.userName}>{user.name}</Text>
        <Text style={styles.userHandle}>@{user.user_name}</Text>
        {user.email && <Text style={styles.userEmail}>{user.email}</Text>}
      </View>

      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => handleUserAction(user)}
      >
        <Ionicons
          name="chatbubble-outline"
          size={20}
          color={ExtendedTheme.primary}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderContactItem = ({
    item: contact,
  }: {
    item: ContactWithDetails;
  }) => (
    <ContactCard
      name={contact.contact_user?.name || "Usuario desconocido"}
      username={contact.contact_user?.user_name || ""}
      email={contact.contact_user?.email}
      isOnline={false}
      onPress={() => {
        const chatUser: ChatUser = {
          user_id: contact.contact_id,
          name: contact.contact_user?.name || "Usuario desconocido",
          user_name: contact.contact_user?.user_name || "",
          email: contact.contact_user?.email || "",
        };
        startChat(chatUser);
      }}
      onChat={() => {
        const chatUser: ChatUser = {
          user_id: contact.contact_id,
          name: contact.contact_user?.name || "Usuario desconocido",
          user_name: contact.contact_user?.user_name || "",
          email: contact.contact_user?.email || "",
        };
        startChat(chatUser);
      }}
      onProfile={() => {
        // TODO: Implementar vista de perfil
        Alert.alert("Perfil", `Ver perfil de ${contact.contact_user?.name}`);
      }}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons
        name={
          activeTab === "chats"
            ? "chatbubbles-outline"
            : activeTab === "search"
              ? "search-outline"
              : "people-outline"
        }
        size={64}
        color={ExtendedTheme.secondary}
      />
      <Text style={styles.emptyTitle}>
        {activeTab === "chats"
          ? "No hay conversaciones"
          : activeTab === "search"
            ? "No se encontraron usuarios"
            : "No tienes contactos"}
      </Text>
      <Text style={styles.emptySubtitle}>
        {activeTab === "chats"
          ? "Busca usuarios para empezar a chatear"
          : activeTab === "search"
            ? searchQuery.length < 3
              ? "Escribe al menos 3 caracteres para buscar"
              : "Intenta con otros términos de búsqueda"
            : "Busca usuarios y agrégalos como contactos"}
      </Text>
    </View>
  );

  const renderUserActionModal = () => (
    <Modal
      visible={showAddContactModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowAddContactModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Acciones</Text>
            <TouchableOpacity
              onPress={() => setShowAddContactModal(false)}
              style={styles.modalCloseButton}
            >
              <Ionicons name="close" size={24} color={ExtendedTheme.white} />
            </TouchableOpacity>
          </View>

          {selectedUser && (
            <>
              <View style={styles.selectedUserInfo}>
                <View
                  style={[
                    styles.selectedUserAvatar,
                    { backgroundColor: ExtendedTheme.primary },
                  ]}
                >
                  <Text style={styles.selectedUserAvatarText}>
                    {getInitials(selectedUser.name)}
                  </Text>
                </View>
                <View>
                  <Text style={styles.selectedUserName}>
                    {selectedUser.name}
                  </Text>
                  <Text style={styles.selectedUserHandle}>
                    @{selectedUser.user_name}
                  </Text>
                </View>
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalActionButton}
                  onPress={() => {
                    setShowAddContactModal(false);
                    startChat(selectedUser);
                  }}
                >
                  <Ionicons
                    name="chatbubble"
                    size={20}
                    color={ExtendedTheme.primary}
                  />
                  <Text style={styles.modalActionText}>Enviar mensaje</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalActionButton}
                  onPress={() => {
                    setShowAddContactModal(false);
                    // TODO: Implementar vista de perfil
                    Alert.alert("Perfil", "Función de perfil en desarrollo");
                  }}
                >
                  <Ionicons
                    name="person"
                    size={20}
                    color={ExtendedTheme.primary}
                  />
                  <Text style={styles.modalActionText}>Ver perfil</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalActionButton}
                  onPress={async () => {
                    setShowAddContactModal(false);
                    try {
                      await addContact(selectedUser.user_id);
                      Alert.alert("Éxito", "Contacto agregado exitosamente");
                      loadContacts(); // Recargar contactos
                    } catch (error) {
                      console.error("Error adding contact:", error);
                      Alert.alert("Error", "No se pudo agregar el contacto");
                    }
                  }}
                >
                  <Ionicons
                    name="person-add"
                    size={20}
                    color={ExtendedTheme.primary}
                  />
                  <Text style={styles.modalActionText}>
                    Agregar a contactos
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  if (loading && conversations.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={ExtendedTheme.backgroundDark}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={ExtendedTheme.primary} />
          <Text style={styles.loadingText}>Cargando conversaciones...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={ExtendedTheme.backgroundDark}
      />

      {renderHeader()}

      <View style={styles.content}>
        {activeTab === "chats" ? (
          conversations.length > 0 ? (
            <FlatList
              data={conversations}
              renderItem={renderChatItem}
              keyExtractor={(item) => item.id.toString()}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[ExtendedTheme.primary]}
                  tintColor={ExtendedTheme.primary}
                />
              }
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContainer}
            />
          ) : (
            renderEmptyState()
          )
        ) : activeTab === "search" ? (
          <>
            {isSearching ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={ExtendedTheme.primary} />
                <Text style={styles.loadingText}>Buscando usuarios...</Text>
              </View>
            ) : searchResults.length > 0 ? (
              <FlatList
                data={searchResults}
                renderItem={renderUserItem}
                keyExtractor={(item) => item.user_id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContainer}
              />
            ) : (
              renderEmptyState()
            )}
          </>
        ) : (
          // Tab de contactos
          <>
            {loadingContacts ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={ExtendedTheme.primary} />
                <Text style={styles.loadingText}>Cargando contactos...</Text>
              </View>
            ) : contacts.length > 0 ? (
              <FlatList
                data={contacts}
                renderItem={renderContactItem}
                keyExtractor={(item) => item.id.toString()}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={async () => {
                      setRefreshing(true);
                      await Promise.all([loadConversations(), loadContacts()]);
                      setRefreshing(false);
                    }}
                    colors={[ExtendedTheme.primary]}
                    tintColor={ExtendedTheme.primary}
                  />
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContainer}
              />
            ) : (
              renderEmptyState()
            )}
          </>
        )}
      </View>

      {renderUserActionModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0A0E1A", // Background oscuro similar a statistics
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#B0B0B0",
  },
  header: {
    backgroundColor: "#1A1F2E", // Surface oscuro
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#333333",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2A2F3E",
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#FFFFFF",
    outlineWidth: 0,
  },
  clearButton: {
    marginLeft: 8,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#2A2F3E",
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#667EEA",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#B0B0B0",
  },
  activeTabText: {
    color: "#FFFFFF",
  },
  content: {
    flex: 1,
  },
  listContainer: {
    paddingVertical: 8,
  },
  chatItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#1A1F2E",
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
  },
  chatAvatarContainer: {
    position: "relative",
    marginRight: 12,
  },
  chatAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  chatAvatarText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  unreadBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: "#FF4757",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  unreadText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  chatContent: {
    flex: 1,
  },
  chatHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  chatName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    flex: 1,
    marginRight: 8,
  },
  chatTime: {
    fontSize: 12,
    color: "#B0B0B0",
  },
  chatMessageContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  chatLastMessage: {
    fontSize: 14,
    color: "#B0B0B0",
    flex: 1,
  },
  unreadIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#667EEA",
    marginLeft: 8,
  },
  userItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#1A1F2E",
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
  },
  userAvatarContainer: {
    marginRight: 12,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  userAvatarText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  userContent: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  userHandle: {
    fontSize: 14,
    color: "#667EEA",
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    color: "#B0B0B0",
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#2A2F3E",
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#FFFFFF",
    marginTop: 16,
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#B0B0B0",
    textAlign: "center",
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#1A1F2E",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#333333",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#2A2F3E",
    justifyContent: "center",
    alignItems: "center",
  },
  selectedUserInfo: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  selectedUserAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  selectedUserAvatarText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  selectedUserName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  selectedUserHandle: {
    fontSize: 14,
    color: "#667EEA",
  },
  modalActions: {
    paddingHorizontal: 20,
  },
  modalActionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: "#2A2F3E",
    borderRadius: 12,
    marginVertical: 4,
  },
  modalActionText: {
    fontSize: 16,
    color: "#FFFFFF",
    marginLeft: 12,
    fontWeight: "500",
  },
});
