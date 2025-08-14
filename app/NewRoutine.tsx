import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GetImage from "@/components/GetImage";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import { usePostApi } from "@/hooks/usePostApi";
import { useAppUserContext } from "@/hooks/AppUserContext";
type RootStackParamList = {
  NewRoutine: undefined;
  AddExercises: {
    onGoBack: (data: any[]) => void;
  };
};

export default function NewRoutine({ route }: any) {
  const { appUser } = useAppUserContext();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [title, setTitle] = useState<string>("");
  const [selectedExercises, setSelectedExercises] = useState<
    Record<string, any>[]
  >([]);
  const { postData } = usePostApi();
  const onBack = (data: any[]) => {
    const newDataWithSets = data.map((ex) => ({
      ...ex,
      sets: [{ kg: 0, reps: 0 }],
    }));
    setSelectedExercises((prev) => [...prev, ...newDataWithSets]);
  };

  const onAddExercise = () => {
    navigation.navigate("AddExercises", {
      onGoBack: (data: any[]) => {
        onBack(data);
      },
    });
  };
  const addSetToExercise = (exercise_id: string) => {
    setSelectedExercises((prev) =>
      prev.map((ex: any) => {
        if (ex.exercise_id === exercise_id) {
          return {
            ...ex,
            sets: [...ex.sets, { kg: 0, reps: 0 }],
          };
        }
        return ex;
      }),
    );
  };
  const updateSet = (
    exercise_id: string,
    setIndex: number,
    field: "kg" | "reps",
    value: number,
  ) => {
    setSelectedExercises((prev) =>
      prev.map((ex: any) => {
        if (ex.exercise_id === exercise_id) {
          const newSets = [...ex.sets];
          newSets[setIndex] = { ...newSets[setIndex], [field]: value };
          return { ...ex, sets: newSets };
        }
        return ex;
      }),
    );
  };

  const onSave = async (userid: string) => {
    try {
      const gymSession = await postData("/gymSession", {
        user_id: userid,
        title: title,
        active: 1,
      });

      if (!gymSession) {
        throw new Error("cant create gym session");
      }
      const gymSessionId = gymSession.gym_session_id;

      for (const [exerciseIndex, exercise] of selectedExercises.entries()) {
        try {
          const exerciseSession = await postData("/exerciseSession", {
            gym_session_id: gymSessionId,
            exercise_id: exercise.exercise_id,
            order: exerciseIndex + 1,
          });
          if (!exerciseSession) {
            throw new Error("cant create exercise session");
          }
          const exerciseSessionId = exerciseSession.exercise_session_id;
          await Promise.all(
            exercise.sets.map((set: any, index: number) =>
              postData("/exerciseSet", {
                exercise_session_id: exerciseSessionId,
                weight_kg: set.kg,
                reps: set.reps,
                order: index + 1,
              }),
            ),
          );
        } catch (exerciseError) {
          console.error(
            `error creating exerciseSet ${exercise.exercise_id}:`,
            exerciseError,
          );
        }
      }
    } catch (error) {
      console.error("Error en onSave:", error);
    }
    navigation.goBack();
  };

  const onCancel = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.navigationHeader}>
          <Pressable onPress={onCancel} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Cancel</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Create Routine</Text>
          <Pressable
            onPress={() => onSave(appUser?.user_id || "")}
            style={styles.saveButton}
          >
            <Text style={styles.saveButtonText}>Save</Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.titleSection}>
            <Text style={styles.sectionTitle}>Routine Details</Text>
            <TextInput
              style={styles.titleInput}
              placeholder="Enter routine title"
              placeholderTextColor="#888"
              value={title}
              onChangeText={(text) => setTitle(text)}
            />
          </View>

          {selectedExercises.length > 0 && (
            <View style={styles.exercisesSection}>
              <Text style={styles.sectionTitle}>Exercises</Text>
              {selectedExercises.map((ex: any, index) => (
                <View
                  key={`${ex.exercise_id}-${index}`}
                  style={styles.exerciseCard}
                >
                  <View style={styles.exerciseHeader}>
                    <GetImage
                      path={ex.image_url}
                      style={styles.exerciseImage}
                    />
                    <Text style={styles.exerciseName}>{ex.name}</Text>
                  </View>

                  <View style={styles.setLabels}>
                    <Text style={[styles.setLabel, styles.colSet]}>SET</Text>
                    <Text style={[styles.setLabel, styles.colKg]}>KG</Text>
                    <Text style={[styles.setLabel, styles.colReps]}>REPS</Text>
                  </View>

                  {ex.sets.map((set: any, idx: number) => (
                    <View key={idx} style={styles.setRow}>
                      <Text style={[styles.setNumber, styles.colSet]}>
                        {idx + 1}
                      </Text>
                      <TextInput
                        style={[styles.setInput, styles.colKg]}
                        placeholder="0"
                        keyboardType="decimal-pad"
                        value={set.kg.toString()}
                        onChangeText={(text) => {
                          const value = parseFloat(text);
                          updateSet(
                            ex.exercise_id,
                            idx,
                            "kg",
                            isNaN(value) ? 0 : value,
                          );
                        }}
                        onBlur={() => {
                          const rounded = parseFloat(set.kg.toFixed(2));
                          updateSet(ex.exercise_id, idx, "kg", rounded);
                        }}
                      />
                      <TextInput
                        style={[styles.setInput, styles.colReps]}
                        keyboardType="numeric"
                        value={set.reps.toString()}
                        onChangeText={(text) => {
                          const value = parseInt(text) || 0;
                          updateSet(ex.exercise_id, idx, "reps", value);
                        }}
                      />
                    </View>
                  ))}

                  <Pressable
                    style={styles.addSetButton}
                    onPress={() => addSetToExercise(ex.exercise_id)}
                  >
                    <Text style={styles.addSetButtonText}>+ Add Set</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}

          <View style={styles.addExerciseSection}>
            <Pressable style={styles.addExerciseButton} onPress={onAddExercise}>
              <Text style={styles.addExerciseText}>+ Add Exercise</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0A0E1A",
  },
  container: {
    flex: 1,
    backgroundColor: "#0A0E1A",
  },

  navigationHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#1A1F2E",
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    flex: 1,
    textAlign: "center",
  },
  saveButton: {
    padding: 8,
  },
  saveButtonText: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
  },

  // Scroll Container
  scrollContainer: {
    flex: 1,
  },

  // Title Section
  titleSection: {
    padding: 16,
    backgroundColor: "#1A1F2E",
    margin: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 12,
  },
  titleInput: {
    backgroundColor: "#16213E",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: "#FFFFFF",
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#333",
  },

  // Exercises Section
  exercisesSection: {
    paddingHorizontal: 16,
  },
  exerciseCard: {
    backgroundColor: "#1A1F2E",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#333",
  },
  exerciseHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  exerciseImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
    backgroundColor: "#FFFFFF",
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#667EEA",
  },

  // Set Labels and Rows
  setLabels: {
    flexDirection: "row",
    marginBottom: 8,
  },
  setLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#888",
    textAlign: "center",
  },
  setRow: {
    flexDirection: "row",
    backgroundColor: "#16213E",
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: "center",
  },
  setNumber: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
    textAlign: "center",
  },
  setInput: {
    color: "#FFFFFF",
    textAlign: "center",
    paddingVertical: 4,
    paddingHorizontal: 8,
    fontWeight: "bold",
    fontSize: 16,
    backgroundColor: "#1A1F2E",
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#333",
  },

  // Column widths
  colSet: {
    width: "30%",
  },
  colKg: {
    width: "35%",
  },
  colReps: {
    width: "35%",
  },

  // Add Set Button
  addSetButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  addSetButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },

  // Add Exercise Section
  addExerciseSection: {
    padding: 16,
    alignItems: "center",
  },
  addExerciseButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 40,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  addExerciseText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
