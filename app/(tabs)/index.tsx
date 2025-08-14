import React, { useState, useRef } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView, StyleSheet } from "react-native";
import GetCalories from "@/components/calories/GetCalories";
import GetCardio from "@/components/cardio/GetCardio";
import GetGymSession from "@/components/gym/GetGymSession";
import GymRoutineModal, {
  GymRoutineModalRef,
} from "@/components/gym/GymRoutineModal";
import { useAppUserContext } from "@/hooks/AppUserContext";
import { useGetApi } from "@/hooks/useGetApi";
import { usePatchApi } from "@/hooks/usePatchApi";
import { usePostApi } from "@/hooks/usePostApi";

export default function RutinaScreen() {
  const { appUser, routineDay, appUserTarget } = useAppUserContext();
  const { fetchData, getCache } = useGetApi();
  const { patchData } = usePatchApi();
  const { postData } = usePostApi();

  const defaultOption = {
    routine_day_id: 0,
    gym_session_id: 0,
    title: "Select ur routine",
  };

  const [data, setData] = useState<any[]>([]);
  const [caloriesData, setCaloriesData] = useState<any>({});
  const [selectedOption, setSelectedOption] = useState(defaultOption);
  const modalRef = useRef<GymRoutineModalRef>(null);

  const getCaloriesData = React.useCallback(async () => {
    if (!routineDay?.routine_day_id) return;

    try {
      // 1. Intenta obtener datos del caché primero
      const cachedData = await getCache(
        `/nutritionGoal/routineDay/${routineDay.routine_day_id}`,
      );
      if (cachedData && cachedData[0]) {
        setCaloriesData(cachedData[0]);
      }

      // 2. Luego intenta obtener datos frescos de la API
      const result = await fetchData(
        `/nutritionGoal/routineDay/${routineDay.routine_day_id}`,
      );
      if (result[0]) {
        setCaloriesData(result[0]);
      } else if (!cachedData || !cachedData[0]) {
        const newNutritionGoal = {
          routine_day_id: routineDay.routine_day_id,
          calories: 0,
          calories_target: appUserTarget?.calories_target || 2000,
          proteins: 0,
          proteins_target: Math.round(
            ((appUserTarget?.calories_target || 2000) * 0.25) / 4,
          ), // 25% de calorías en proteínas
          carbs: 0,
          carbs_target: Math.round(
            ((appUserTarget?.calories_target || 2000) * 0.45) / 4,
          ), // 45% de calorías en carbohidratos
          fats: 0,
          fats_target: Math.round(
            ((appUserTarget?.calories_target || 2000) * 0.3) / 9,
          ), // 30% de calorías en grasas
        };

        const createdNutritionGoal = await postData(
          "/nutritionGoal",
          newNutritionGoal,
        );
        if (createdNutritionGoal) {
          setCaloriesData(createdNutritionGoal);
        } else {
          setCaloriesData({});
        }
      }
    } catch (error) {
      console.error("Error fetching calories data:", error);
    }
  }, [routineDay?.routine_day_id]);

  const getRoutines = React.useCallback(async () => {
    if (!appUser?.user_id) return;
    // 1. Intenta obtener datos del caché primero
    const cachedData = await getCache(`/gymSession/user/${appUser.user_id}`);
    if (cachedData) {
      setData(cachedData);
    }

    // 2. Luego intenta obtener datos frescos de la API
    const result = await fetchData(`/gymSession/user/${appUser.user_id}`);
    if (result) {
      setData(result);
    } else if (!cachedData) {
      setData([]); // Limpia si falla y no hay caché
    }
  }, [appUser?.user_id]);

  useFocusEffect(
    React.useCallback(() => {
      getRoutines();
      getCaloriesData();
    }, [getRoutines, getCaloriesData]),
  );

  const openModal = () => modalRef.current?.open();

  const onSelectOption = (routine: any) => {
    setSelectedOption(routine);
  };

  const deleteRoutine = async (id: number) => {
    try {
      const result = await patchData(`/gymSession/${id}`, { active: 0 });
      if (result) {
        console.log("Deleted routine with ID:", id);
        await getRoutines();
      } else {
        console.error("Failed to delete routine:", id);
      }
    } catch (error) {
      console.error("Error deleting routine:", error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <GetCardio />
      <GetCalories caloriesData={caloriesData} />

      <GetGymSession
        userId={appUser?.user_id}
        routineDayId={routineDay?.routine_day_id}
        selectedOption={selectedOption}
        onOpenModal={openModal}
      />

      <GymRoutineModal
        ref={modalRef}
        data={data}
        onSelectOption={onSelectOption}
        onDeleteRoutine={deleteRoutine}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0A0E1A",
    justifyContent: "space-between",
    alignItems: "stretch",
    width: "100%",
    borderTopWidth: 1,
    borderColor: "#1E2A4A",
  },
});
