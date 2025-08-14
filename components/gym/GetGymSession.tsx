import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function GetGymSession({
  userId = "17ddd312-b4ff-4371-a7da-58224866c684",
  routineDayId = "0", // Default value if not provided
  selectedOption,
  onOpenModal,
}: {
  userId?: string;
  routineDayId?: string;
  selectedOption?: {
    routine_day_id: number;
    gym_session_id: number;
    title: string;
  };
  onOpenModal?: () => void;
}) {
  const defaultOption = {
    routine_day_id: 0,
    gym_session_id: 0,
    title: "Select ur routine",
  };
  const router = useRouter();
  const currentOption = selectedOption || defaultOption;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>GYM ROUTINE</Text>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }]}
          onPress={onOpenModal}
        >
          <MaterialIcons
            name="swap-horiz"
            size={24}
            color="white"
            style={{ marginLeft: 8 }}
          />
          <Text style={styles.buttonText}>Your Routines</Text>
        </Pressable>
      </View>

      <Pressable
        style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}
        onPress={() => {
          if (currentOption.gym_session_id !== 0) {
            router.push({
              pathname: "/gym/[id]",
              params: {
                id: currentOption.gym_session_id,
                routineDayId: routineDayId,
              },
            });
          } else {
            onOpenModal?.();
          }
        }}
      >
        <Text style={styles.day}>{currentOption.title}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "linear-gradient(135deg, #667EEA 0%, #764BA2 100%)",
    borderWidth: 0,
    borderRadius: 12,
    borderColor: "transparent",
    marginBottom: 1,
    paddingHorizontal: 6,
    paddingVertical: 8,
    shadowColor: "#667EEA",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  buttonText: {
    paddingLeft: 8,
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  container: {
    flex: 2,
    paddingHorizontal: 16,
    marginBottom: 20,
    width: "100%",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FFFFFF",
    fontFamily: "sans-serif",
  },
  card: {
    width: "100%",
    padding: 12,
    borderWidth: 0,
    borderRadius: 20,
    backgroundColor: "#16213E",
    alignItems: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
  },
  day: {
    fontSize: 28,
    color: "#667EEA",
    margin: 20,
    fontFamily: "sans-serif",
    fontWeight: "700",
    letterSpacing: 0.8,
  },
});
