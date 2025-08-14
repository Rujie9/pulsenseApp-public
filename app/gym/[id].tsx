import React, { useEffect, useState, useRef } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import { useGetApi } from "@/hooks/useGetApi";
import { usePostApi } from "@/hooks/usePostApi";
import { usePatchApi } from "@/hooks/usePatchApi";
import { Stack } from "expo-router";
import { Modalize } from "react-native-modalize";
import GetHeaderTimer from "@/components/gym/GetHeaderTimer";
import GetSetInput from "@/components/gym/GetSetInput";
import GetStatusButton from "@/components/gym/GetStatusButton";
import GetImage from "@/components/GetImage";
import { Ionicons } from "@expo/vector-icons";
type RootStackParamList = {
  NewRoutine: undefined;
  AddExercises: {
    onGoBack: (data: any[]) => void; // array de ejercicios completos
  };
};
export default function Routine() {
  const { id, routineDayId } = useLocalSearchParams();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const timerId = Array.isArray(id) ? id[0] : id;
  const { loading, fetchData, getCache } = useGetApi();
  const { postData } = usePostApi();
  const { patchData } = usePatchApi();
  //modal
  const modalizeRef = useRef<Modalize>(null);
  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(
    null,
  );
  const openModalize = (exerciseId: number) => {
    setSelectedExerciseId(exerciseId);
    modalizeRef.current?.open();
  };

  const closeModalize = (fromOnClose = false) => {
    if (!fromOnClose) {
      modalizeRef.current?.close();
    }
    setSelectedExerciseId(null);
  };

  const handleRemoveExercise = () => {
    if (selectedExerciseId !== null) {
      setExerciseSession((prev) =>
        prev.filter((ex) => ex.exercise_id !== selectedExerciseId),
      );
      setExerciseData((prev) => {
        const newData = { ...prev };
        delete newData[selectedExerciseId];
        return newData;
      });
      setExerciseSetData((prev) => {
        const newData = { ...prev };
        Object.keys(newData).forEach((sessionId) => {
          if (
            exerciseSession.find(
              (ex) =>
                ex.exercise_session_id === Number(sessionId) &&
                ex.exercise_id === selectedExerciseId,
            )
          ) {
            delete newData[Number(sessionId)];
          }
        });
        return newData;
      });
    }
    closeModalize();
  };

  // States for gym session and exercises
  const [gymSession, setGymSession] = useState<any>(null);
  const [exerciseSession, setExerciseSession] = useState<any[]>([]);
  const [exerciseSetData, setExerciseSetData] = useState<Record<number, any[]>>(
    {},
  );
  const [exerciseData, setExerciseData] = useState<Record<number, any>>({});
  const onBack = async (data: any[]) => {
    try {
      const newSessions: any[] = [];
      const newSetsData: Record<number, any[]> = {};
      const newExerciseData: Record<number, any> = {};

      let lastOrder =
        exerciseSession.length > 0
          ? Math.max(...exerciseSession.map((s) => s.order))
          : 0;

      for (const exercise of data) {
        const createdSession = await postData("/exerciseSession", {
          gym_session_id: Number(id),
          exercise_id: exercise.exercise_id,
          order: ++lastOrder,
        });

        if (!createdSession) {
          throw new Error("No se pudo crear la sesión de ejercicio.");
        }

        // Crear un set por defecto para cada nuevo ejercicio
        const createdSet = await postData("/exerciseSet", {
          exercise_session_id: createdSession.exercise_session_id,
          order: 1,
          status_id: 3,
          rest_seconds: 0,
        });

        if (!createdSet) {
          throw new Error("No se pudo crear un set.");
        }

        newSessions.push({
          exercise_session_id: createdSession.exercise_session_id,
          exercise_id: exercise.exercise_id,
          order: createdSession.order,
        });
        newSetsData[createdSession.exercise_session_id] = [createdSet];
        newExerciseData[exercise.exercise_id] = exercise;
      }

      // Actualizar estados con los datos y IDs reales
      setExerciseSession((prev) => [...prev, ...newSessions]);
      setExerciseData((prev) => ({ ...prev, ...newExerciseData }));
      setExerciseSetData((prev) => ({ ...prev, ...newSetsData }));
    } catch (error) {
      throw error;
    }
  };
  const onAddExercise = () => {
    navigation.navigate("AddExercises", {
      onGoBack: (data: any[]) => {
        onBack(data);
      },
    });
  };
  useEffect(() => {
    getGymSession();
    getExerciceSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const getGymSession = async () => {
    // 1. Intenta obtener datos del caché primero
    const cached = await getCache(`/gymSession/${id}`);
    if (cached) {
      setGymSession(cached);
    }

    // 2. Luego intenta obtener datos frescos de la API
    const result = await fetchData(`/gymSession/${id}`);
    if (result) {
      setGymSession(result);
      return result;
    } else if (!cached) {
      setGymSession(null);
      console.error("Failed to fetch gym session data");
    }
  };
  const createGymSession = async () => {
    try {
      const newGymSession = await postData("/gymSession", {
        active: 1,
        title: gymSession?.title,
        status: 3,
        user_id: gymSession?.user_id,
      });
      if (!newGymSession) {
        throw new Error("cant create gym session");
      }

      const newGymSessionId = newGymSession.gym_session_id;

      for (const session of exerciseSession) {
        const newExerciseSession = await postData("/exerciseSession", {
          gym_session_id: newGymSessionId,
          exercise_id: session.exercise_id,
          order: session.order,
        });
        if (!newExerciseSession) {
          throw new Error(`Can't create ${session.exercise_id}`);
        }

        // Save sets for each exercise session
        const exerciseSets = exerciseSetData[session.exercise_session_id];
        for (const setItem of exerciseSets) {
          const newSet = await postData("/exerciseSet", {
            exercise_session_id: newExerciseSession.exercise_session_id,
            order: setItem.order,
            prev_weight: setItem.weight_kg,
            prev_reps: setItem.reps,
            status_id: 3,
            rest_seconds: setItem.rest_seconds || 0, // Default rest time if not provided
          });

          if (!newSet) {
            throw new Error(`cant't create ${session.exercise_session_id}`);
          }
        }
      }
      const saveGymSession = await patchData(`/gymSession/${id}`, {
        active: 0,
        routineDayId: routineDayId,
      });
      if (!saveGymSession) {
        throw new Error("cant't save gym session");
      }
    } catch (error) {
      console.error("Error en onSave:", error);
    }
  };
  const getExerciceSession = async () => {
    // 1. Intenta obtener todo del caché primero
    const cachedSessions = await getCache(`/exerciseSession/gymSession/${id}`);
    if (cachedSessions) {
      setExerciseSession(cachedSessions);

      // Carga datos de ejercicios y sets desde el caché
      for (const item of cachedSessions) {
        // Ejercicio
        const cachedExercise = await getCache(`/exercise/${item.exercise_id}`);
        if (cachedExercise) {
          setExerciseData((prev) => ({
            ...prev,
            [item.exercise_id]: cachedExercise,
          }));
        }
        // Sets
        const cachedSets = await getCache(
          `/exerciseSet/exerciseSession/${item.exercise_session_id}`,
        );
        if (cachedSets) {
          setExerciseSetData((prev) => ({
            ...prev,
            [item.exercise_session_id]: cachedSets,
          }));
        }
      }
    }

    // 2. Luego intenta obtener datos frescos de la API
    const result = await fetchData(`/exerciseSession/gymSession/${id}`);
    if (result) {
      setExerciseSession(result);

      // Actualiza datos de ejercicios y sets con la API
      for (const item of result) {
        // Ejercicio
        const exercise = await fetchData(`/exercise/${item.exercise_id}`);
        if (exercise) {
          setExerciseData((prev) => ({
            ...prev,
            [item.exercise_id]: exercise,
          }));
        }
        // Sets
        const sets = await fetchData(
          `/exerciseSet/exerciseSession/${item.exercise_session_id}`,
        );
        if (sets) {
          setExerciseSetData((prev) => ({
            ...prev,
            [item.exercise_session_id]: sets,
          }));
        }
      }
    } else if (!cachedSessions) {
      setExerciseSession([]);
    }
  };

  const handleSave = async () => {
    navigation.goBack();
    createGymSession();
    console.log("Rutina obtenida", exerciseSession);
    console.log("Rutina obtenida", exerciseData);
    console.log("Rutina obtenida", exerciseSetData);
  };
  const addSetToExercise = async (exercise_session_id: number) => {
    // Calcula el nuevo orden
    const prevSets = exerciseSetData[exercise_session_id] || [];
    const newOrder = prevSets.length + 1;

    // Haz el POST a la API
    const createdSet = await postData("/exerciseSet", {
      exercise_session_id: exercise_session_id,
      order: newOrder,
      status_id: 3,
      rest_seconds: 0,
      prev_weight: 0,
      prev_reps: 0,
    });

    if (!createdSet) {
      // Maneja el error si falla el post
      return;
    }

    // Guarda el set real en el estado
    setExerciseSetData((prev) => ({
      ...prev,
      [exercise_session_id]: [...prevSets, createdSet],
    }));
  };
  const headerRight = () => (
    <Pressable
      onPress={handleSave}
      style={({ pressed }) => [
        {
          marginRight: 16,
          backgroundColor: pressed ? "#764BA2" : "#667EEA",
          paddingHorizontal: 20,
          paddingVertical: 10,
          borderRadius: 12,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 4,
          elevation: 4,
        },
      ]}
    >
      <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 16 }}>
        Save
      </Text>
    </Pressable>
  );

  if (loading && exerciseSession.length === 0) {
    return (
      <>
        <Stack.Screen
          options={{
            headerShown: true,
            title: "Workout Session",
            headerStyle: {
              backgroundColor: "#0A0E1A",
            },
            headerTintColor: "#FFFFFF",
            headerTitleStyle: {
              fontWeight: "700",
              fontSize: 18,
            },
            headerRight,
          }}
        />
        <View style={styles.container}>
          <ActivityIndicator size="large" color="#667EEA" />
        </View>
      </>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Workout Session",
          headerStyle: {
            backgroundColor: "#0A0E1A",
          },
          headerTintColor: "#FFFFFF",
          headerTitleStyle: {
            fontWeight: "700",
            fontSize: 18,
          },
          headerRight,
        }}
      />
      <GetHeaderTimer timerId={timerId} />
      <FlatList
        data={exerciseSession}
        keyExtractor={(item) => item.order}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          // Add Exercise Button inside the scroll
          <View style={styles.addExerciseContainer}>
            <Pressable
              style={({ pressed }) => [
                styles.addExerciseButton,
                pressed && { opacity: 0.7 },
              ]}
              onPress={onAddExercise}
            >
              <Text style={styles.addExerciseText}>+ Add exercise</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.exerciseContainer}>
            <View style={styles.header}>
              {exerciseData[item.exercise_id] ? (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    width: "70%",
                  }}
                >
                  <GetImage
                    path={exerciseData[item.exercise_id]?.image_url}
                    style={styles.image}
                  />
                  <Text style={styles.text}>
                    {exerciseData[item.exercise_id]?.name}
                  </Text>
                </View>
              ) : (
                <Text>No exercise found</Text>
              )}
              <Pressable
                style={styles.menuButton}
                onPress={() => openModalize(item.exercise_id)}
              >
                <Ionicons name="ellipsis-vertical" size={28} color="#fff" />
              </Pressable>
            </View>
            <View style={styles.setContainer}>
              {/* ...set header... */}
              <View style={styles.setHeader}>
                <Text style={[styles.title, styles.colSet]}>SET</Text>
                <Text style={[styles.title, styles.colPrevious]}>LAST</Text>
                <Text style={[styles.title, styles.colKg]}>KG</Text>
                <Text style={[styles.title, styles.colReps]}>REPS</Text>
                <View
                  style={[
                    { marginTop: 2, width: 50, alignItems: "center" },
                    styles.colStatus,
                  ]}
                >
                  <Ionicons name={"checkmark"} size={18} color={"#fff"} />
                </View>
              </View>
              <FlatList
                data={exerciseSetData[item.exercise_session_id] || []}
                keyExtractor={(setItem) => setItem.exercise_set_id.toString()}
                renderItem={({ item: setItem }) => (
                  <View style={styles.setRow}>
                    <Text style={[styles.setText, styles.colSet]}>
                      {setItem.order}
                    </Text>
                    <View
                      style={{
                        justifyContent: "center",
                        alignItems: "center",
                        height: 25,
                        width: "30%",
                      }}
                    >
                      <Text
                        style={[
                          styles.setText,
                          { fontSize: 14, textAlign: "center" },
                        ]}
                      >
                        {setItem.prev_reps == null
                          ? "-"
                          : `${setItem.prev_reps} x ${setItem.prev_weight} kg`}
                      </Text>
                    </View>
                    <GetSetInput
                      style={[styles.textInput, styles.colKg]}
                      selection={"weight_kg"}
                      id={setItem.exercise_set_id}
                    />
                    <GetSetInput
                      style={[styles.textInput, styles.colReps]}
                      selection={"reps"}
                      id={setItem.exercise_set_id}
                    />
                    <View
                      style={[
                        { width: 50, alignItems: "center" },
                        styles.colStatus,
                      ]}
                    >
                      <GetStatusButton
                        initialStatus={setItem.status_id}
                        id={setItem.exercise_set_id}
                      />
                    </View>
                  </View>
                )}
              />
              {/* Botón para añadir set */}
            </View>
            <Pressable
              style={({ pressed }) => [
                styles.addSetButton,
                pressed && { opacity: 0.7 },
              ]}
              onPress={() => addSetToExercise(item.exercise_session_id)}
            >
              <Text
                style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 16 }}
              >
                + Add Set
              </Text>
            </Pressable>
          </View>
        )}
      />
      <Modalize
        ref={modalizeRef}
        adjustToContentHeight
        handleStyle={{ backgroundColor: "#667EEA" }}
        modalStyle={{
          backgroundColor: "#0A0E1A",
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
        }}
        onClose={() => closeModalize(true)}
      >
        <View style={{ padding: 24 }}>
          <Pressable
            style={styles.modalButton}
            onPress={() => {
              // Opción 1
              closeModalize();
            }}
          >
            <Text style={styles.modalButtonText}>Edit Exercise</Text>
          </Pressable>
          <Pressable
            style={styles.modalButton}
            onPress={() => {
              // Opción 2
              closeModalize();
            }}
          >
            <Text style={styles.modalButtonText}>View Details</Text>
          </Pressable>
          <Pressable
            style={[styles.modalButton, { backgroundColor: "#FF4757" }]}
            onPress={handleRemoveExercise}
          >
            <Text style={[styles.modalButtonText, { color: "#FFFFFF" }]}>
              Remove Exercise
            </Text>
          </Pressable>
        </View>
      </Modalize>
    </View>
  );
}
// ...existing code...

const styles = StyleSheet.create({
  addSetButton: {
    marginTop: 8,
    backgroundColor: "#667EEA",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  //modal
  modalButton: {
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: "#16213E",
    alignItems: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  modalButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  addExerciseContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 40,
  },
  addExerciseButton: {
    backgroundColor: "#667EEA",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 48,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  addExerciseText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  container: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    height: "100%",
    backgroundColor: "#0A0E1A",
  },
  exerciseContainer: {
    height: "auto",
    backgroundColor: "#16213E",
    borderRadius: 16,
    marginVertical: 12,
    padding: 16,
    borderWidth: 0,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  //CONTAINER HEADER
  header: {
    flex: 1,
    flexDirection: "row",
    width: "100%",
    alignItems: "center",
    backgroundColor: "transparent",
    marginBottom: 12,
  },
  image: {
    backgroundColor: "#48CAE4",
    width: 64,
    height: 64,
    borderRadius: 16,
    marginRight: 16,
  },
  text: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  menuButton: {
    marginLeft: "auto",
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#1A1A2E",
  },
  setContainer: {
    justifyContent: "flex-start",
    backgroundColor: "#1A1A2E",
    borderRadius: 12,
    marginBottom: 16,
    padding: 12,
  },
  setHeader: {
    flexDirection: "row",
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#2A2A3E",
  },
  setRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  colSet: {
    width: "15%",
    height: 25,
    textAlign: "center",
  },
  colPrevious: {
    width: "30%",
    height: 25,
    textAlign: "center",
  },
  colKg: {
    width: "20%",
    height: 25,
    textAlign: "center",
  },
  colReps: {
    height: 25,
    width: "20%",
    textAlign: "center",
  },
  colStatus: {
    height: 25,
    width: "15%",
    textAlign: "center",
  },
  textInput: {
    color: "#FFFFFF",
    backgroundColor: "transparent",
    fontWeight: "700",
    fontSize: 16,
    minWidth: 40,
    marginBottom: 4,
    textAlign: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#8E8E93",
    letterSpacing: 0.5,
  },
  setText: {
    fontSize: 16,
    color: "#FFFFFF",
    fontWeight: "600",
    textAlign: "center",
  },
});
