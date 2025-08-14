import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ContactCardProps {
  name: string;
  username: string;
  email?: string;
  isOnline?: boolean;
  onPress: () => void;
  onChat: () => void;
  onProfile: () => void;
}

const ExtendedTheme = {
  primary: "#667EEA",
  surface: "#1A1F2E",
  surfaceLight: "#2A2F3E",
  text: "#FFFFFF",
  textSecondary: "#B0B0B0",
};

export const ContactCard: React.FC<ContactCardProps> = ({
  name,
  username,
  email,
  isOnline = false,
  onPress,
  onChat,
  onProfile,
}) => {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase())
      .join("")
      .slice(0, 2);
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.avatarContainer}>
        <View
          style={[styles.avatar, { backgroundColor: ExtendedTheme.primary }]}
        >
          <Text style={styles.avatarText}>{getInitials(name)}</Text>
        </View>
        {isOnline && <View style={styles.onlineIndicator} />}
      </View>

      <View style={styles.content}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.username}>@{username}</Text>
        {email && <Text style={styles.email}>{email}</Text>}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={onChat}>
          <Ionicons
            name="chatbubble-outline"
            size={18}
            color={ExtendedTheme.primary}
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={onProfile}>
          <Ionicons
            name="person-outline"
            size={18}
            color={ExtendedTheme.primary}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: ExtendedTheme.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
  },
  avatarContainer: {
    position: "relative",
    marginRight: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "bold",
    color: ExtendedTheme.text,
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#4CAF50",
    borderWidth: 2,
    borderColor: ExtendedTheme.surface,
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: ExtendedTheme.text,
    marginBottom: 2,
  },
  username: {
    fontSize: 14,
    color: ExtendedTheme.primary,
    marginBottom: 2,
  },
  email: {
    fontSize: 12,
    color: ExtendedTheme.textSecondary,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: ExtendedTheme.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
  },
});
