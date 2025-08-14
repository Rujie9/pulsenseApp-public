import React, { useState } from "react";
import { Text, View, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { usePatchApi } from "@/hooks/usePatchApi";

interface GetStatusButtonProps {
  initialStatus: number;
  id: number;
}

export default function GetStatusButton({
  initialStatus,
  id,
}: GetStatusButtonProps) {
  const [status, setStatus] = useState(initialStatus);
  const { patchData } = usePatchApi();

  const handlePress = () => {
    setStatus((prevStatus) => {
      const newStatus = prevStatus === 1 ? 3 : 1;
      console.log("id", id);
      patchData(`/exerciseSet/${id}`, { status_id: newStatus })
        .then(() => {
          console.log("Status updated in API:", newStatus);
        })
        .catch((err) => {
          console.error("Error updating status:", err);
        });

      return newStatus;
    });
  };

  return (
    <TouchableOpacity
      style={[styles.button, status === 1 && styles.completed]}
      onPress={handlePress}
    >
      <Ionicons
        name={status === 1 ? "checkmark" : "ellipsis-horizontal"}
        size={16}
        color={status === 1 ? "#fff" : "#000"}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: "88%",
    width: "80%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#B0BEC5",
    paddingHorizontal: 10,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: "#607D8B",
  },
  completed: {
    backgroundColor: "#1DA1F2",
  },
});
