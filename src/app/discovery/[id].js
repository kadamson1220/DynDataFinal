import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { db } from "../../firebase/firebaseConfig";
import {
  createDiscovery,
  deleteDiscovery,
  updateDiscovery,
} from "../../firebase/discoveries";
import { useCurrentUser } from "../../context/AuthContext";

const PHOTO_DIRECTORY = new Directory(Paths.document, "field-notes-photos");

export default function DiscoveryDetailsScreen() {
  const { id } = useLocalSearchParams();
  const user = useCurrentUser();
  const isNew = id === "new";
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photoUri, setPhotoUri] = useState(null);
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || isNew) return;
    getDoc(doc(db, "discoveries", String(id)))
      .then((snap) => {
        if (!snap.exists() || snap.data().userId !== user.uid) {
          setError("This discovery is not available.");
          return;
        }
        const data = snap.data();
        setTitle(data.title || "");
        setDescription(data.description || "");
        setPhotoUri(data.photoUri || null);
        if (data.latitude != null && data.longitude != null)
          setCoords({ latitude: data.latitude, longitude: data.longitude });
      })
      .catch((e) => setError(e.message || "Could not open this discovery."))
      .finally(() => setLoading(false));
  }, [user, id, isNew]);

  if (!user) return <Redirect href="/" />;

  async function takePhoto() {
    setError("");
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setError(
          "Camera access is off. Allow camera access in your phone settings to take a photo."
        );
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.[0])
        setPhotoUri(result.assets[0].uri);
    } catch (e) {
      setError(e.message || "Could not open the camera.");
    }
  }

  async function getLocation() {
    setError("");
    setSaving(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        setError(
          "Location access was denied. You can still save without coordinates."
        );
        return;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCoords({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    } catch (e) {
      setError(
        e.message ||
          "Could not get your location. You can still save without it."
      );
    } finally {
      setSaving(false);
    }
  }

  function copyPhoto(uri) {
    if (!PHOTO_DIRECTORY.exists)
      PHOTO_DIRECTORY.create({ idempotent: true, intermediates: true });
    const extension = uri.split("?")[0].split(".").pop() || "jpg";
    const file = new File(
      PHOTO_DIRECTORY,
      `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`
    );
    new File(uri).copy(file);
    return file.uri;
  }

  async function save() {
    if (!title.trim()) {
      setError("Add a title for this discovery.");
      return;
    }
    if (isNew && !photoUri) {
      setError("Take a photo before saving your discovery.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      let savedPhoto = photoUri;
      if (photoUri && !photoUri.startsWith(PHOTO_DIRECTORY.uri))
        savedPhoto = copyPhoto(photoUri);
      const fields = {
        title: title.trim(),
        description: description.trim(),
        photoUri: savedPhoto || null,
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
      };
      if (isNew) await createDiscovery(user.uid, fields);
      else await updateDiscovery(String(id), fields);
      router.replace("/discoveries");
    } catch (e) {
      setError(e.message || "Could not save this discovery.");
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete() {
    Alert.alert("Delete discovery?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDiscovery(String(id));
            router.replace("/discoveries");
          } catch (e) {
            setError(e.message || "Could not delete this discovery.");
          }
        },
      },
    ]);
  }

  if (loading)
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#36563C" />
        <Text style={styles.muted}>Opening your discovery…</Text>
      </View>
    );

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.nav}>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.back}>‹ BACK</Text>
          </Pressable>
          <Text style={styles.navLabel}>
            {isNew ? "NEW ENTRY" : "FIELD NOTE"}
          </Text>
          {!isNew ? (
            <Pressable onPress={confirmDelete}>
              <Text style={styles.delete}>Delete</Text>
            </Pressable>
          ) : (
            <View style={{ width: 48 }} />
          )}
        </View>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.heading}>
            {isNew ? "Make an entry" : "The details"}
          </Text>
          <Pressable style={styles.photoBox} onPress={takePhoto}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photo} />
            ) : (
              <View style={styles.photoEmpty}>
                <Text style={styles.camera}>+</Text>
                <Text style={styles.photoTitle}>Add a photo</Text>
              </View>
            )}
            {photoUri ? (
              <View style={styles.photoBadge}>
                <Text style={styles.photoBadgeText}>RETAKE</Text>
              </View>
            ) : null}
          </Pressable>
          <Text style={styles.label}>TITLE</Text>
          <TextInput
            style={styles.input}
            placeholder="Monarch butterfly..."
            placeholderTextColor="#9A9C90"
            value={title}
            onChangeText={setTitle}
            maxLength={70}
          />
          <Text style={styles.label}>YOUR NOTES</Text>
          <TextInput
            style={[styles.input, styles.notes]}
            placeholder="Large, bright orange-and-black..."
            placeholderTextColor="#9A9C90"
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
            maxLength={500}
          />
          <View style={styles.locationCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.locationTitle}>LOCATION</Text>
              <Text style={styles.locationValue}>
                {coords
                  ? `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(
                      5
                    )}`
                  : "No coordinates yet"}
              </Text>
            </View>
            <Pressable
              style={styles.locationButton}
              onPress={getLocation}
              disabled={saving}
            >
              <Text style={styles.locationButtonText}>
                {saving ? "…" : "Add Location"}
              </Text>
            </Pressable>
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Pressable
            style={[styles.saveButton, saving && { opacity: 0.7 }]}
            onPress={save}
            disabled={saving}
          >
            <Text style={styles.saveText}>
              {saving ? "Saving…" : isNew ? "Save discovery" : "Save changes"}
            </Text>
          </Pressable>
          <Text style={styles.note}>
            Your photo is stored on this phone. GPS is optional if permission is
            denied.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F4F3EC" },
  nav: {
    height: 52,
    paddingHorizontal: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  back: { color: "#50664F", fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  navLabel: {
    color: "#8A9283",
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: "700",
  },
  delete: { color: "#A44335", fontSize: 13, fontWeight: "600" },
  content: { paddingHorizontal: 22, paddingTop: 11, paddingBottom: 32 },
  kicker: {
    fontSize: 10,
    color: "#87917D",
    fontWeight: "700",
    letterSpacing: 2,
  },
  heading: {
    color: "#233B2A",
    fontSize: 29,
    fontWeight: "800",
    marginTop: 7,
    marginBottom: 18,
  },
  photoBox: {
    height: 210,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#E6E9DE",
    marginBottom: 22,
  },
  photo: { width: "100%", height: "100%" },
  photoEmpty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#D6DDCF",
    borderStyle: "dashed",
    borderRadius: 20,
  },
  camera: { color: "#587254", fontSize: 42 },
  photoTitle: {
    color: "#3F5C42",
    fontWeight: "700",
    fontSize: 16,
    marginTop: 5,
  },
  photoHint: { color: "#87917D", fontSize: 12, marginTop: 4 },
  photoBadge: {
    position: "absolute",
    right: 12,
    bottom: 12,
    backgroundColor: "#233B2A",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  photoBadgeText: {
    color: "#FFF",
    fontSize: 9,
    letterSpacing: 1,
    fontWeight: "700",
  },
  label: {
    fontSize: 10,
    color: "#75816F",
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  input: {
    minHeight: 51,
    backgroundColor: "#FFFDF7",
    borderColor: "#E3E4D9",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    color: "#293D2D",
    fontSize: 15,
    marginBottom: 18,
  },
  notes: { minHeight: 108, paddingTop: 13 },
  locationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E7EADF",
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
  },
  locationTitle: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.4,
    color: "#788574",
  },
  locationValue: { fontSize: 12, color: "#445841", marginTop: 5 },
  locationButton: {
    backgroundColor: "#FFFDF7",
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 10,
  },
  locationButtonText: { color: "#36563C", fontSize: 12, fontWeight: "700" },
  error: { color: "#A44335", fontSize: 13, lineHeight: 18, marginBottom: 12 },
  saveButton: {
    height: 54,
    backgroundColor: "#36563C",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  saveText: { color: "#FFF", fontSize: 15, fontWeight: "700" },
  note: {
    textAlign: "center",
    color: "#8A9184",
    fontSize: 11,
    marginTop: 13,
    lineHeight: 16,
  },
  loading: {
    flex: 1,
    backgroundColor: "#F4F3EC",
    justifyContent: "center",
    alignItems: "center",
  },
  muted: { color: "#758071", marginTop: 10 },
});
