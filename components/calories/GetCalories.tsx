import React from "react";
import { StyleSheet, Pressable } from "react-native";
import CaloriesRingWithMacros from "./CaloriesRingWithMacros";
import { useRouter } from "expo-router";

export default function GetCalories({ caloriesData }: { caloriesData: any }) {
  const id = 1;
  const router = useRouter();

  const {
    calories,
    calories_target,
    proteins,
    proteins_target,
    carbs,
    carbs_target,
    fats,
    fats_target,
  } = caloriesData;

  return (
    <Pressable
      style={({ pressed }) => [styles.container, pressed && { opacity: 0.5 }]}
      onPress={() => {
        router.push({
          pathname: "/calories/[id]",
          params: {
            id: id,
            calories: calories,
            caloriesGoal: calories_target,
            protein: proteins,
            proteinGoal: proteins_target,
            carbs: carbs,
            carbsGoal: carbs_target,
            fat: fats,
            fatGoal: fats_target,
          },
        });
      }}
    >
      <CaloriesRingWithMacros
        calories={calories}
        caloriesGoal={calories_target}
        protein={proteins}
        proteinGoal={proteins_target}
        carbs={carbs}
        carbsGoal={carbs_target}
        fat={fats}
        fatGoal={fats_target}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginTop: 16,
    flex: 4,
    paddingHorizontal: 16,
    justifyContent: "flex-start",
    backgroundColor: "transparent",
  },
});
