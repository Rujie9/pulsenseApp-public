import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { FontAwesome5 } from "@expo/vector-icons";

export const GetMacroCard = ({
  color = "",
  value = 0,
  goal = 0,
  label = "",
  icon = "",
}) => {
  const size = 80;
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(value / goal, 1);
  const offset = circumference * (1 - progress);

  return (
    <View style={styles.card}>
      <View
        style={{
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#23252C"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </Svg>
        <FontAwesome5
          name={icon}
          size={22}
          color={color}
          style={{ position: "absolute", top: size * 0.28, left: size * 0.28 }}
        />
      </View>
      <Text style={[styles.value, { color }]}>{value}g</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#23252C",
    borderRadius: 16,
    alignItems: "center",
    padding: 12,

    marginHorizontal: 2,
  },
  value: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 6,
  },
  label: {
    color: "#B0B3B8",
    fontSize: 13,
    marginTop: 2,
    textAlign: "center",
    fontWeight: "500",
  },
});
