// hooks/AppUserContext.tsx
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useGetApi } from "./useGetApi";
import { usePostApi } from "./usePostApi";
import { usePatchApi } from "./usePatchApi";
import { useAuth } from "./useAuth";

// Usar la interface más completa del useAppUser
export interface AppUser {
  user_id: string;
  auth_user_id: string;
  name: string | null;
  gender: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  birthday: string | null;
  creation_date: string;
  activity: string | null;
  email: string | null;
  user_name: string | null;
  password_has: string | null;
}
export interface AppUserTarget {
  target_id: string;
  user_id: string;
  calories_target: number | null;
  steps_target: number | null;
  workout_frequency_target: number | null;
  weight_target_kg: number | null;
  active_from: string;
  active_until: string | null;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

export interface Routine {
  routine_id: string;
  user_id: string;
  routine_name: string;
  creation_date: string;
}

export interface RoutineDay {
  routine_day_id: string;
  routine_id: string;
  date: string;
  completed: boolean;
  exercises?: any[];
}

interface AppUserContextType {
  appUser: AppUser | null;
  appUserTarget: AppUserTarget | null;
  routine: Routine | null;
  routineDay: RoutineDay | null;
  loading: boolean;
  error: string | null;
  refetchUser: () => Promise<void>;
  updateAppUser: (updates: Partial<AppUser>) => Promise<AppUser | undefined>;
  updateAppUserTarget: (
    updates: Partial<AppUserTarget>,
  ) => Promise<AppUserTarget | undefined>;
  createAppUser: () => Promise<void>;
}

const AppUserContext = createContext<AppUserContextType | undefined>(undefined);

export const AppUserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [appUserTarget, setAppUserTarget] = useState<AppUserTarget | null>(
    null,
  );
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [routineDay, setRoutineDay] = useState<RoutineDay | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { fetchData, getCache } = useGetApi();
  const { postData } = usePostApi();
  const { patchData } = usePatchApi();
  const { user } = useAuth();

  const createAppUser = useCallback(async () => {
    if (!user) return;

    try {
      const newUser = {
        auth_user_id: user.id,
        email: user.email,
        name: user.user_metadata?.full_name || user.user_metadata?.name,
        user_name: user.email?.split("@")[0] || `user_${Date.now()}`,
      };

      const createdUser = await postData("/user", newUser);
      if (createdUser) {
        setAppUser(createdUser);
        const createdUserTarget = await postData("/userTarget", {
          user_id: createdUser.user_id,
        });
        if (createdUserTarget) {
          setAppUserTarget(createdUserTarget);
        }
      }
    } catch (error) {
      console.error("Error creating app user:", error);
      setError("Error creating user");
    }
  }, []);

  const fetchAppUser = useCallback(async () => {
    if (!user?.id) return;

    setLoading(true);
    setError(null);

    try {
      const today = new Date().toISOString().split("T")[0];

      // 1. Obtener usuario (caché primero, luego fresco)
      let currentUser = await getCache(`/user/auth/${user.id}`);

      const freshUser = await fetchData(`/user/auth/${user.id}`);
      if (freshUser) {
        currentUser = freshUser;
        setAppUser(freshUser);
      } else if (currentUser) {
        setAppUser(currentUser);
      } else {
        // Si no existe usuario, crearlo
        await createAppUser();
        return; // createAppUser manejará el resto
      }

      // 1.5. Obtener targets del usuario
      if (currentUser) {
        let userTarget = await getCache(
          `/userTarget/user/${currentUser.user_id}`,
        );

        const freshUserTarget = await fetchData(
          `/userTarget/user/${currentUser.user_id}`,
        );

        if (freshUserTarget[0]) {
          userTarget = freshUserTarget[0];
          setAppUserTarget(freshUserTarget[0]);
        } else if (userTarget[0]) {
          setAppUserTarget(userTarget[0]);
        } else {
          const newUserTarget = await postData("/userTarget", {
            user_id: currentUser.user_id,
            calories_target: 2000,
            steps_target: 10000,
            workout_frequency_target: 3,
            weight_target_kg: null,
          });
          if (newUserTarget) {
            setAppUserTarget(newUserTarget);
          }
        }
      }

      // 2. Obtener o crear rutina
      let currentRoutine = await getCache(
        `/routine/user/${currentUser.user_id}`,
      );

      const freshRoutine = await fetchData(
        `/routine/user/${currentUser.user_id}`,
      );

      if (freshRoutine && freshRoutine.routine_id) {
        currentRoutine = freshRoutine;
        setRoutine(freshRoutine);
      } else if (currentRoutine && currentRoutine.routine_id) {
        setRoutine(currentRoutine);
      } else {
        console.log("Creating default routine for user:", currentUser);
        const newRoutine = await postData("/routine", {
          user_id: currentUser.user_id,
          description: "Default Routine",
          total_days: 30,
          start: today,
        });
        if (newRoutine) {
          currentRoutine = newRoutine;
          setRoutine(newRoutine);
        }
      }

      // 3. Obtener o crear día de rutina para hoy
      if (currentRoutine) {
        let currentRoutineDay = await getCache(
          `/routineDay/date/${currentRoutine.routine_id}/${today}`,
        );

        const freshRoutineDay = await fetchData(
          `/routineDay/date/${currentRoutine.routine_id}/${today}`,
        );
        if (freshRoutineDay[0]) {
          setRoutineDay(freshRoutineDay[0]);
        } else if (currentRoutineDay[0]) {
          setRoutineDay(currentRoutineDay[0]);
        } else {
          console.log(
            "Creating default routine day for today:",
            currentRoutine,
            today,
          );
          const newRoutineDay = await postData("/routineDay", {
            routine_id: currentRoutine.routine_id,
            routine_day_title: "default",
            routine_day_description: "",

            ctive: true,
          });
          if (newRoutineDay) {
            setRoutineDay(newRoutineDay);
          }
        }
      }
    } catch (err) {
      console.error("Error in fetchAppUser:", err);
      setError(err instanceof Error ? err.message : "Error fetching user data");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const updateAppUser = async (updates: Partial<AppUser>) => {
    if (!user || !appUser) return;

    try {
      setLoading(true);
      const updatedUser = await patchData(`/user/${appUser.user_id}`, updates);

      if (updatedUser) {
        setAppUser(updatedUser);
        return updatedUser;
      }
    } catch (error) {
      console.error("Error updating app user:", error);
      setError("Error updating user");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateAppUserTarget = async (updates: Partial<AppUserTarget>) => {
    if (!user || !appUserTarget) return;
    console.log("Updating app user target with:", appUserTarget, updates);
    try {
      setLoading(true);
      const updatedTarget = await patchData(
        `/userTarget/${appUserTarget.target_id}`,
        updates,
      );

      if (updatedTarget) {
        setAppUserTarget(updatedTarget);
        return updatedTarget;
      }
    } catch (error) {
      console.error("Error updating app user target:", error);
      setError("Error updating user target");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAppUser();
    } else {
      setAppUser(null);
      setAppUserTarget(null);
      setRoutine(null);
      setRoutineDay(null);
      setError(null);
      setLoading(false);
    }
  }, [user?.id]);

  const refetchUser = async () => {
    await fetchAppUser();
  };

  return (
    <AppUserContext.Provider
      value={{
        appUser,
        appUserTarget,
        routine,
        routineDay,
        loading,
        error,
        refetchUser,
        updateAppUser,
        updateAppUserTarget,
        createAppUser,
      }}
    >
      {children}
    </AppUserContext.Provider>
  );
};

export const useAppUserContext = () => {
  const context = useContext(AppUserContext);
  if (context === undefined) {
    throw new Error("useAppUserContext must be used within an AppUserProvider");
  }
  return context;
};
