import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, Alert } from 'react-native';

export default function ProfilScreen({ user, onBack }: any) {
  const [name, setName] = useState(user.name);
  const [toko, setToko] = useState(user.namaToko || '');

  const handleSave = () => {
    Alert.alert('Sukses', 'Profil berhasil diupdate');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Halaman Profil</Text>

      {/* Input Nama */}
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Nama"
        style={styles.input}
      />

      {/* Input Nama Toko */}
      <TextInput
        value={toko}
        onChangeText={setToko}
        placeholder="Nama Toko"
        style={styles.input}
      />

      <Text style={styles.subtitle}>Data Profil</Text>

      {/* Data yang sudah diupdate */}
      <Text style={styles.nama}>Nama: {name}</Text>
      <Text>Email: {user.email}</Text>
      <Text>Toko: {toko}</Text>

      {/* Tombol Simpan */}
      <TouchableOpacity 
        style={[styles.button, { marginBottom: 10 }]}
        onPress={handleSave}
      >
        <Text style={styles.buttonText}>Simpan Perubahan</Text>
      </TouchableOpacity>

      {/* Tombol Kembali */}
      <TouchableOpacity 
        style={styles.button}
        onPress={onBack}
      >
        <Text style={styles.buttonText}>Kembali ke Beranda</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fc'
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20
  },

  subtitle: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 20
  },

  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    width: 250,
    marginBottom: 10,
    borderRadius: 8,
    backgroundColor: '#fff'
  },

  button: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 12,
    width: 250,
    alignItems: 'center'
  },

  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600'
  },

  nama: {
    fontSize: 18,
    marginTop: 10,
    color: 'blue'
  }
});