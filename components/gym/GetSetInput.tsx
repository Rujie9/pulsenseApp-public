import React, { useState, useEffect, useRef } from "react";
import { TextInput, TextStyle, StyleProp } from "react-native";
import { usePatchApi } from "@/hooks/usePatchApi";
import { useGetApi } from "@/hooks/useGetApi";

interface GetSetInputProps {
  selection: "reps" | "weight_kg";
  id: number;
  style?: StyleProp<TextStyle>;
}

export default function GetSetInput({
  selection,
  id,
  style,
}: GetSetInputProps) {
  const path = `/exerciseSet/${id}`;
  const { patchData } = usePatchApi();
  const { loading, fetchData } = useGetApi();

  const [data, setData] = useState<any>({});
  const [value, setValue] = useState<string>("");

  // Ref para el timeout del debounce
  const debounceTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cargar datos solo al montar o si cambia id
  useEffect(() => {
    const getData = async () => {
      const result = await fetchData(path);
      if (result) setData(result);
      else setData({});
    };
    getData();
  }, [id]);

  // Cuando llegan datos nuevos, actualiza el valor del input
  useEffect(() => {
    if (data) {
      if (selection === "reps" && data.reps !== undefined && data.reps >= 0) {
        setValue(String(data.reps));
      } else if (
        selection === "weight_kg" &&
        data.weight_kg !== undefined &&
        data.weight_kg >= 0
      ) {
        setValue(String(data.weight_kg));
      }
    }
  }, [data, selection]);

  // Handler del input con debounce
  const handleChange = (input: string) => {
    setValue(input);
    const intValue = Number(input);

    // Limpiar el timeout anterior si lo hay
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    // Lanzar nuevo timeout para el debounce
    debounceTimeout.current = setTimeout(() => {
      if (!isNaN(intValue) && intValue >= 0) {
        if (selection === "reps") {
          patchData(path, { reps: intValue });
        } else if (selection === "weight_kg") {
          patchData(path, { weight_kg: intValue });
        }
      }
    }, 500); // 500 ms de espera tras la última tecla
  };

  // Limpiar el timeout si el componente se desmonta
  useEffect(() => {
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, []);

  return (
    <TextInput
      style={[style]}
      placeholder="0"
      keyboardType="numeric"
      value={value}
      onChangeText={handleChange}
      editable={!loading}
    />
  );
}
