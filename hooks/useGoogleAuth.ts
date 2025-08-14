import { useState } from "react";
import { supabase } from "./supabaseClient";

export const useGoogleAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signInWithGoogle = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log("🚀 Iniciando autenticación con Google...");

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo:
            typeof window !== "undefined" ? window.location.origin : undefined,
          queryParams: {
            access_type: "offline",
            prompt: "select_account",
          },
        },
      });

      if (error) {
        throw error;
      }

      console.log("✅ Redirección iniciada correctamente");
    } catch (error: any) {
      console.error("❌ Error al iniciar Google Sign-In:", error);
      setError(error.message || "Error al iniciar sesión");
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    signInWithGoogle,
  };
};
