import React from "react";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { View, ActivityIndicator, Text } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AppUserProvider, useAppUserContext } from "@/hooks/AppUserContext";
import { ChatProvider } from "@/context/ChatContext";

function AppContent() {
  const { appUser, loading, error } = useAppUserContext();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      console.log(
        "User state determined:",
        appUser ? "User logged in" : "No user",
      );

      if (!appUser) {
        console.log("Redirecting to login");
        router.replace("/(auth)/login");
      } else {
        console.log("Redirecting to tabs");
        router.replace("/(tabs)");
      }
    }
  }, [loading, appUser, router]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#f1f1f1",
        }}
      >
        <ActivityIndicator size="large" color="#6200EE" />
        <Text
          style={{
            marginTop: 10,
            fontSize: 16,
            color: "#666",
          }}
        >
          Verificando autenticación...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#f1f1f1",
        }}
      >
        <Text
          style={{
            fontSize: 16,
            color: "#d32f2f",
            textAlign: "center",
            marginBottom: 20,
          }}
        >
          Error: {error}
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: "#666",
          }}
        >
          Reinicia la aplicación
        </Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerShown: false,
          headerStyle: {
            backgroundColor: "#0A0E1A",
          },
          headerTintColor: "#fff",
          contentStyle: { backgroundColor: "#0A0E1A" },
        }}
      />
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  return (
    <AppUserProvider>
      <ChatProvider>
        <AppContent />
      </ChatProvider>
    </AppUserProvider>
  );
}
