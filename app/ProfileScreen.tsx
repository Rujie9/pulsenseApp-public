import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import { useAppUserContext } from "@/hooks/AppUserContext";
import { useRouter } from "expo-router";
import { supabase } from "@/hooks/supabaseClient";
import DateTimePicker from "@react-native-community/datetimepicker";

export default function ProfileScreen() {
  const { appUser, loading, updateAppUser } = useAppUserContext();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    gender: "",
    weight_kg: "",
    height_cm: "",
    birthday: "",
    activity: "",
    user_name: "",
  });

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Error en signOut:", error);
      }
    } catch (error) {
      console.error("Error en signOut:", error);
    }
  };

  React.useEffect(() => {
    if (appUser) {
      setFormData({
        name: appUser.name || "",
        gender: appUser.gender || "",
        weight_kg: appUser.weight_kg?.toString() || "",
        height_cm: appUser.height_cm?.toString() || "",
        birthday: appUser.birthday || "",
        activity: appUser.activity || "",
        user_name: appUser.user_name || "",
      });
    }
  }, [appUser]);

  const handleSave = async () => {
    try {
      await updateAppUser({
        name: formData.name,
        gender: formData.gender,
        weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
        height_cm: formData.height_cm ? parseFloat(formData.height_cm) : null,
        birthday: formData.birthday || null,
        activity: formData.activity,
        user_name: formData.user_name,
      });

      setEditing(false);
      Alert.alert("Success", "Profile updated successfully");
    } catch {
      Alert.alert("Error", "Could not update profile");
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setFormData((prev) => ({
        ...prev,
        birthday: selectedDate.toISOString().split("T")[0],
      }));
    }
  };

  const handleGoBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#0A0E1A" />
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0E1A" />

      <View style={styles.navigationHeader}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.userHeader}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {appUser?.name?.charAt(0).toUpperCase() || "👤"}
            </Text>
          </View>
          <Text style={styles.email}>{appUser?.email}</Text>
          <Text style={styles.provider}>Connected with your account</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Name</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, name: text }))
                }
                placeholder="Your name"
              />
            ) : (
              <Text style={styles.value}>
                {appUser?.name || "Not specified"}
              </Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Username</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.user_name}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, user_name: text }))
                }
                placeholder="Your username"
              />
            ) : (
              <Text style={styles.value}>
                {appUser?.user_name || "Not specified"}
              </Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Gender</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.gender}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, gender: text }))
                }
                placeholder="Male/Female/Other"
              />
            ) : (
              <Text style={styles.value}>
                {appUser?.gender || "Not specified"}
              </Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Peso (kg)</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.weight_kg}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, weight_kg: text }))
                }
                placeholder="Your weight in kg"
                keyboardType="numeric"
              />
            ) : (
              <Text style={styles.value}>
                {appUser?.weight_kg
                  ? `${appUser.weight_kg} kg`
                  : "Not specified"}
              </Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Altura (cm)</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.height_cm}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, height_cm: text }))
                }
                placeholder="Your height in cm"
                keyboardType="numeric"
              />
            ) : (
              <Text style={styles.value}>
                {appUser?.height_cm
                  ? `${appUser.height_cm} cm`
                  : "Not specified"}
              </Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Date of Birth</Text>
            {editing ? (
              <Pressable
                onPress={() => setShowDatePicker(true)}
                style={styles.dateButton}
              >
                <Text style={styles.dateButtonText}>
                  {formData.birthday || "Select date"}
                </Text>
              </Pressable>
            ) : (
              <Text style={styles.value}>
                {appUser?.birthday
                  ? new Date(appUser.birthday).toLocaleDateString()
                  : "Not specified"}
              </Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Activity Level</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.activity}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, activity: text }))
                }
                placeholder="Sedentary/Moderate/Active"
              />
            ) : (
              <Text style={styles.value}>
                {appUser?.activity || "Not specified"}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.actions}>
          {editing ? (
            <View style={styles.editActions}>
              <Pressable
                onPress={() => setEditing(false)}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleSave} style={styles.saveButton}>
                <Text style={styles.saveButtonText}>Save</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => setEditing(true)}
              style={styles.editButton}
            >
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </Pressable>
          )}

          <Pressable onPress={signOut} style={styles.signOutButton}>
            <Text style={styles.signOutButtonText}>Sign Out</Text>
          </Pressable>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={formData.birthday ? new Date(formData.birthday) : new Date()}
            mode="date"
            display="default"
            onChange={handleDateChange}
          />
        )}
      </ScrollView>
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
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#FFFFFF",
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
  headerSpacer: {
    width: 32,
  },

  userHeader: {
    alignItems: "center",
    padding: 20,
    backgroundColor: "#1A1F2E",
    marginBottom: 16,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  avatarText: {
    fontSize: 30,
    color: "white",
    fontWeight: "bold",
  },
  email: {
    fontSize: 16,
    color: "#FFFFFF",
    fontWeight: "600",
  },
  provider: {
    fontSize: 14,
    color: "#B0B0B0",
    marginTop: 5,
  },

  section: {
    backgroundColor: "#1A1F2E",
    padding: 20,
    marginBottom: 16,
    marginHorizontal: 16,
    borderRadius: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#FFFFFF",
  },

  field: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 5,
  },
  value: {
    fontSize: 16,
    color: "#B0B0B0",
  },
  input: {
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#2A2F3E",
    color: "#FFFFFF",
  },
  dateButton: {
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#2A2F3E",
  },
  dateButtonText: {
    fontSize: 16,
    color: "#FFFFFF",
  },

  actions: {
    padding: 20,
  },
  editActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  editButton: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
    marginHorizontal: 16,
  },
  editButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#34C759",
    padding: 15,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
    marginLeft: 10,
  },
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    backgroundColor: "#8E8E93",
    padding: 15,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
    marginRight: 10,
  },
  cancelButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  signOutButton: {
    backgroundColor: "#FF4444",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 16,
  },
  signOutButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});
