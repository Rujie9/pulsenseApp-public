import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";

export default function GetRestTimeButton() {
  const [selectedTime, setSelectedTime] = useState(180);
  const pickerItems = [];
  for (let totalSeconds = 0; totalSeconds <= 300; totalSeconds += 15) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const label = `${minutes}:${seconds.toString().padStart(2, "0")} min`;
    pickerItems.push(
      <Picker.Item
        key={totalSeconds}
        label={label}
        value={totalSeconds}
        style={styles.pickerItem}
      />,
    );
  }
  return (
    <View style={styles.container}>
      <Text style={styles.text}></Text>
      <Picker
        selectedValue={selectedTime}
        onValueChange={(value) => setSelectedTime(value)}
        style={styles.picker}
      >
        {pickerItems}
      </Picker>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  text: {
    color: "white",
    fontSize: 18,
    marginBottom: 10,
  },
  picker: {
    height: 50,
    width: 200,
    backgroundColor: "transparent",
    color: "white",
  },
  pickerItem: {
    color: "black",
    fontSize: 16,
  },
});
