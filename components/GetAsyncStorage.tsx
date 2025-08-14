import AsyncStorage from "@react-native-async-storage/async-storage";

export const checkAsyncStorage = async () => {
  try {
    // Obtén el valor almacenado en 'key'
    const value = await AsyncStorage.getItem("key");
    if (value !== null) {
      // Si hay un valor, imprímelo en consola
      console.log("Valor almacenado:", value);
    } else {
      // Si no hay valor, se imprime un mensaje
      console.log("No hay valor almacenado para esa clave.");
    }
  } catch (error) {
    // Manejo de errores si ocurre un problema
    console.error("Error al acceder a AsyncStorage:", error);
  }
};

export const checkAllAsyncStorage = async () => {
  try {
    // Obtener todas las claves almacenadas
    const keys = await AsyncStorage.getAllKeys();

    if (keys.length > 0) {
      // Si hay claves, iterar sobre ellas y obtener los valores
      for (const key of keys) {
        const value = await AsyncStorage.getItem(key);
        console.log(`Clave: ${key}, Valor: ${value}`);
      }
    } else {
      console.log("No hay claves almacenadas.");
    }
  } catch (error) {
    // Manejo de errores
    console.error("Error al acceder a AsyncStorage:", error);
  }
};

export const clearAsyncStorage = async () => {
  try {
    // Limpiar todo el almacenamiento
    await AsyncStorage.clear();
    console.log("AsyncStorage ha sido limpiado.");
  } catch (error) {
    // Manejo de errores
    console.error("Error al limpiar AsyncStorage:", error);
  }
};
