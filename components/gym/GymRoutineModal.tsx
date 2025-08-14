import React, { useRef, forwardRef, useImperativeHandle } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Modalize } from "react-native-modalize";
import { useRouter } from "expo-router";

interface GymRoutine {
  gym_session_id: number;
  title: string;
  routine_day_id: number;
}

interface GymRoutineModalProps {
  data: GymRoutine[];
  onSelectOption: (routine: GymRoutine) => void;
  onDeleteRoutine: (id: number) => void;
}

export interface GymRoutineModalRef {
  open: () => void;
  close: () => void;
}

const GymRoutineModal = forwardRef<GymRoutineModalRef, GymRoutineModalProps>(
  ({ data, onSelectOption, onDeleteRoutine }, ref) => {
    const modalizeRef = useRef<Modalize>(null);
    const router = useRouter();

    useImperativeHandle(ref, () => ({
      open: () => modalizeRef.current?.open(),
      close: () => modalizeRef.current?.close(),
    }));

    const handleSelectOption = (routine: GymRoutine) => {
      onSelectOption(routine);
      modalizeRef.current?.close();
    };

    const handleDeleteRoutine = (e: any, id: number) => {
      e.stopPropagation();
      onDeleteRoutine(id);
    };

    return (
      <Modalize
        ref={modalizeRef}
        withHandle={true}
        adjustToContentHeight={false}
        modalHeight={400}
        modalStyle={{
          backgroundColor: "#0F1419",
          padding: 24,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
        }}
        closeOnOverlayTap={true}
        overlayStyle={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}
      >
        <Text style={styles.modalTitle}>Select today's Routines</Text>

        {data.map((routine) => (
          <Pressable
            key={routine.gym_session_id.toString()}
            style={({ pressed }) => [
              styles.routineItem,
              pressed && { opacity: 0.8, backgroundColor: "#1A1A2E" },
            ]}
            onPress={() => handleSelectOption(routine)}
          >
            <Text style={styles.routineTitle}>{routine.title}</Text>

            <Pressable
              onPress={(e) => handleDeleteRoutine(e, routine.gym_session_id)}
              style={({ pressed }) => [
                styles.deleteButton,
                pressed && { opacity: 0.8, backgroundColor: "#FF4757" },
              ]}
            >
              <MaterialIcons name="delete" size={24} color="#FF4757" />
            </Pressable>
          </Pressable>
        ))}

        <View style={styles.addButtonContainer}>
          <Pressable
            style={({ pressed }) => [
              styles.addButton,
              pressed && { opacity: 0.7 },
            ]}
            onPress={() => {
              router.push("/NewRoutine");
            }}
          >
            <MaterialIcons name="add" size={28} color="white" />
          </Pressable>
        </View>
        <View style={styles.bottomSpacer} />
      </Modalize>
    );
  },
);

GymRoutineModal.displayName = "GymRoutineModal";

const styles = StyleSheet.create({
  modalTitle: {
    fontSize: 22,
    marginBottom: 20,
    fontWeight: "700",
    textAlign: "center",
    color: "#667EEA",
    letterSpacing: 0.5,
  },
  routineItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#2A2A3E",
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: "transparent",
  },
  routineTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  deleteButton: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: "transparent",
  },
  addButtonContainer: {
    marginTop: 10,
    marginBottom: 150,
    alignItems: "center",
  },
  addButton: {
    backgroundColor: "#667EEA",
    borderRadius: 30,
    width: 56,
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#667EEA",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  bottomSpacer: {
    height: 100,
    width: 20,
  },
});

export default GymRoutineModal;
