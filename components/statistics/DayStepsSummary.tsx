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

interface DayStepsSummaryProps {
  routineDayId: number;
}

interface StepsData {
  cardio_id: number;
  current: number;
  objective: number;
  distance_m: number;
  calories_burned: number;
}

const DayStepsSummary: React.FC<DayStepsSummaryProps> = ({ routineDayId }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [stepsData, setStepsData] = useState<StepsData | null>(null);
  const [loading, setLoading] = useState(false);
  const { fetchData } = useGetApi();

  const fetchStepsData = async () => {
    if (!routineDayId) return;

    setLoading(true);
    try {
      const data = await fetchData(`/cardio/routineDay/${routineDayId}`);
      setStepsData(data[0]);
    } catch (error) {
      console.error("Error fetching steps data:", error);
      setStepsData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isExpanded) {
      fetchStepsData();
    }
  }, [isExpanded, routineDayId]);

  const getStepsProgress = () => {
    if (!stepsData) return 0;
    return Math.round((stepsData.current / stepsData.objective) * 100);
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 100) return "#48CAE4";
    if (progress >= 70) return "#667EEA";
    if (progress >= 40) return "#F72585";
    return "#8E8E93";
  };

  return (
    <View style={styles.container}>
      <Pressable
        style={styles.header}
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <View style={styles.headerLeft}>
          <Ionicons name="footsteps" size={20} color="#F72585" />
          <Text style={styles.title}>Daily Steps</Text>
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
            <ActivityIndicator size="small" color="#F72585" />
          ) : stepsData ? (
            <View>
              <View style={styles.stepsSection}>
                <Text style={styles.stepsCount}>
                  {stepsData.current.toLocaleString()}
                </Text>
                <Text style={styles.stepsTarget}>
                  / {stepsData.objective.toLocaleString()} steps
                </Text>
                <View style={styles.progressContainer}>
                  <View
                    style={[
                      styles.progressBar,
                      {
                        width: `${Math.min(getStepsProgress(), 100)}%`,
                        backgroundColor: getProgressColor(getStepsProgress()),
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.progressText,
                    { color: getProgressColor(getStepsProgress()) },
                  ]}
                >
                  {getStepsProgress()}% of goal
                </Text>
              </View>

              <View style={styles.detailsContainer}>
                <View style={styles.detailItem}>
                  <Ionicons name="location" size={16} color="#8E8E93" />
                  <Text style={styles.detailText}>
                    {stepsData.distance_m.toFixed(1)} m
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="flame" size={16} color="#8E8E93" />
                  <Text style={styles.detailText}>
                    {stepsData.calories_burned} cal
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            <Text style={styles.noData}>No steps data for this day</Text>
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
  stepsSection: {
    marginBottom: 16,
  },
  stepsCount: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  stepsTarget: {
    fontSize: 16,
    color: "#8E8E93",
    marginBottom: 12,
  },
  progressContainer: {
    height: 8,
    backgroundColor: "#2A2A3E",
    borderRadius: 4,
    marginBottom: 8,
  },
  progressBar: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "600",
  },
  detailsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailText: {
    fontSize: 14,
    color: "#8E8E93",
    marginLeft: 6,
    fontWeight: "500",
  },
  noData: {
    fontSize: 14,
    color: "#8E8E93",
    textAlign: "center",
    fontStyle: "italic",
  },
});

export default DayStepsSummary;
