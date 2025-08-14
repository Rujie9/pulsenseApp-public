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
import { useRouter } from "expo-router";

interface DayGymSummaryProps {
  routineDayId: number;
}

interface GymData {
  gym_session_id: number;
  title: string;
  status_id: number;
  exercises_count?: number;
  total_time?: number;
}

const DayGymSummary: React.FC<DayGymSummaryProps> = ({ routineDayId }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [gymData, setGymData] = useState<GymData | null>(null);
  const [loading, setLoading] = useState(false);
  const { fetchData } = useGetApi();
  const router = useRouter();

  const fetchGymData = React.useCallback(async () => {
    if (!routineDayId) return;

    setLoading(true);
    try {
      const data = await fetchData(`/gymSession/routineDay/${routineDayId}`);
      setGymData(data[0]);
    } catch (error) {
      console.error("Error fetching gym data:", error);
      setGymData(null);
    } finally {
      setLoading(false);
    }
  }, [routineDayId, fetchData]);

  useEffect(() => {
    if (isExpanded) {
      fetchGymData();
    }
  }, [isExpanded]);

  const getStatusText = (status: number) => {
    switch (status) {
      case 1:
        return "Completed";
      case 2:
        return "In Progress";
      case 3:
        return "Not Started";
      default:
        return "Unknown";
    }
  };

  const getStatusColor = (status: number) => {
    switch (status) {
      case 1:
        return "#48CAE4";
      case 2:
        return "#667EEA";
      case 3:
        return "#8E8E93";
      default:
        return "#8E8E93";
    }
  };

  const handleViewDetails = () => {
    if (gymData) {
      router.push({
        pathname: "/gym/[id]",
        params: {
          id: gymData.gym_session_id,
          routineDayId: routineDayId,
        },
      });
    }
  };

  return (
    <View style={styles.container}>
      <Pressable
        style={({ pressed }) => [
          styles.header,
          { opacity: pressed ? 0.8 : 1.0 },
        ]}
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <View style={styles.headerLeft}>
          <Ionicons name="barbell" size={20} color="#667EEA" />

          <Text style={styles.title}>Gym Session</Text>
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
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#667EEA" />
              <Text style={styles.loadingText}>Loading workout data...</Text>
            </View>
          ) : gymData ? (
            <View>
              <Text style={styles.sessionTitle}>{gymData.title}</Text>

              <View style={styles.statusContainer}>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(gymData.status_id) },
                  ]}
                >
                  <Text style={styles.statusText}>
                    {getStatusText(gymData.status_id)}
                  </Text>
                </View>
              </View>

              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <Ionicons name="fitness" size={16} color="#667EEA" />
                  <Text style={styles.statLabel}>Exercises</Text>
                  <Text style={styles.statValue}>
                    {gymData.exercises_count || 0}
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="time" size={16} color="#48CAE4" />

                  <Text style={styles.statValue}>
                    {gymData.total_time || 0} m
                  </Text>
                </View>
              </View>

              {/* Botón View Details */}
              <Pressable
                style={({ pressed }) => [
                  styles.viewDetailsButton,
                  { opacity: pressed ? 0.8 : 1.0 },
                ]}
                onPress={handleViewDetails}
              >
                <Ionicons name="eye" size={18} color="#FFFFFF" />
                <Text style={styles.viewDetailsText}>View All Exercises</Text>
                <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
              </Pressable>
            </View>
          ) : (
            <View style={styles.noDataContainer}>
              <Ionicons name="barbell-outline" size={32} color="#8E8E93" />
              <Text style={styles.noDataTitle}>No Workout Planned</Text>
              <Text style={styles.noDataSubtext}>
                No gym session scheduled for this day
              </Text>
            </View>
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
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#667EEA20",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    marginLeft: 8,
    fontWeight: "600",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  previewBadge: {
    backgroundColor: "#667EEA",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 12,
  },
  previewText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  content: {
    padding: 16,
    paddingTop: 0,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
  },
  loadingText: {
    fontSize: 14,
    color: "#8E8E93",
    marginLeft: 8,
  },
  sessionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  statusContainer: {
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statsContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#16213E",
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  statLabel: {
    fontSize: 12,
    color: "#8E8E93",
    marginLeft: 6,
    flex: 1,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  viewDetailsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#667EEA",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    shadowColor: "#667EEA",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  viewDetailsText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
    marginHorizontal: 8,
    letterSpacing: 0.5,
  },
  noDataContainer: {
    alignItems: "center",
    paddingVertical: 24,
  },
  noDataTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginTop: 8,
    marginBottom: 4,
  },
  noDataSubtext: {
    fontSize: 14,
    color: "#8E8E93",
    textAlign: "center",
    fontStyle: "italic",
  },
});

export default DayGymSummary;
