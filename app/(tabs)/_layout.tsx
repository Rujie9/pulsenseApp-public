import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: "#0A0E1A", // Mismo color de fondo que la app
          shadowColor: "transparent", // Quitar sombra
          elevation: 0, // Quitar elevación en Android
        },
        headerTintColor: "#fff",
        tabBarActiveTintColor: "#667EEA", // Color primario del tema
        tabBarInactiveTintColor: "#B0B0B0", // Color gris más suave
        tabBarStyle: {
          backgroundColor: "#1A1F2E", // Color surface oscuro
          borderTopWidth: 1,
          borderTopColor: "#333333", // Borde sutil
          elevation: 0, // Quitar sombra en Android
          shadowColor: "transparent", // Quitar sombra en iOS
        },
      }}
    >
      <Tabs.Screen
        name="social"
        options={{
          title: "Social",
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="people-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: "Today's Objectives",
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="barbell-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="statistics"
        options={{
          title: "Stats",
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
