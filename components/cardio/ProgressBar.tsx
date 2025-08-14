import React from "react";
import { Text, View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function ProgressBar({ data }: { data: any }) {
  const progress = (data.current / data.objective) * 100;
  const info = `${data.current} / ${data.objective} ${data.units}`;
  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{data.exercise}</Text>
        <Text style={styles.title}>{info}</Text>
      </View>
      <View style={styles.progressBar}>
        <LinearGradient
          colors={["#667EEA", "#764BA2"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.progress, { width: `${progress}%` }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "center",
    width: "100%",
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: "stretch",
    backgroundColor: "#16213E",
    borderRadius: 16,
    marginVertical: 8,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },
  textContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  progressBar: {
    width: "100%",
    height: 24,
    backgroundColor: "#0F1419",
    borderRadius: 12,
    borderWidth: 0,
    overflow: "hidden",
  },
  progress: {
    height: "100%",
    borderRadius: 12,
  },
  title: {
    fontSize: 16,
    color: "#FFFFFF",
    marginBottom: 0,
    fontFamily: "sans-serif",
    alignSelf: "flex-start",
    fontWeight: "600",
  },
});
