import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from "react-native";
import ProgressBar from "./ProgressBar";
import { useGetApi } from "@/hooks/useGetApi";
export default function GetCardio({ id = 3 }) {
  const { loading, fetchData } = useGetApi();
  const [data, setData] = useState<any[]>([]);
  useEffect(() => {
    getCardio();
  }, []);

  const getCardio = async () => {
    const result = await fetchData(`/cardio/routineDay/${id}`);
    if (result) {
      setData(result[0]);
    } else {
      setData([]); // Limpia si falla o no hay datos
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="red" />
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <ProgressBar data={data} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    marginTop: 16,
    justifyContent: "center",
    backgroundColor: "transparent",
    paddingHorizontal: 16,
  },
  header: {
    width: "100%",
    alignSelf: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1A1A2E",
    marginBottom: 8,
    fontFamily: "sans-serif",
    alignSelf: "flex-start",
    letterSpacing: 0.5,
  },
});
