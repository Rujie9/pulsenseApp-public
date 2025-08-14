import React from "react";
import { Image, StyleSheet, ImageStyle, StyleProp, Text } from "react-native";

const imageMap: Record<string, any> = {
  "pushup.png": require("@/assets/images/exercise/pushup.png"),
  "InclineBenchPressLow.png": require("@/assets/images/exercise/InclineBenchPressLow.png"),
};

type Props = {
  path: string;
  style?: StyleProp<ImageStyle>;
};

export default function GetImage({ path, style }: Props) {
  const localImage = imageMap[path];

  // Si es URL o imagen válida local
  if (localImage) {
    return (
      <Image
        source={localImage}
        style={[styles.defaultImage, style]}
        resizeMode="cover"
      />
    );
  }

  return (
    <Image
      source={require("@/assets/images/exercise/pushup.png")}
      style={[styles.defaultImage, style]}
      resizeMode="cover"
    />
  );
}

const styles = StyleSheet.create({
  defaultImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
});
