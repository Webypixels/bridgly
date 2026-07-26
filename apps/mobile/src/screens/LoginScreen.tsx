import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAuth } from "../auth";
import { APP_REGION } from "@webypixels/shared";
import { colors } from "../theme";

export function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("customer@webypixels.app");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setLoading(true);
    setError(null);
    try {
      await login(email.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.brand}>Webypixels</Text>
      <Text style={styles.sub}>{APP_REGION} — Bridge or Direct</Text>

      <Text style={styles.label}>Email</Text>
      <TextInput
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={styles.input}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable style={styles.button} onPress={onSubmit} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#F4F7F5" />
        ) : (
          <Text style={styles.buttonText}>Sign in</Text>
        )}
      </Pressable>

      <Text style={styles.hint}>
        Demo: customer@ / provider@ / admin@webypixels.app · demo1234
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.mist,
    padding: 24,
    justifyContent: "center",
  },
  brand: {
    fontSize: 40,
    fontWeight: "700",
    color: colors.ink,
  },
  sub: {
    marginTop: 8,
    marginBottom: 28,
    color: colors.inkMuted,
    fontSize: 16,
  },
  label: {
    color: colors.ink,
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "rgba(15,28,26,0.15)",
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 14,
    fontSize: 16,
  },
  button: {
    backgroundColor: colors.ink,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: colors.mist,
    fontWeight: "700",
  },
  error: {
    color: colors.clay,
    marginBottom: 8,
  },
  hint: {
    marginTop: 18,
    color: colors.inkMuted,
    fontSize: 12,
    lineHeight: 18,
  },
});
