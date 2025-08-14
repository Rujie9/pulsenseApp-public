import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useGoogleAuth } from "@/hooks/useGoogleAuth";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "expo-router";

const LoginScreen = () => {
  const { loading, error, signInWithGoogle } = useGoogleAuth();
  const { user } = useAuth();
  const router = useRouter();

  // Si el usuario ya está autenticado, redirigir
  useEffect(() => {
    if (user) {
      console.log("Usuario ya autenticado, redirigiendo...");
      router.replace("/(tabs)");
    }
  }, [user, router]);

  // Si ya hay un usuario, no mostrar la pantalla de login
  if (user) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6200EE" />
        <Text style={styles.loadingText}>Redirigiendo...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Bienvenido a Gym App</Text>
        <Text style={styles.subtitle}>
          Inicia sesión para acceder a tu cuenta
        </Text>

        <Pressable
          onPress={signInWithGoogle}
          disabled={loading}
          style={({ pressed }) => [
            styles.googleButton,
            pressed && styles.googleButtonPressed,
            loading && styles.googleButtonDisabled,
          ]}
        >
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="white" />
              <Text style={[styles.buttonText, { marginLeft: 8 }]}>
                Conectando...
              </Text>
            </View>
          ) : (
            <Text style={styles.buttonText}>🚀 Continuar con Google</Text>
          )}
        </Pressable>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
            <Pressable
              onPress={() => setError(null)}
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>Intentar nuevamente</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
  },
  card: {
    width: "90%",
    maxWidth: 400,
    padding: 24,
    borderRadius: 16,
    backgroundColor: "white",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
    color: "#1a1a1a",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 32,
  },
  googleButton: {
    backgroundColor: "#4285F4",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
    elevation: 2,
    shadowColor: "#4285F4",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  googleButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  googleButtonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  errorContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: "#ffebee",
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
  },
  errorText: {
    color: "#c62828",
    textAlign: "center",
    fontSize: 14,
    marginBottom: 8,
  },
  retryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#c62828",
  },
  retryText: {
    color: "#c62828",
    fontSize: 12,
    fontWeight: "500",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
});

export default LoginScreen;
