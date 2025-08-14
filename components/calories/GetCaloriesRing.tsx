import React from "react";
import Svg, { Circle } from "react-native-svg";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export const GetCaloriesRing = ({
  progress = 0,
  size = 60,
  strokeWidth = 8,
  color = "#fff",
  bgColor = "#333",
  icon = "flame",
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(progress, 1));

  return (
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
          stroke={bgColor}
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
      <Ionicons
        name={"flame"}
        size={size * 0.38}
        color={color}
        style={{ position: "absolute", top: size * 0.31, left: size * 0.31 }}
      />
    </View>
  );
};
