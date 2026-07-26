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
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { api, bridgeTotalCents, formatMoney } from "../api";
import { useAuth } from "../auth";
import { colors } from "../theme";
import type { RootStackParamList } from "../navigation";

type Service = {
  id: string;
  title: string;
  description: string;
  priceCents: number;
  bridgeTotalCents?: number;
  priceUnit: string;
  category: { name: string };
  provider: {
    city: string;
    ratingAvg: number;
    user: { name: string };
  };
};

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, logout } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await api<{ services: Service[] }>("/api/services", { auth: false });
      setServices(data.services);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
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

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>Webypixels</Text>
          <Text style={styles.hello}>Hi {user?.name?.split(" ")[0]}</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable onPress={() => navigation.navigate("Jobs")} style={styles.linkBtn}>
            <Text style={styles.linkText}>My jobs</Text>
          </Pressable>
          <Pressable onPress={logout} style={styles.linkBtn}>
            <Text style={styles.linkText}>Log out</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.lead}>Browse prices in Swat, then choose Bridge or Direct.</Text>

      {loading && services.length === 0 ? (
        <ActivityIndicator color={colors.ink} style={{ marginTop: 40 }} />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <FlatList
          data={services}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
          contentContainerStyle={{ paddingBottom: 40 }}
          renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() => navigation.navigate("ServiceDetail", { id: item.id })}
            >
              <Text style={styles.meta}>{item.category.name}</Text>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.desc} numberOfLines={2}>
                {item.description}
              </Text>
              <View style={styles.row}>
                <Text style={styles.provider}>
                  {item.provider.user.name} · {item.provider.city} · ★{" "}
                  {item.provider.ratingAvg.toFixed(1)}
                </Text>
                <Text style={styles.price}>
                  {formatMoney(item.bridgeTotalCents ?? bridgeTotalCents(item.priceCents))}
                </Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.mist, paddingHorizontal: 16, paddingTop: 12 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  brand: { fontSize: 28, fontWeight: "700", color: colors.ink },
  hello: { color: colors.inkMuted, marginTop: 2 },
  headerActions: { gap: 8, alignItems: "flex-end" },
  linkBtn: { paddingVertical: 4 },
  linkText: { color: colors.ink, fontWeight: "600" },
  lead: { marginVertical: 14, color: colors.inkMuted, fontSize: 15 },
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
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.inkMuted,
  },
  title: { marginTop: 6, fontSize: 18, fontWeight: "700", color: colors.ink },
  desc: { marginTop: 6, color: colors.inkMuted, lineHeight: 20 },
  row: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    alignItems: "flex-end",
  },
  provider: { flex: 1, color: colors.inkMuted, fontSize: 13 },
  price: { fontSize: 20, fontWeight: "700", color: colors.ink },
  error: { color: colors.clay, marginTop: 20 },
});
