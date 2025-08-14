import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { Dimensions } from "react-native";

// MacroCircle
type MacroCircleProps = {
  color: string;
  label: string;
  value: number;
  goal: number;
  cx: number;
  cy: number;
  r: number;
};
const MacroCircle: React.FC<MacroCircleProps> = ({
  color,
  label,
  value,
  goal,
  cx,
  cy,
  r,
}) => {
  const progress = Math.min(value / goal, 1);
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - progress);

  return (
    <View
      style={{
        position: "absolute",
        left: cx - r,
        top: cy - r,
        width: r * 2,
        height: r * 2,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg width={r * 2} height={r * 2}>
        <Circle
          cx={r}
          cy={r}
          r={r}
          stroke="#1A1A2E"
          strokeWidth={8}
          fill="none"
        />
        <Circle
          cx={r}
          cy={r}
          r={r}
          stroke={color}
          strokeWidth={8}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </Svg>
      <View
        style={{
          position: "absolute",
          top: r - 22,
          left: 0,
          right: 0,
          alignItems: "center",
        }}
      >
        <Text style={{ color, fontWeight: "bold", fontSize: 20 }}>
          {value}g
        </Text>
        <Text style={{ color: "#8E8E93", fontSize: 13, fontWeight: "bold" }}>
          {label}
        </Text>
      </View>
    </View>
  );
};

export default function CaloriesRingWithMacros({
  calories = 0,
  caloriesGoal = 0,
  protein = 0,
  proteinGoal = 0,
  carbs = 0,
  carbsGoal = 0,
  fat = 0,
  fatGoal = 0,
}) {
  // Tamaños
  const screenWidth = Math.min(
    Dimensions.get("window").width * 0.95, // Ajusta el ancho al 95% de la pantalla
    Dimensions.get("window").height * 0.5,
  );
  const size = screenWidth * 0.8; // círculo grande al 80% del ancho
  const strokeWidth = size * 0.07;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(calories / caloriesGoal, 1);
  const offset = circumference * (1 - progress);

  // Ajusta el radio de los macros y la distancia al centro
  const macroR = size * 0.115;
  const macroDistance = radius - macroR - size * 0.08;
  // Calcula posiciones en triángulo equilátero
  const center = size / 2;
  const getMacroPos = (angleDeg: number) => {
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      cx: center + macroDistance * Math.cos(angleRad),
      cy: center + macroDistance * Math.sin(angleRad),
    };
  };
  const positions = [
    {
      ...getMacroPos(-90), // arriba
      color: "#667EEA",
      label: "Protein",
      value: protein,
      goal: proteinGoal,
    },
    {
      ...getMacroPos(210), // abajo izquierda
      color: "#48CAE4",
      label: "Carbs",
      value: carbs,
      goal: carbsGoal,
    },
    {
      ...getMacroPos(330), // abajo derecha
      color: "#F72585",
      label: "Fats",
      value: fat,
      goal: fatGoal,
    },
  ];

  return (
    <View style={styles.wrapper}>
      {/* Anillo exterior de calorías */}
      <View style={{ position: "relative", width: size, height: size }}>
        <Svg width={size} height={size}>
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#1A1A2E"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#667EEA"
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </Svg>
        {/* Macros */}
        {positions.map((macro) => (
          <MacroCircle key={macro.label} {...macro} r={macroR} />
        ))}
        {/* Calorías en el centro, más abajo */}
        <View style={styles.centerContent}>
          <Text style={styles.caloriesText}>{calories}</Text>
          <Text style={styles.kcalText}>kcal</Text>
          <Text style={styles.goalText}>/ {caloriesGoal} kcal</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
    width: "100%",
  },
  centerContent: {
    position: "absolute",
    top: "50%", // MÁS ABAJO para dejar espacio a los macros
    left: 0,
    right: 0,
    alignItems: "center",
  },
  caloriesText: {
    fontSize: 38,
    fontWeight: "bold",
    color: "#667EEA",
  },
  kcalText: {
    fontSize: 20,
    color: "#8E8E93",
    fontWeight: "bold",
  },
  goalText: {
    fontSize: 15,
    color: "#8E8E93",
    marginTop: 2,
  },
});
