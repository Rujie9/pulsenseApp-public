import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  Alert,
} from "react-native";
import { useAppUserContext, AppUserTarget } from "@/hooks/AppUserContext";

interface TargetEditModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (targets: Partial<AppUserTarget>) => void;
  initialTargets: any;
}

const TargetEditModal: React.FC<TargetEditModalProps> = ({
  visible,
  onClose,
  onSave,
  initialTargets,
}) => {
  const [targets, setTargets] = useState({
    calories_target: initialTargets?.calories_target?.toString() || "",
    steps_target: initialTargets?.steps_target?.toString() || "",
    workout_frequency_target:
      initialTargets?.workout_frequency_target?.toString() || "",
    weight_target_kg: initialTargets?.weight_target_kg?.toString() || "",
  });

  const handleSave = () => {
    const updatedTargets = {
      calories_target: targets.calories_target
        ? Number(targets.calories_target)
        : null,
      steps_target: targets.steps_target ? Number(targets.steps_target) : null,
      workout_frequency_target: targets.workout_frequency_target
        ? Number(targets.workout_frequency_target)
        : null,
      weight_target_kg: targets.weight_target_kg
        ? Number(targets.weight_target_kg)
        : null,
    };

    onSave(updatedTargets);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.modalCancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Edit Goals</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.modalSaveButton}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Daily Calories Target</Text>
            <TextInput
              style={styles.textInput}
              value={targets.calories_target}
              onChangeText={(text) =>
                setTargets({ ...targets, calories_target: text })
              }
              placeholder="e.g., 2000"
              placeholderTextColor="#666"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Daily Steps Target</Text>
            <TextInput
              style={styles.textInput}
              value={targets.steps_target}
              onChangeText={(text) =>
                setTargets({ ...targets, steps_target: text })
              }
              placeholder="e.g., 10000"
              placeholderTextColor="#666"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Weekly Workouts Target</Text>
            <TextInput
              style={styles.textInput}
              value={targets.workout_frequency_target}
              onChangeText={(text) =>
                setTargets({ ...targets, workout_frequency_target: text })
              }
              placeholder="e.g., 4"
              placeholderTextColor="#666"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Target Weight (kg)</Text>
            <TextInput
              style={styles.textInput}
              value={targets.weight_target_kg}
              onChangeText={(text) =>
                setTargets({ ...targets, weight_target_kg: text })
              }
              placeholder="e.g., 75"
              placeholderTextColor="#666"
              keyboardType="numeric"
            />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

export default function UserTargetsCard() {
  const { appUserTarget, updateAppUserTarget, loading } = useAppUserContext();
  const [modalVisible, setModalVisible] = useState(false);

  const handleSaveTargets = async (updatedTargets: any) => {
    try {
      await updateAppUserTarget(updatedTargets);
      Alert.alert("Success", "Your goals have been updated!");
    } catch (error) {
      Alert.alert("Error", "Failed to update goals. Please try again.");
      console.error("Error updating targets:", error);
    }
  };

  const formatValue = (
    value: number | null | undefined,
    suffix: string = "",
  ) => {
    return value ? `${value}${suffix}` : "Not set";
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Goals</Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => setModalVisible(true)}
          disabled={loading}
        >
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.targetsGrid}>
        <View style={styles.targetCard}>
          <Text style={styles.targetIcon}>🔥</Text>
          <Text style={styles.targetValue}>
            {formatValue(appUserTarget?.calories_target, " kcal")}
          </Text>
          <Text style={styles.targetLabel}>Daily Calories</Text>
        </View>

        <View style={styles.targetCard}>
          <Text style={styles.targetIcon}>👟</Text>
          <Text style={styles.targetValue}>
            {formatValue(appUserTarget?.steps_target, " steps")}
          </Text>
          <Text style={styles.targetLabel}>Daily Steps</Text>
        </View>

        <View style={styles.targetCard}>
          <Text style={styles.targetIcon}>💪</Text>
          <Text style={styles.targetValue}>
            {formatValue(appUserTarget?.workout_frequency_target, "/week")}
          </Text>
          <Text style={styles.targetLabel}>Workouts</Text>
        </View>

        <View style={styles.targetCard}>
          <Text style={styles.targetIcon}>⚖️</Text>
          <Text style={styles.targetValue}>
            {formatValue(appUserTarget?.weight_target_kg, " kg")}
          </Text>
          <Text style={styles.targetLabel}>Target Weight</Text>
        </View>
      </View>

      <TargetEditModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveTargets}
        initialTargets={appUserTarget}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#1A1F2E",
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 8,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  editButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  editButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  targetsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  targetCard: {
    backgroundColor: "#2A2F3E",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    width: "48%",
    marginBottom: 12,
  },
  targetIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  targetValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 4,
    textAlign: "center",
  },
  targetLabel: {
    fontSize: 12,
    color: "#B0B0B0",
    textAlign: "center",
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: "#0A0E1A",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  modalCancelButton: {
    color: "#666",
    fontSize: 16,
  },
  modalSaveButton: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: "#1A1F2E",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#333",
  },
});
