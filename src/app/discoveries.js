import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, Redirect } from "expo-router";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import { listenToDiscoveries } from "../firebase/discoveries";
import { useCurrentUser } from "../context/AuthContext";

function DiscoveryCard({ item }) {
  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push(`/discovery/${item.id}`)}
    >
      {item.photoUri ? (
        <Image source={{ uri: item.photoUri }} style={styles.photo} />
      ) : (
        <View style={[styles.photo, styles.noPhoto]}>
          <Text style={{ fontSize: 28 }}>✳</Text>
        </View>
      )}
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.arrow}>↗</Text>
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {item.description || "A little thing worth remembering."}
        </Text>
        <Text style={styles.location}>
          {item.latitude == null
            ? "LOCATION NOT SAVED"
            : `${item.latitude.toFixed(4)}°  ·  ${item.longitude.toFixed(4)}°`}
        </Text>
      </View>
    </Pressable>
  );
}

export default function DiscoveriesScreen() {
  const user = useCurrentUser();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user) return;
    return listenToDiscoveries(
      user.uid,
      (rows) => {
        setItems(rows);
        setLoading(false);
      },
      (e) => {
        setError(e.message || "Could not load discoveries.");
        setLoading(false);
      }
    );
  }, [user]);
  if (!user) return <Redirect href="/" />;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.kicker}>NATURE JOURNAL</Text>
          <Text style={styles.title}>Your discoveries</Text>
          <Text style={styles.count}>
            {items.length} {items.length === 1 ? "moment" : ""} entries
          </Text>
        </View>
        <Pressable onPress={() => signOut(auth)} style={styles.logout}>
          <Text style={styles.logoutText}>Exit</Text>
        </Pressable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color="#36563C" />
          <Text style={styles.loading}>Gathering your notes…</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <DiscoveryCard item={item} />}
          contentContainerStyle={items.length ? styles.list : styles.emptyList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔎</Text>
              <Text style={styles.emptyTitle}>No discoveries</Text>
              <Text style={styles.emptyText}>
                Add your first discovery with a photo and a place.
              </Text>
            </View>
          }
        />
      )}
      <Pressable
        style={styles.addButton}
        onPress={() => router.push("/discovery/new")}
      >
        <Text style={styles.addText}>Add discovery</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F4F3EC", paddingHorizontal: 21 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 13,
    paddingBottom: 19,
  },
  kicker: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    color: "#85917C",
  },
  title: { fontSize: 29, fontWeight: "800", color: "#233B2A", marginTop: 8 },
  count: { color: "#788274", fontSize: 13, marginTop: 4 },
  logout: {
    borderRadius: 18,
    backgroundColor: "#E7E9DF",
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  logoutText: { color: "#4E624E", fontWeight: "700", fontSize: 12 },
  intro: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#E2E3D8",
    paddingVertical: 14,
    marginBottom: 16,
  },
  introText: { color: "#687463", fontSize: 14, fontStyle: "italic" },
  list: { paddingBottom: 110 },
  card: {
    borderRadius: 18,
    backgroundColor: "#FFFDF7",
    overflow: "hidden",
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E8E6DA",
  },
  photo: { width: "100%", height: 190, backgroundColor: "#E3E7DC" },
  noPhoto: { alignItems: "center", justifyContent: "center" },
  cardBody: { padding: 15 },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitle: { flex: 1, color: "#2C432F", fontWeight: "700", fontSize: 18 },
  arrow: { color: "#76836F", fontSize: 20, paddingLeft: 8 },
  description: { color: "#737B6F", marginTop: 6, fontSize: 13, lineHeight: 19 },
  location: {
    color: "#71836E",
    fontWeight: "700",
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 13,
  },
  emptyList: { flexGrow: 1, justifyContent: "center", paddingBottom: 100 },
  empty: { alignItems: "center", paddingHorizontal: 30 },
  emptyIcon: { fontSize: 38, color: "#72856E" },
  emptyTitle: {
    color: "#2C432F",
    fontSize: 21,
    fontWeight: "700",
    marginTop: 10,
  },
  emptyText: {
    color: "#758071",
    textAlign: "center",
    lineHeight: 21,
    marginTop: 7,
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  loading: { color: "#758071", marginTop: 10 },
  error: { color: "#A44335", marginBottom: 10 },
  addButton: {
    position: "absolute",
    bottom: 22,
    left: 21,
    right: 21,
    height: 55,
    borderRadius: 16,
    backgroundColor: "#36563C",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  plus: { color: "#FFF", fontSize: 21, marginRight: 7 },
  addText: { color: "#FFF", fontSize: 15, fontWeight: "700" },
});
