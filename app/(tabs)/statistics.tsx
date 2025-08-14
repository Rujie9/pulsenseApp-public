import React from "react";
import {
  SafeAreaView,
  StyleSheet,
  StatusBar,
  ScrollView,
  View,
  TouchableOpacity,
  Text,
  ActivityIndicator,
} from "react-native";

import WeekCalendar from "../../components/statistics/WeekCalendar";
import UserTargetsCard from "../../components/statistics/UserTargetsCard";
import { useAppUserContext } from "@/hooks/AppUserContext";
import { useRouter } from "expo-router";
import { supabase } from "@/hooks/supabaseClient";

export default function StatisticsScreen() {
  const { appUser, routine, loading, error } = useAppUserContext();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      console.log("👋 Cerrando sesión...");
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Error cerrando sesión:", error);
      }
      // El AppUserContext se encargará de limpiar los datos
      // y el _layout.tsx redirigirá automáticamente al login
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  const handleProfilePress = () => {
    router.push("/ProfileScreen");
  };

  const calculateBMI = () => {
    if (appUser?.height_cm && appUser?.weight_kg) {
      const heightInM = appUser.height_cm / 100;
      const bmi = appUser.weight_kg / (heightInM * heightInM);
      return bmi.toFixed(1);
    }
    return null;
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return "👤";
    return name
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase())
      .join("")
      .slice(0, 2);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => window.location.reload()}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0E1A" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header de Usuario */}
        <TouchableOpacity
          style={styles.userHeader}
          onPress={handleProfilePress}
          activeOpacity={0.8}
        >
          <View style={styles.userHeaderContent}>
            {/* Avatar */}
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarText}>
                {getInitials(appUser?.name)}
              </Text>
            </View>

            {/* Información del Usuario */}
            <View style={styles.userInfo}>
              <Text style={styles.userName}>
                {appUser?.name || "Anonymous User"}
              </Text>
              <Text style={styles.userEmail}>{appUser?.email}</Text>
              <Text style={styles.userHandle}>@{appUser?.user_name}</Text>
            </View>

            {/* Icono de flecha */}
            <View style={styles.arrowContainer}>
              <Text style={styles.arrowIcon}>›</Text>
            </View>
          </View>

          {/* Estadísticas rápidas */}
          <View style={styles.quickStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {appUser?.weight_kg ? `${appUser.weight_kg}kg` : "---"}
              </Text>
              <Text style={styles.statLabel}>Weight</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {appUser?.height_cm ? `${appUser.height_cm}cm` : "---"}
              </Text>
              <Text style={styles.statLabel}>Height</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <Text style={styles.statValue}>{calculateBMI() || "---"}</Text>
              <Text style={styles.statLabel}>BMI</Text>
            </View>
          </View>
        </TouchableOpacity>
        {/* WeekCalendar mantenido */}
        <WeekCalendar routine_id={Number(routine?.routine_id)} />

        {/* User Targets Card */}
        <UserTargetsCard />
        {/* Sección de Actividad Reciente */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>

          <View style={styles.activityCard}>
            <View style={styles.activityIcon}>
              <Text style={styles.activityEmoji}>🏋️</Text>
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityTitle}>Welcome to Gym App!</Text>
              <Text style={styles.activityDescription}>
                Complete your profile to start using all features
              </Text>
              <Text style={styles.activityTime}>Now</Text>
            </View>
          </View>
        </View>

        {/* Sección de Estadísticas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Weekly Summary</Text>

          <View style={styles.weeklyStats}>
            <View style={styles.weeklyStatCard}>
              <Text style={styles.weeklyStatNumber}>0</Text>
              <Text style={styles.weeklyStatLabel}>Workouts</Text>
            </View>

            <View style={styles.weeklyStatCard}>
              <Text style={styles.weeklyStatNumber}>0</Text>
              <Text style={styles.weeklyStatLabel}>Exercises</Text>
            </View>

            <View style={styles.weeklyStatCard}>
              <Text style={styles.weeklyStatNumber}>0</Text>
              <Text style={styles.weeklyStatLabel}>Routines</Text>
            </View>
          </View>
        </View>

        {/* Sección de Acciones Rápidas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>📊</Text>
              <Text style={styles.actionText}>View Statistics</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>🎯</Text>
              <Text style={styles.actionText}>Set Goals</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>📱</Text>
              <Text style={styles.actionText}>Share Progress</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Botón de Logout */}
        <View style={styles.logoutContainer}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0A0E1A", // Mantengo el tema oscuro original
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  // Loading and Error Styles
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#FFFFFF", // Texto blanco para tema oscuro
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#FF4444",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },

  // User Header Styles (adaptado al tema oscuro)
  userHeader: {
    backgroundColor: "#1A1F2E", // Fondo oscuro
    borderRadius: 16,
    padding: 20,
    marginVertical: 16,
    marginHorizontal: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  userHeaderContent: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  avatarText: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF", // Texto blanco
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: "#B0B0B0", // Gris claro
    marginBottom: 2,
  },
  userHandle: {
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "500",
  },
  arrowContainer: {
    padding: 8,
  },
  arrowIcon: {
    fontSize: 24,
    color: "#666",
  },

  // Quick Stats Styles
  quickStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#333",
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#B0B0B0",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#333",
  },

  // Section Styles
  section: {
    marginBottom: 24,
    marginHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 16,
    marginLeft: 4,
  },

  // Activity Card Styles
  activityCard: {
    backgroundColor: "#1A1F2E",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#2A2F3E",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  activityEmoji: {
    fontSize: 24,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  activityDescription: {
    fontSize: 14,
    color: "#B0B0B0",
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: "#808080",
  },

  // Weekly Stats Styles
  weeklyStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  weeklyStatCard: {
    backgroundColor: "#1A1F2E",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    flex: 1,
    marginHorizontal: 4,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  weeklyStatNumber: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#007AFF",
    marginBottom: 8,
  },
  weeklyStatLabel: {
    fontSize: 12,
    color: "#B0B0B0",
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // Quick Actions Styles
  quickActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    backgroundColor: "#1A1F2E",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    flex: 1,
    marginHorizontal: 4,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: "#B0B0B0",
    textAlign: "center",
    fontWeight: "500",
  },

  // Logout Styles
  logoutContainer: {
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
  },
  logoutButton: {
    backgroundColor: "#FF4444",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: "center",
  },
  logoutText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
