import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { DEFAULT_CITY, DIRECT_PRICE_LABEL } from "@webypixels/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { api, bridgeTotalCents, formatMoney } from "../api";
import { colors } from "../theme";
import type { RootStackParamList } from "../navigation";

type Props = NativeStackScreenProps<RootStackParamList, "ServiceDetail">;

type ServiceDetail = {
  id: string;
  title: string;
  description: string;
  priceCents: number;
  bridgeTotalCents?: number;
  priceUnit: string;
  category: { name: string };
  provider: {
    bio: string;
    city: string;
    areas: string;
    ratingAvg: number;
    verified: boolean;
    user: { name: string };
  };
};

export function ServiceDetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [service, setService] = useState<ServiceDetail | null>(null);
  const [path, setPath] = useState<"BRIDGE" | "DIRECT">("BRIDGE");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState(DEFAULT_CITY);
  const [notes, setNotes] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [contact, setContact] = useState<{
    name: string;
    phone: string | null;
    email: string;
  } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await api<{ service: ServiceDetail }>(`/api/services/${id}`, {
          auth: false,
        });
        setService(data.service);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  async function onSubmit() {
    if (!accepted) {
      setError("Acknowledge the liability terms first.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const data = await api<{
        booking: { id: string };
        contact: { name: string; phone: string | null; email: string } | null;
      }>("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          serviceId: id,
          path,
          address,
          city,
          notes,
          liabilityAccepted: true,
        }),
      });
      if (path === "DIRECT" && data.contact) {
        setContact(data.contact);
      } else {
        navigation.replace("Jobs");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.ink} />
      </View>
    );
  }

  if (!service) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error || "Not found"}</Text>
      </View>
    );
  }

  const bridgeTotal = service.bridgeTotalCents ?? bridgeTotalCents(service.priceCents);

  if (contact) {
    return (
      <ScrollView contentContainerStyle={styles.wrap}>
        <Text style={styles.kicker}>Direct contact</Text>
        <Text style={styles.title}>You can reach them now</Text>
        <Text style={styles.body}>
          Webypixels is not responsible for damage, quality, payment, or disputes on Direct jobs.
        </Text>
        <View style={styles.panel}>
          <Text style={styles.panelLine}>Name: {contact.name}</Text>
          <Text style={styles.panelLine}>Phone: {contact.phone || "Not listed"}</Text>
          <Text style={styles.panelLine}>Email: {contact.email}</Text>
        </View>
        <Pressable style={styles.primary} onPress={() => navigation.navigate("Jobs")}>
          <Text style={styles.primaryText}>View my jobs</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.kicker}>{service.category.name}</Text>
      <Text style={styles.title}>{service.title}</Text>
      <Text style={styles.body}>{service.description}</Text>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>{service.provider.user.name}</Text>
        <Text style={styles.panelLine}>
          {service.provider.city} · {service.provider.areas}
        </Text>
        <Text style={[styles.panelLine, { marginTop: 8 }]}>{service.provider.bio}</Text>
      </View>

      <View style={styles.pathRow}>
        <Pressable
          style={[styles.pathBtn, path === "BRIDGE" && styles.pathBtnActive]}
          onPress={() => {
            setPath("BRIDGE");
            setAccepted(false);
          }}
        >
          <Text style={[styles.pathTitle, path === "BRIDGE" && styles.pathTitleActive]}>
            Bridge
          </Text>
          <Text style={[styles.pathSub, path === "BRIDGE" && styles.pathSubActive]}>
            {formatMoney(bridgeTotal)} total
          </Text>
        </Pressable>
        <Pressable
          style={[styles.pathBtn, path === "DIRECT" && styles.pathBtnActive]}
          onPress={() => {
            setPath("DIRECT");
            setAccepted(false);
          }}
        >
          <Text style={[styles.pathTitle, path === "DIRECT" && styles.pathTitleActive]}>
            Direct
          </Text>
          <Text style={[styles.pathSub, path === "DIRECT" && styles.pathSubActive]}>
            {DIRECT_PRICE_LABEL}
          </Text>
        </Pressable>
      </View>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>
          {path === "BRIDGE" ? "Bridge-protected booking" : "Direct contact"}
        </Text>
        <Text style={styles.noticeBody}>
          {path === "BRIDGE"
            ? "We assign a provider, take payment through Webypixels, and stand behind Bridge jobs within our terms."
            : "You contact the provider yourself. Webypixels is not liable for damage, quality, delays, or payment disputes."}
        </Text>
      </View>

      <Text style={styles.label}>Address</Text>
      <TextInput style={styles.input} value={address} onChangeText={setAddress} placeholder="Street address" />
      <Text style={styles.label}>City</Text>
      <TextInput style={styles.input} value={city} onChangeText={setCity} />
      <Text style={styles.label}>Notes</Text>
      <TextInput
        style={[styles.input, { minHeight: 80, textAlignVertical: "top" }]}
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <Pressable style={styles.checkRow} onPress={() => setAccepted((v) => !v)}>
        <View style={[styles.checkbox, accepted && styles.checkboxOn]} />
        <Text style={styles.checkText}>
          I accept the {path === "BRIDGE" ? "Bridge" : "Direct"} terms
          {path === "DIRECT" ? " and Webypixels non-liability" : ""}.
        </Text>
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable style={styles.primary} onPress={onSubmit} disabled={submitting}>
        <Text style={styles.primaryText}>
          {submitting
            ? "Working…"
            : path === "BRIDGE"
              ? "Request Bridge booking"
              : "Reveal contact"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.mist },
  wrap: { padding: 16, paddingBottom: 48, backgroundColor: colors.mist },
  kicker: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.3,
    textTransform: "uppercase",
    color: colors.inkMuted,
  },
  title: { marginTop: 8, fontSize: 28, fontWeight: "700", color: colors.ink },
  body: { marginTop: 10, color: colors.inkMuted, lineHeight: 22, fontSize: 15 },
  panel: {
    marginTop: 16,
    padding: 14,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: "rgba(15,28,26,0.1)",
  },
  panelTitle: { fontWeight: "700", color: colors.ink, fontSize: 16 },
  panelLine: { marginTop: 4, color: colors.inkMuted, lineHeight: 20 },
  pathRow: { flexDirection: "row", gap: 8, marginTop: 16 },
  pathBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(15,28,26,0.15)",
    backgroundColor: "#fff",
    padding: 12,
  },
  pathBtnActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  pathTitle: { fontWeight: "700", color: colors.ink },
  pathTitleActive: { color: colors.mist },
  pathSub: { marginTop: 4, color: colors.inkMuted, fontSize: 12 },
  pathSubActive: { color: "rgba(244,247,245,0.8)" },
  notice: {
    marginTop: 14,
    padding: 12,
    backgroundColor: "#E7EEEA",
    borderWidth: 1,
    borderColor: "rgba(15,28,26,0.08)",
  },
  noticeTitle: { fontWeight: "700", color: colors.ink },
  noticeBody: { marginTop: 6, color: colors.inkMuted, lineHeight: 20 },
  label: { marginTop: 14, marginBottom: 6, fontWeight: "600", color: colors.ink },
  input: {
    borderWidth: 1,
    borderColor: "rgba(15,28,26,0.15)",
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  checkRow: { flexDirection: "row", gap: 10, marginTop: 16, alignItems: "flex-start" },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: colors.ink,
    marginTop: 2,
  },
  checkboxOn: { backgroundColor: colors.brass },
  checkText: { flex: 1, color: colors.ink, lineHeight: 20 },
  primary: {
    marginTop: 18,
    backgroundColor: colors.brass,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryText: { fontWeight: "700", color: colors.ink },
  error: { color: colors.clay, marginTop: 10 },
});
