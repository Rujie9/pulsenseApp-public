import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  Image,
  StyleSheet,
  TextInput,
} from "react-native";
import { Modalize } from "react-native-modalize";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGetApi } from "@/hooks/useGetApi";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";

type RootStackParamList = {
  NewRoutine: undefined;
  AddExercises: {
    onGoBack: (data: any[]) => void; // Cambiado a any[] o define el tipo exacto
  };
};
type AddExerciseRouteProp = RouteProp<RootStackParamList, "AddExercises">;

const musclesList = ["All Muscles", "Chest", "Quadriceps", "Hamstrings"];
export default function AddExercise() {
  const navigation = useNavigation();
  const route = useRoute<AddExerciseRouteProp>();
  const [muscleFilter, setMuscleFilter] = useState("All Muscles");
  const modalizeRef = useRef<Modalize>(null);

  const [selectedExercises, setSelectedExercises] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const { fetchData } = useGetApi();
  const [data, setData] = useState<any[]>([]);

  const getExercises = React.useCallback(async () => {
    const result = await fetchData("/exercise");
    if (result) {
      setData(result);
    } else {
      setData([]); // Limpia si falla o no hay datos
    }
  }, [fetchData]);

  useEffect(() => {
    getExercises();
  }, [getExercises]);
  //modal
  const openModal = () => {
    modalizeRef.current?.open();
  };

  const closeModal = () => {
    modalizeRef.current?.close();
  };
  const selectMuscle = (muscle: string) => {
    setMuscleFilter(muscle);
    closeModal();
  };
  // Filtrar ejercicios por búsqueda
  const filteredData = data
    ?.filter((item: any) =>
      item.name.toLowerCase().includes(search.toLowerCase()),
    )
    .filter((item: any) =>
      muscleFilter === "All Muscles"
        ? true
        : item.primary.some(
            (muscle: string) =>
              muscle.toLowerCase() === muscleFilter.toLowerCase(),
          ),
    );

  const onCancel = () => {
    navigation.goBack();
  };

  const onCreate = () => {
    if (selectedExercises.length > 0) {
      route.params?.onGoBack?.(selectedExercises);
      navigation.goBack();
    } else {
      alert("Select at least one exercise to create a routine.");
    }
  };

  const toggleSelect = (exercise: any) => {
    if (selectedExercises.some((e) => e.exercise_id === exercise.exercise_id)) {
      setSelectedExercises(
        selectedExercises.filter((e) => e.exercise_id !== exercise.exercise_id),
      );
    } else {
      setSelectedExercises([...selectedExercises, exercise]);
    }
  };
  const renderItem = ({ item }: { item: any }) => {
    const selected = selectedExercises.some(
      (e) => e.exercise_id === item.exercise_id,
    );

    return (
      <Pressable
        onPress={() => toggleSelect(item)}
        style={({ pressed }) => [
          styles.itemContainer,
          selected && styles.itemSelected,
          pressed && { opacity: 0.7 },
        ]}
      >
        <Image
          source={require("../assets/images/exercise/InclineBenchPressLow.png")}
          style={styles.image}
        />
        <View style={styles.textContainer}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.muscle}>
            {item.primary[0]}, {item.primary[1]}
          </Text>
        </View>
        {selected && <Text style={styles.checkmark}>✓</Text>}
      </Pressable>
    );
  };

  // ...

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header con navegación */}
        <View style={styles.navigationHeader}>
          <Pressable onPress={onCancel} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Cancel</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Add Exercise</Text>
          <Pressable onPress={onCreate} style={styles.createButton}>
            <Text style={styles.createButtonText}>Create</Text>
          </Pressable>
        </View>

        {/* Filtros y búsqueda */}
        <View style={styles.filtersSection}>
          <TextInput
            placeholder="Search exercise"
            placeholderTextColor="#888"
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
          />
          <Pressable style={styles.filterMuscleButton} onPress={openModal}>
            <Text style={styles.filterMuscleButtonText}>
              Filter: {muscleFilter}
            </Text>
          </Pressable>
        </View>

        {/* Lista de ejercicios */}
        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.exercise_id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />
      </View>
      <Modalize
        ref={modalizeRef}
        snapPoint={300}
        modalHeight={350}
        modalStyle={{ backgroundColor: "#1A1F2E" }}
      >
        {musclesList.map((muscle) => (
          <Pressable
            key={muscle}
            style={({ pressed }) => [
              styles.muscleItem,
              pressed && { opacity: 0.7 },
            ]}
            onPress={() => selectMuscle(muscle)}
          >
            <Text
              style={
                muscleFilter === muscle
                  ? styles.muscleSelected
                  : styles.muscleText
              }
            >
              {muscle}
            </Text>
          </Pressable>
        ))}
      </Modalize>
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

  // Navigation Header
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
  createButton: {
    padding: 8,
  },
  createButtonText: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
  },

  // Filters Section
  filtersSection: {
    padding: 16,
    backgroundColor: "#0A0E1A",
  },
  searchInput: {
    backgroundColor: "#1A1F2E",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: "#FFFFFF",
    fontSize: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#333",
  },
  filterMuscleButton: {
    backgroundColor: "#16213E",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#333",
  },
  filterMuscleButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },

  // List
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1A1F2E",
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333",
  },
  itemSelected: {
    backgroundColor: "#16213E",
    borderColor: "#007AFF",
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
    backgroundColor: "#FFFFFF",
  },
  textContainer: {
    flex: 1,
  },
  name: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  muscle: {
    color: "#888",
    fontSize: 14,
  },
  checkmark: {
    fontSize: 20,
    color: "#007AFF",
    marginRight: 10,
    fontWeight: "bold",
  },

  // Modal
  muscleItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
    backgroundColor: "#1A1F2E",
  },
  muscleText: {
    fontSize: 18,
    color: "#FFFFFF",
  },
  muscleSelected: {
    fontSize: 18,
    color: "#007AFF",
    fontWeight: "700",
  },
});
