import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native";
import { Api } from "../services/api.js";
import { useAuth } from "../services/auth.js";

export function ProfileScreen() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { logout } = useAuth();

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await Api.getProfile();
      setProfile(res?.user ?? res);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      {error && <Text style={styles.error}>{error}</Text>}
      {!profile && !error && <Text>No profile data available.</Text>}
      {profile && (
        <View style={styles.card}>
          <Text style={styles.field}>Username: <Text style={styles.value}>{profile.username}</Text></Text>
          {/* Add more fields here if token contains them */}
        </View>
      )}

      <TouchableOpacity style={styles.logout} onPress={logout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f8f9fb" },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 12 },
  card: { backgroundColor: "#fff", padding: 16, borderRadius: 8 },
  field: { marginBottom: 8, fontWeight: "600" },
  value: { fontWeight: "400" },
  error: { color: "#c82333", marginBottom: 8 },
  logout: { marginTop: 20, backgroundColor: "#ef4444", padding: 12, borderRadius: 8, alignItems: "center" },
  logoutText: { color: "#fff", fontWeight: "700" },
});
