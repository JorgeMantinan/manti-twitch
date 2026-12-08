import React, { useState, useEffect } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Linking,
  Platform,
  SafeAreaView,
  StatusBar,
  Dimensions
} from 'react-native';
import { useRouter, RelativePathString } from 'expo-router';
import { jwtDecode } from "jwt-decode";
import { API_CONFIG } from '../constants/api';
import {
  exchangeCode,
  getStoredToken,
  saveStoredToken,
  clearStoredToken,
} from '../services/auth';

export default function App() {

  const router = useRouter();
  const authUrl = API_CONFIG.ENDPOINTS.AUTH_TWITCH;

  const [isLogged, setIsLogged] = useState(false);
  const [scopes, setScopes] = useState<string[]>([]);

  const saveToken = async (token: string) => {
    await saveStoredToken(token);
    setIsLogged(true);
  };

  const resetToken = async () => {
    await clearStoredToken();
    setIsLogged(false);

    if (Platform.OS === "web") {
      window.location.reload();
    }
  };

  const validateToken = async (token: string) => {
    try {
      const decoded: any = jwtDecode(token);

      if (decoded?.scopes) {
        setScopes(decoded.scopes);
      }

    } catch (err) {
      console.error("Error decoding token", err);
    }
  };

  /* ========================== */
  useEffect(() => {
  const handleLogin = async () => {
    if (Platform.OS !== "web") return;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const legacyToken = params.get("token");

    let token: string | null = null;

    if (code) {
      token = await exchangeCode(code);
      if (!token) alert("No se pudo iniciar la sesión. Inténtalo de nuevo.");
    } else if (legacyToken) {
      token = legacyToken;
    }

    if (code || legacyToken) {
      window.history.replaceState({}, "", window.location.pathname);
    }

    if (token) {
      await saveToken(token);
      await validateToken(token);
      router.replace("/" as RelativePathString);
    }
  };

  handleLogin();
}, []);

  /* ========================== */
  useEffect(() => {
    const loadStoredToken = async () => {
      const storedToken = await getStoredToken();

      if (storedToken) {
        setIsLogged(true);
        await validateToken(storedToken);
      }
    };

    loadStoredToken();
  }, []);

  /* ========================== */
  const conectarTwitch = () => {
    if (Platform.OS === 'web') {
      window.location.assign(authUrl);
    } else {
      Linking.openURL(authUrl);
    }
  };


  const { width, height } = Dimensions.get('window');
  const isWeb = Platform.OS === 'web';

  const moderatorButton = () => {
    if (!isLogged) {
      alert("Debes iniciar sesión con Twitch.");
      return;
    }
    if (!scopes.includes("moderator:read:followers")) {
      alert("No tienes permisos de moderador.");
      return;
    }
    router.push("/ToolsMods" as RelativePathString);
  };

  const streamerButton = () => {
    if (!isLogged) {
      alert("Debes iniciar sesión con Twitch.");
      return;
    }
    if (!scopes.includes("channel:read:subscriptions")) {
      alert("No tienes permisos de streamer.");
      return;
    }
    router.push("/ToolsStreamer" as RelativePathString);
  };

  const userButton = () => {
    router.push("/ToolsUsers" as RelativePathString);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar barStyle="dark-content" />

      {/* Fondo fijo al viewport: position fixed llena la ventana en cualquier
          resolucion (2K, movil, ultrawide). resizeMode cover conserva la
          proporcion (sin sesgo) y no repite. El contenido fluye encima. */}
      <Image
        source={require('../assets/backgrounds/zen-bg-4k.png')}
        style={fixedBg}
        resizeMode="cover"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
          {/* HERO */}
          <View style={styles.hero}>
            <View style={styles.overlay}>
              <Text style={styles.title}>
                Twitch Interaction Suite
              </Text>

              <Text style={styles.subtitle}>
                Plataforma dedicada a ofrecer aplicaciones para interactuar con Twitch,
                facilitar sorteos y dinámicas con el chat.
              </Text>

              <View style={styles.buttonRow}>
                {!isLogged && (
                  <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={conectarTwitch}
                  >
                    <Text style={styles.primaryButtonText}>
                      Loguear con Twitch
                    </Text>
                  </TouchableOpacity>
                )}

                {isLogged && (
                  <TouchableOpacity
                    style={styles.resetButton}
                    onPress={resetToken}
                  >
                    <Text style={styles.resetButtonText}>
                      Cerrar sesión
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>

          {/* ROLES */}
          <View style={styles.rolesContent}>
            <Text style={styles.sectionTitle}>
              Selecciona tu perfil
            </Text>

            <View style={styles.rolesContainer}>
              <RoleButton label="Usuario" onPress={userButton}/>
              <RoleButton label="Moderador" onPress={moderatorButton}/>
              <RoleButton label="Streamer" onPress={streamerButton}/>
            </View>
          </View>

          {/* ABOUT */}
          <View style={styles.aboutCard}>
            <Text style={styles.sectionTitle}>
              ¿Tienes alguna sugerencia?
            </Text>

            <Text style={styles.sectionText}>
              Contactame por twitch - Manti_tiri_ri_ti
            </Text>
          </View>

        </ScrollView>
    </SafeAreaView>
  );
}

/* ========================== */
function RoleButton({ label, onPress }: { label: string, onPress?: () => void }) {
  return (
    <TouchableOpacity style={styles.outlineButton} onPress={onPress}>
      <Text style={styles.outlineButtonText}>{label}</Text>
    </TouchableOpacity>
  );
}

/* ========================== */
const styles = StyleSheet.create({
  scrollContainer: {
    paddingHorizontal: 20,
    paddingBottom: 140,
  },

  /* HERO */
  hero: {
    paddingTop: 80,
    alignItems: 'center',
  },

  overlay: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    paddingVertical: 40,
    paddingHorizontal: 35,
    borderRadius: 28,
    alignItems: 'center',
    maxWidth: 850,
    width: '100%',
  },

  title: {
    fontSize: 30,
    fontWeight: "600",
    color: "#2A2A2A",
    textAlign: "center",
    letterSpacing: 0.5,
  },

  subtitle: {
    marginTop: 18,
    fontSize: 16,
    textAlign: "center",
    color: "#2A2A2A",
    opacity: 0.8,
    lineHeight: 24,
  },

  primaryButton: {
    marginTop: 30,
    backgroundColor: "#C5A582",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 50,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
  },

  /* ABOUT */
  aboutCard: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingVertical: 45,
    paddingHorizontal: 40,
    borderRadius: 28,
    alignSelf: 'center',
    maxWidth: 900,
    width: '100%',
    marginTop: 80,
  },

  /* ROLES */
  rolesContent: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingVertical: 45,
    paddingHorizontal: 40,
    borderRadius: 28,
    alignItems: 'center',
    alignSelf: 'center',
    maxWidth: 700,
    width: '100%',
    marginTop: 80,
  },

  rolesContainer: {
    marginTop: 35,
    width: "100%",
  },

  outlineButton: {
    borderWidth: 2,
    borderColor: "#C5A582",
    paddingVertical: 14,
    borderRadius: 50,
    alignItems: "center",
    marginBottom: 18,
  },

  outlineButtonText: {
    color: "#C5A582",
    fontSize: 16,
    fontWeight: "500",
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: "600",
    color: "#2A2A2A",
    marginBottom: 16,
    textAlign: "center",
  },

  sectionText: {
    fontSize: 16,
    color: "#2A2A2A",
    opacity: 0.75,
    textAlign: "center",
    lineHeight: 26,
  },

  background: {
    flex: 1,
    width: '100%',
  },

  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 30,
  },

  resetButton: {
    marginTop: 30,
    backgroundColor: "#E57373",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 50,
  },

  resetButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
  },
});

// Fondo fijo al viewport (position fixed llena la ventana en cualquier
// resolucion; los tipos de RN no permiten 'fixed' dentro de StyleSheet).
const fixedBg = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: '100%',
  height: '100%',
} as any;