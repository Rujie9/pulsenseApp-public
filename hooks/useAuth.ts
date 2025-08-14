// hooks/useAuth.ts
import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const processAuthCallback = async () => {
      // Verificar si hay hash fragment en la URL
      if (typeof window !== "undefined" && window.location.hash) {
        const hashFragment = window.location.hash.substring(1);
        console.log("🔍 Hash fragment detectado:", hashFragment);

        // Verificar si contiene access_token
        if (hashFragment.includes("access_token=")) {
          try {
            console.log("🚀 Procesando tokens de OAuth...");

            const accessToken = extractTokenFromHash(
              hashFragment,
              "access_token",
            );
            const refreshToken = extractTokenFromHash(
              hashFragment,
              "refresh_token",
            );

            if (accessToken) {
              // Usar setSession con los tokens del hash
              const { data, error } = await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              });

              if (error) {
                console.error("❌ Error procesando tokens:", error);
              } else if (data.session?.user) {
                console.log(
                  "✅ Sesión establecida desde callback:",
                  data.session.user.email,
                );
                setUser(data.session.user);

                // Limpiar la URL
                window.history.replaceState(
                  {},
                  document.title,
                  window.location.pathname,
                );
                setLoading(false);
                return;
              }
            }
          } catch (error) {
            console.error("❌ Error en setSession:", error);
          }
        }
      }

      // Si no hay hash, obtener sesión normal
      await getInitialSession();
    };

    const getInitialSession = async () => {
      try {
        console.log("🔍 Obteniendo sesión inicial...");
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          console.error("❌ Error obteniendo sesión:", error);
        } else if (session?.user) {
          console.log("✅ Sesión inicial encontrada:", session.user.email);
          setUser(session.user);
        } else {
          console.log("ℹ️ No hay sesión inicial");
          setUser(null);
        }
      } catch (error) {
        console.error("❌ Error en getInitialSession:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    // Procesar callback primero
    processAuthCallback();

    // Escuchar cambios de autenticación
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log(
        `🔔 Auth state changed: ${event}`,
        session?.user?.email || "No user",
      );

      switch (event) {
        case "SIGNED_IN":
        case "TOKEN_REFRESHED":
          if (session?.user) {
            console.log("✅ Usuario autenticado:", session.user.email);
            setUser(session.user);
          }
          break;
        case "SIGNED_OUT":
          console.log("👋 Usuario cerró sesión");
          setUser(null);
          break;
        case "INITIAL_SESSION":
          if (session?.user) {
            console.log("✅ Sesión inicial detectada:", session.user.email);
            setUser(session.user);
          } else {
            console.log("ℹ️ No hay sesión inicial en INITIAL_SESSION");
            setUser(null);
          }
          break;
      }

      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    try {
      console.log("👋 Cerrando sesión...");
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Error cerrando sesión:", error);
      }
    } catch (error) {
      console.error("Error en signOut:", error);
    }
  };

  const getUserData = () => {
    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      name: user.user_metadata?.full_name || user.user_metadata?.name,
      avatar: user.user_metadata?.avatar_url || user.user_metadata?.picture,
      provider: user.app_metadata?.provider, // 'google', 'email', etc.
      createdAt: user.created_at,
      lastSignIn: user.last_sign_in_at,
      // Datos específicos de Google
      googleData: {
        picture: user.user_metadata?.picture,
        verified_email: user.user_metadata?.email_verified,
      },
    };
  };

  return {
    user,
    loading,
    signOut,
    getUserData, // Nueva función
  };
};

// Función helper para extraer tokens del hash
function extractTokenFromHash(hash: string, tokenName: string): string {
  const match = hash.match(new RegExp(`${tokenName}=([^&]*)`));
  return match ? decodeURIComponent(match[1]) : "";
}
