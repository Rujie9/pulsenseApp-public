import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const useGetApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async (path: string) => {
    setLoading(true);
    setError(null);

    const URL = "http://localhost:3000" + path;
    const cacheKey = "@" + path;
    try {
      const response = await fetch(URL);
      if (!response.ok) throw new Error("API response not ok");
      const data = await response.json();
      await AsyncStorage.setItem(cacheKey, JSON.stringify(data));
      return data;
    } catch (error) {
      const message = (error as Error).message || "Unknown error";
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getCache = async (path: string) => {
    const cacheKey = "@" + path;
    try {
      const value = await AsyncStorage.getItem(cacheKey);
      return value ? JSON.parse(value) : null;
    } catch (e) {
      console.log("Error reading AsyncStorage", e);
      return null;
    }
  };

  return { loading, error, fetchData, getCache };
};
