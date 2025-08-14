import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Pressable,
  ScrollView,
} from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { GetCaloriesRing } from "@/components/calories/GetCaloriesRing";
import { GetMacroCard } from "@/components/calories/GetMacroCard";
import { useGetApi } from "@/hooks/useGetApi";
const dark = {
  bg: "#0A0E1A",
  card: "#16213E",
  text: "#FFFFFF",
  subtext: "#8E8E93",
  accent: "#667EEA",
  protein: "#667EEA",
  carbs: "#48CAE4",
  fat: "#F72585",
  ringBg: "#1A1A2E",
  button: "#667EEA",
  buttonPressed: "#764BA2",
};

export default function CaloriesDashboard({
  foods = [
    {
      id: 1,
      name: "Blueberry Pancake",
      calories: 293,
      image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836",
    },
    {
      id: 2,
      name: "Tomato Salad",
      calories: 162,
      image: "https://images.unsplash.com/photo-1464306076886-debca5e8a6b0",
    },
  ],
}) {
  const {
    id,
    calories,
    caloriesGoal,
    protein,
    proteinGoal,
    carbs,
    carbsGoal,
    fat,
    fatGoal,
  } = useLocalSearchParams();
  const { loading, fetchData } = useGetApi();
  console.log(typeof id, id);
  return (
    <View style={{ flex: 1, backgroundColor: dark.bg }}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Nutrition Goals",
          headerStyle: {
            backgroundColor: "#0A0E1A",
          },
          headerTintColor: "#FFFFFF",
          headerTitleStyle: {
            fontWeight: "700",
            fontSize: 18,
          },
        }}
      />
      <ScrollView
        style={[styles.container, { backgroundColor: dark.bg }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { backgroundColor: dark.card }]}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.caloriesText}>
                <Text style={{ color: dark.accent }}>{calories}</Text>
                <Text style={{ color: dark.subtext, fontSize: 28 }}>
                  /{caloriesGoal}
                </Text>
              </Text>
              <Text style={[styles.subtext, { color: dark.subtext }]}>
                Daily calorie intake
              </Text>
            </View>
            <GetCaloriesRing
              progress={Number(calories) / Number(caloriesGoal)}
              size={70}
              strokeWidth={10}
              color={dark.accent}
              bgColor={dark.ringBg}
              icon="flame"
            />
          </View>
        </View>

        {/* Macro cards */}
        <View style={styles.macrosRow}>
          <GetMacroCard
            color={dark.protein}
            value={Number(protein)}
            goal={Number(proteinGoal)}
            label="Protein intake"
            icon="egg"
          />
          <GetMacroCard
            color={dark.carbs}
            value={Number(carbs)}
            goal={Number(carbsGoal)}
            label="Carbs intake"
            icon="bread-slice"
          />
          <GetMacroCard
            color={dark.fat}
            value={Number(fat)}
            goal={Number(fatGoal)}
            label="Fat intake"
            icon="droplet"
          />
        </View>

        {/* Today's eaten */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
            marginTop: 10,
          }}
        >
          <Text style={[styles.sectionTitle, { color: dark.text, margin: 0 }]}>
            Today's Meals
          </Text>
          <Pressable
            style={({ pressed }) => [
              {
                backgroundColor: pressed ? dark.buttonPressed : dark.button,
                borderRadius: 12,
                width: 40,
                height: 40,
                alignItems: "center",
                justifyContent: "center",
                shadowColor: "#000000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 4,
                elevation: 4,
              },
            ]}
            onPress={() => {
              // Acción al pulsar el botón Add
              // Por ejemplo: navigation.navigate("AddFood")
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontWeight: "bold",
                fontSize: 24,
                margin: 0,
              }}
            >
              +
            </Text>
          </Pressable>
        </View>
        <FlatList
          data={foods}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={[styles.foodCard, { backgroundColor: dark.card }]}>
              <Image source={{ uri: item.image }} style={styles.foodImage} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.foodName, { color: dark.text }]}>
                  {item.name}
                </Text>
                <Text style={[styles.foodCalories, { color: dark.subtext }]}>
                  {item.calories} Calories
                </Text>
              </View>
              <Text
                style={{
                  color: dark.accent,
                  fontWeight: "700",
                  fontSize: 20,
                  transform: [{ rotate: "180deg" }],
                }}
              >
                ←
              </Text>
            </View>
          )}
          style={{ marginTop: 8 }}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 24,
  },
  card: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  caloriesText: {
    fontSize: 42,
    fontWeight: "800",
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  subtext: {
    fontSize: 16,
    fontWeight: "600",
  },
  askAiButton: {
    marginTop: 20,
    backgroundColor: "#16213E",
    borderRadius: 16,
    alignSelf: "flex-start",
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  askAiText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
  },
  macrosRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 12,
    marginTop: 12,
    letterSpacing: 0.5,
  },
  foodCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  foodImage: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: "#1A1A2E",
  },
  foodName: {
    fontSize: 18,
    fontWeight: "700",
  },
  foodCalories: {
    fontSize: 15,
    marginTop: 4,
    fontWeight: "500",
  },
});
