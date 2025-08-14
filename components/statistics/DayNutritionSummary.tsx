import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useGetApi } from "@/hooks/useGetApi";
import { Ionicons } from "@expo/vector-icons";

interface DayNutritionSummaryProps {
  routineDayId: number;
}

interface NutritionData {
  nutrition_id: number;
  calories: number;
  calories_target: number;
  proteins: number;
  proteins_target: number;
  carbs: number;
  carbs_target: number;
  fats: number;
  fats_target: number;
}

const DayNutritionSummary: React.FC<DayNutritionSummaryProps> = ({
  routineDayId,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [nutritionData, setNutritionData] = useState<NutritionData | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const { fetchData } = useGetApi();

  const fetchNutritionData = async () => {
    if (!routineDayId) return;

    setLoading(true);
    try {
      const data = await fetchData(`/nutritionGoal/routineDay/${routineDayId}`);
      setNutritionData(data[0]);
    } catch (error) {
      console.error("Error fetching nutrition data:", error);
      setNutritionData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isExpanded) {
      fetchNutritionData();
    }
  }, [isExpanded, routineDayId]);

  const getCaloriesProgress = () => {
    if (!nutritionData) return 0;
    return Math.round(
      (nutritionData.calories / nutritionData.calories_target) * 100,
    );
  };

  const getMacroProgress = (current: number, target: number) => {
    return Math.round((current / target) * 100);
  };

  return (
    <View style={styles.container}>
      <Pressable
        style={styles.header}
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <View style={styles.headerLeft}>
          <Ionicons name="nutrition" size={20} color="#48CAE4" />
          <Text style={styles.title}>Nutrition</Text>
        </View>
        <Ionicons
          name={isExpanded ? "chevron-up" : "chevron-down"}
          size={20}
          color="#8E8E93"
        />
      </Pressable>

      {isExpanded && (
        <View style={styles.content}>
          {loading ? (
            <ActivityIndicator size="small" color="#48CAE4" />
          ) : nutritionData ? (
            <View>
              <View style={styles.caloriesSection}>
                <Text style={styles.caloriesText}>
                  {nutritionData.calories} / {nutritionData.calories_target}{" "}
                  kcal
                </Text>
                <Text style={styles.progressText}>
                  {getCaloriesProgress()}% of goal
                </Text>
              </View>

              <View style={styles.macrosContainer}>
                <View style={styles.macroItem}>
                  <Text style={[styles.macroLabel, { color: "#667EEA" }]}>
                    Protein
                  </Text>
                  <Text style={styles.macroValue}>
                    {nutritionData.proteins}g / {nutritionData.proteins_target}g
                  </Text>
                  <Text style={styles.macroProgress}>
                    {getMacroProgress(
                      nutritionData.proteins,
                      nutritionData.proteins_target,
                    )}
                    %
                  </Text>
                </View>

                <View style={styles.macroItem}>
                  <Text style={[styles.macroLabel, { color: "#48CAE4" }]}>
                    Carbs
                  </Text>
                  <Text style={styles.macroValue}>
                    {nutritionData.carbs}g / {nutritionData.carbs_target}g
                  </Text>
                  <Text style={styles.macroProgress}>
                    {getMacroProgress(
                      nutritionData.carbs,
                      nutritionData.carbs_target,
                    )}
                    %
                  </Text>
                </View>

                <View style={styles.macroItem}>
                  <Text style={[styles.macroLabel, { color: "#F72585" }]}>
                    Fats
                  </Text>
                  <Text style={styles.macroValue}>
                    {nutritionData.fats}g / {nutritionData.fats_target}g
                  </Text>
                  <Text style={styles.macroProgress}>
                    {getMacroProgress(
                      nutritionData.fats,
                      nutritionData.fats_target,
                    )}
                    %
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            <Text style={styles.noData}>No nutrition data for this day</Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#1A1A2E",
    borderRadius: 12,
    marginBottom: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginLeft: 8,
    letterSpacing: 0.5,
  },
  content: {
    padding: 16,
    paddingTop: 0,
  },
  caloriesSection: {
    marginBottom: 16,
  },
  caloriesText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  progressText: {
    fontSize: 14,
    color: "#8E8E93",
  },
  macrosContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  macroItem: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: 4,
  },
  macroLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "uppercase",
  },
  macroValue: {
    fontSize: 12,
    color: "#FFFFFF",
    fontWeight: "500",
    marginBottom: 2,
  },
  macroProgress: {
    fontSize: 11,
    color: "#8E8E93",
  },
  noData: {
    fontSize: 14,
    color: "#8E8E93",
    textAlign: "center",
    fontStyle: "italic",
  },
});

export default DayNutritionSummary;
