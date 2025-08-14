import { View, Text, Pressable, StyleSheet } from "react-native";
import { useTimerStore } from "@/hooks/useTimerStore";
import { useEffect } from "react";

export default function GetHeaderTimer({ timerId }: { timerId: string }) {
  const { getTimer, start, finish, reset } = useTimerStore();
  const timer = getTimer(timerId);

  const handleStartFinish = () => {
    if (!timer.isRunning) start(timerId);
    else finish(timerId);
  };

  // Limpia el timer al desmontar el componente
  useEffect(() => {
    return () => {
      reset(timerId);
    };
  }, [timerId, reset]);

  // Función para convertir segundos a formato "Xmin Ys"
  const formatDuration = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${minutes}min ${secs}s`;
  };

  return (
    <View style={styles.header}>
      <View style={styles.column}>
        <Text style={styles.label}>Duration</Text>
        <Text style={styles.duration}>{formatDuration(timer.seconds)}</Text>
      </View>
      <View style={styles.column}>
        <Text style={styles.label}>Volume</Text>
        <Text style={styles.value}>0</Text>
      </View>
      <View style={styles.column}>
        <Text style={styles.label}>Sets</Text>
        <Text style={styles.value}>0</Text>
      </View>
      <Pressable
        style={({ pressed }) => [
          styles.button,
          pressed && { opacity: 0.7 },
          timer.isRunning && styles.buttonFinish,
        ]}
        onPress={handleStartFinish}
      >
        <Text
          style={[styles.buttonText, timer.isRunning && { color: "white" }]}
        >
          {timer.isRunning ? "Finish" : "Start"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "#000",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "white",
    marginBottom: 16,
  },
  column: {
    alignItems: "center",
    flex: 1,
  },
  label: {
    color: "#aaa",
    fontSize: 14,
    marginBottom: 4,
  },
  duration: {
    color: "#1681f9",
    fontSize: 22,
    fontWeight: "bold",
  },
  value: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
  },
  button: {
    backgroundColor: "white",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 18,
    marginLeft: 12,
  },
  buttonFinish: {
    backgroundColor: "#ff5555",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1DA1F2",
  },
});
