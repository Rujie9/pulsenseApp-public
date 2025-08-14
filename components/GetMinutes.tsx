import React from "react";
import { Text, TextStyle } from "react-native";

interface GetMinutesProps {
  seconds: number;
  style?: TextStyle;
}

export default function GetMinutes({ seconds, style }: GetMinutesProps) {
  // Calculamos los minutos y segundos
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (remainingSeconds === 0) {
    return <Text style={style}>{minutes}'</Text>;
  }
  return (
    <Text style={style}>
      {minutes}' {remainingSeconds}''
    </Text>
  );
}
