import { useEffect, useState } from "react";
import { ActivityIndicator, View, Text } from "react-native";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { onAuthStateChanged } from "firebase/auth";
import { auth, isFirebaseConfigured } from "../firebase/firebaseConfig";
import { AuthContext } from "../context/AuthContext";

export default function RootLayout() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!isFirebaseConfigured) { setLoading(false); return; }
    return onAuthStateChanged(auth, (nextUser) => { setUser(nextUser); setLoading(false); });
  }, []);

  if (!isFirebaseConfigured) return <View style={{ flex: 1, backgroundColor: "#F4F3EC", justifyContent: "center", padding: 28 }}><Text style={{ fontSize: 24, color: "#233B2A", fontWeight: "700" }}>Connect Firebase to get started</Text><Text style={{ color: "#657064", fontSize: 15, lineHeight: 23, marginTop: 10 }}>Copy .env.example to .env, add your Firebase app settings, then restart Expo.</Text></View>;
  if (loading) return <View style={{ flex: 1, backgroundColor: "#F4F3EC", alignItems: "center", justifyContent: "center" }}><ActivityIndicator size="large" color="#36563C" /></View>;

  return <SafeAreaProvider><AuthContext.Provider value={{ user }}><Stack screenOptions={{ headerShown: false }}><Stack.Screen name="index" /><Stack.Screen name="discoveries" /><Stack.Screen name="discovery/[id]" /></Stack></AuthContext.Provider></SafeAreaProvider>;
}
