import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";

export default function AuthScreen() {
  const [registering, setRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError("");
    if (!email.trim() || !password)
      return setError("Enter your email and password.");
    if (password.length < 6)
      return setError("Use a password with at least 6 characters.");
    setBusy(true);
    try {
      if (registering)
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      else await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (e) {
      setError(e.message || "Could not sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.page}>
      <View style={styles.brand}>
        <Text style={styles.brandIcon}>🌿</Text>
      </View>
      <Text style={styles.kicker}>YOUR NATURE JOURNAL</Text>
      <Text style={styles.title}>Notice it.{"\n"}Save it.</Text>
      <Text style={styles.subtitle}>Get started below.</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          {registering ? "Create your account" : "Welcome "}
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#879187"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#879187"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={submit}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable style={styles.button} onPress={submit} disabled={busy}>
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {registering ? "Create account" : "Sign in"}
            </Text>
          )}
        </Pressable>
        <Pressable
          onPress={() => {
            setRegistering(!registering);
            setError("");
          }}
          style={styles.switch}
        >
          <Text style={styles.switchText}>
            {registering
              ? "Already have an account? Sign in"
              : "New to Field Notes? Create an account"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#F4F3EC",
    justifyContent: "center",
    padding: 26,
  },
  brand: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#DCE8D4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  brandIcon: { color: "#36563C", fontSize: 28 },
  kicker: {
    color: "#71806D",
    fontSize: 11,
    letterSpacing: 2.3,
    fontWeight: "700",
  },
  title: {
    color: "#233B2A",
    fontSize: 43,
    fontWeight: "800",
    lineHeight: 48,
    marginTop: 13,
  },
  subtitle: {
    color: "#6F796D",
    fontSize: 15,
    lineHeight: 23,
    marginTop: 12,
    marginBottom: 28,
    maxWidth: 290,
  },
  card: {
    backgroundColor: "#FFFDF7",
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: "#E7E5DA",
  },
  cardTitle: {
    fontSize: 20,
    color: "#263D2C",
    fontWeight: "700",
    marginBottom: 18,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: "#E3E3D9",
    backgroundColor: "#FAFAF5",
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
    color: "#263D2C",
    fontSize: 15,
  },
  error: { color: "#A44335", marginBottom: 12, fontSize: 13 },
  button: {
    minHeight: 52,
    borderRadius: 13,
    backgroundColor: "#36563C",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  buttonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },
  switch: { paddingVertical: 16, alignItems: "center" },
  switchText: { color: "#36563C", fontWeight: "600", fontSize: 13 },
  footer: {
    color: "#9B9C8F",
    fontSize: 10,
    letterSpacing: 2,
    textAlign: "center",
    marginTop: 28,
  },
});
