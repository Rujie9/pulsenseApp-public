import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useGetApi } from "@/hooks/useGetApi";
import DayGymSummary from "./DayGymSummary";
import DayNutritionSummary from "./DayNutritionSummary";
import DayStepsSummary from "./DayStepsSummary";

interface WeekCalendarProps {
  routine_id: number;
}

interface DayData {
  date: Date;
  dayNumber: number;
  dayName: string;
  isToday: boolean;
  status: number;
  isLoading: boolean;
  routineDayId?: number;
}

const WeekCalendar: React.FC<WeekCalendarProps> = ({ routine_id }) => {
  const [weekDays, setWeekDays] = useState<DayData[]>([]);
  const [selectedDay, setSelectedDay] = useState<DayData | null>(null);
  const { fetchData } = useGetApi();

  const getCurrentWeekDays = (): DayData[] => {
    const today = new Date();
    const currentDay = today.getDay();
    const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;

    const days: DayData[] = [];
    const dayNames = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + mondayOffset + i);

      const isToday = date.toDateString() === today.toDateString();

      days.push({
        date,
        dayNumber: date.getDate(),
        dayName: dayNames[i],
        isToday,
        status: 3,
        isLoading: true,
      });
    }

    return days;
  };

  // Función para formatear fecha a yyyy-mm-dd
  const formatDate = (date: Date): string => {
    return date.toISOString().split("T")[0];
  };

  // Función para obtener el estado de una rutina específica
  const fetchRoutineDay = React.useCallback(
    async (date: Date, dayIndex: number) => {
      const formattedDate = formatDate(date);
      const path = `/routineDay/date/${routine_id}/${formattedDate}`;

      try {
        const data = await fetchData(path);

        setWeekDays((prevDays) =>
          prevDays.map((day, index) =>
            index === dayIndex
              ? {
                  ...day,
                  status: data[0] && data[0].status_id ? data[0].status_id : 3, // Si no hay data, asumimos incomplete
                  routineDayId:
                    data[0] && data[0].routine_day_id
                      ? data[0].routine_day_id
                      : undefined,
                  isLoading: false,
                }
              : day,
          ),
        );
      } catch {
        // En caso de error o no encontrar rutina, establecemos como incomplete
        setWeekDays((prevDays) =>
          prevDays.map((day, index) =>
            index === dayIndex ? { ...day, status: 3, isLoading: false } : day,
          ),
        );
      }
    },
    [routine_id, fetchData],
  );

  // Función para manejar la selección de un día
  const handleDayPress = (day: DayData) => {
    setSelectedDay(
      selectedDay?.date.toDateString() === day.date.toDateString() ? null : day,
    );
  };

  // Función para obtener el color según el estado
  const getStatusColor = (status: number, isToday: boolean = false) => {
    if (isToday) {
      switch (status) {
        case 1:
          return "#667EEA"; // Púrpura para completado hoy
        case 2:
          return "#764BA2"; // Púrpura más oscuro para parcialmente completado hoy
        case 3:
          return "#667EEA"; // Púrpura para incompleto hoy (día actual)
        default:
          return "#667EEA";
      }
    } else {
      switch (status) {
        case 1:
          return "#48CAE4"; // Azul cyan para completado
        case 2:
          return "#667EEA"; // Púrpura para parcialmente completado
        case 3:
          return "#16213E"; // Azul oscuro para incompleto
        default:
          return "#16213E";
      }
    }
  };

  // Función para obtener el color del texto
  const getTextColor = (status: number, isToday: boolean = false) => {
    if (isToday || status === 1 || status === 2) {
      return "#FFFFFF";
    }
    return "#8E8E93";
  };

  // Inicializar los días de la semana
  useEffect(() => {
    const days = getCurrentWeekDays();
    setWeekDays(days);

    // Fetch data para cada día
    days.forEach((day, index) => {
      fetchRoutineDay(day.date, index);
    });
  }, []);

  const renderCheckIcon = (status: number) => {
    if (status === 1) {
      return (
        <View style={styles.checkIcon}>
          <Text style={styles.checkText}>✓</Text>
        </View>
      );
    }
    return null;
  };

  const renderStatusIndicator = (status: number, isLoading: boolean) => {
    if (isLoading) {
      return <ActivityIndicator size="small" color="#667EEA" />;
    }

    return (
      <View
        style={[
          styles.statusIndicator,
          { backgroundColor: status === 1 ? "#FFFFFF" : "transparent" },
        ]}
      >
        {status === 1 && renderCheckIcon(status)}
      </View>
    );
  };

  const renderDayDetails = () => {
    if (!selectedDay) return null;

    const formatDate = (date: Date) => {
      return date.toLocaleDateString("en-EN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    };

    return (
      <View style={styles.dayDetailsContainer}>
        <View style={styles.dayDetailsHeader}>
          <Text style={styles.dayDetailsTitle}>
            {formatDate(selectedDay.date)}
          </Text>
          <Pressable
            style={styles.closeButton}
            onPress={() => setSelectedDay(null)}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </Pressable>
        </View>

        {selectedDay.isToday && (
          <Text style={styles.todayIndicator}>📅 Today</Text>
        )}

        {/* Componentes desplegables solo si hay routineDayId */}
        {selectedDay.routineDayId ? (
          <View style={styles.expandablesContainer}>
            <DayGymSummary routineDayId={selectedDay.routineDayId} />
            <DayNutritionSummary routineDayId={selectedDay.routineDayId} />
            <DayStepsSummary routineDayId={selectedDay.routineDayId} />
          </View>
        ) : (
          <View style={styles.noDataContainer}>
            <Text style={styles.noDataText}>
              No routine data available for this day
            </Text>
            <Text style={styles.noDataSubtext}>
              Start tracking your progress to see detailed insights here!
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>YOUR WEEK</Text>
        <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1.0 }]}>
          <Text style={styles.viewVisits}>Check details</Text>
        </Pressable>
      </View>

      <View style={styles.weekContainer}>
        {weekDays.map((day, index) => (
          <Pressable
            key={index}
            style={({ pressed }) => [
              styles.dayContainer,
              {
                backgroundColor: getStatusColor(day.status, day.isToday),
                opacity: pressed ? 0.8 : 1.0,
              },
            ]}
            onPress={() => handleDayPress(day)}
          >
            <Text
              style={[
                styles.dayNumber,
                { color: getTextColor(day.status, day.isToday) },
              ]}
            >
              {day.dayNumber}
            </Text>
            <Text
              style={[
                styles.dayName,
                { color: getTextColor(day.status, day.isToday) },
              ]}
            >
              {day.dayName}
            </Text>

            {renderStatusIndicator(day.status, day.isLoading)}
          </Pressable>
        ))}
      </View>

      {renderDayDetails()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    backgroundColor: "transparent",
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  viewVisits: {
    fontSize: 16,
    color: "#667EEA",
    fontWeight: "600",
  },
  weekContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 0,
  },
  dayContainer: {
    width: "13%", // 100% / 7 días ≈ 14.28%, pero 13% deja espacio para margins
    maxWidth: 70,
    minWidth: 40,
    height: 85,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: "0.5%", // Margen proporcional también
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  dayName: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statusIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  checkIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#48CAE4",
    justifyContent: "center",
    alignItems: "center",
  },
  checkText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "bold",
  },
  dayDetailsContainer: {
    backgroundColor: "#16213E",
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  dayDetailsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  dayDetailsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    flex: 1,
  },
  closeButton: {
    backgroundColor: "#667EEA",
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#8E8E93",
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  todayIndicator: {
    fontSize: 16,
    color: "#667EEA",
    fontWeight: "600",
    marginBottom: 12,
  },
  dayDetailsDescription: {
    fontSize: 14,
    color: "#8E8E93",
    lineHeight: 20,
  },
  expandablesContainer: {
    marginTop: 16,
  },
  noDataContainer: {
    backgroundColor: "#16213E",
    borderRadius: 12,
    padding: 20,
    marginTop: 16,
    alignItems: "center",
  },
  noDataText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#8E8E93",
    textAlign: "center",
    marginBottom: 8,
  },
  noDataSubtext: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
  },
});

export default WeekCalendar;
