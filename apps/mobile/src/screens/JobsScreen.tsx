import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api, formatMoney } from "../api";
import { DIRECT_PRICE_LABEL } from "@webypixels/shared";
import { colors } from "../theme";

type Booking = {
  id: string;
  path: "BRIDGE" | "DIRECT";
  status: string;
  address: string;
  city: string;
  totalCents: number;
  feeCents: number;
  notes: string | null;
  service: { title: string; category: { name: string } };
  provider: { user: { name: string; phone: string | null } } | null;
};

export function JobsScreen() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await api<{ bookings: Booking[] }>("/api/bookings");
      setBookings(data.bookings);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load();
    }, [load])
  );

  async function updateStatus(id: string, status: string) {
    try {
      await api(`/api/bookings/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    }
  }

  if (loading && bookings.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.ink} />
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.heading}>My jobs</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListEmptyComponent={<Text style={styles.empty}>No jobs yet. Browse services to start.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.meta}>
              {item.path} · {item.status}
            </Text>
            <Text style={styles.title}>{item.service.title}</Text>
            <Text style={styles.line}>
              {item.service.category.name} · {item.address}, {item.city}
            </Text>
            {item.provider ? (
              <Text style={styles.line}>Provider: {item.provider.user.name}</Text>
            ) : null}
            {item.path === "BRIDGE" ? (
              <Text style={styles.price}>{formatMoney(item.totalCents)}</Text>
            ) : (
              <>
                <Text style={styles.price}>{DIRECT_PRICE_LABEL}</Text>
                <Text style={styles.directNote}>Agreed with provider</Text>
              </>
            )}
            {item.path === "DIRECT" ? (
              <Text style={styles.directNote}>
                Direct path — Webypixels is not liable for damage or disputes.
              </Text>
            ) : null}
            {item.path === "BRIDGE" && ["PENDING", "ASSIGNED"].includes(item.status) ? (
              <Pressable style={styles.action} onPress={() => updateStatus(item.id, "CANCELLED")}>
                <Text style={styles.actionText}>Cancel</Text>
              </Pressable>
            ) : null}
            {item.path === "BRIDGE" && item.status === "COMPLETED" ? (
              <Pressable style={styles.action} onPress={() => updateStatus(item.id, "DISPUTED")}>
                <Text style={styles.actionText}>Open dispute</Text>
              </Pressable>
            ) : null}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.mist },
  wrap: { flex: 1, backgroundColor: colors.mist, padding: 16 },
  heading: { fontSize: 28, fontWeight: "700", color: colors.ink, marginBottom: 12 },
  card: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: "rgba(15,28,26,0.1)",
    padding: 14,
    marginBottom: 10,
  },
  meta: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.1,
    textTransform: "uppercase",
    color: colors.inkMuted,
  },
  title: { marginTop: 6, fontSize: 18, fontWeight: "700", color: colors.ink },
  line: { marginTop: 4, color: colors.inkMuted },
  price: { marginTop: 10, fontSize: 22, fontWeight: "700", color: colors.ink },
  directNote: { marginTop: 8, color: colors.clay, fontSize: 12 },
  action: {
    marginTop: 12,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "rgba(15,28,26,0.15)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  actionText: { fontWeight: "600", color: colors.ink },
  empty: { color: colors.inkMuted, marginTop: 20 },
  error: { color: colors.clay, marginBottom: 8 },
});
