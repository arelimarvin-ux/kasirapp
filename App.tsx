// App.tsx
import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Platform, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from './firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';

import {
  ref,
  set,
} from 'firebase/database';

import LoginScreen from './auth/LoginScreen';
import RegisterScreen from './auth/RegisterScreen';
import ProfileSetupScreen from './auth/ProfileSetupScreen';
import HomeScreen from './auth/HomeScreen';

const USERS_KEY = '@kasirapp_users';

type UserData = {
  name: string;
  email: string;
  password: string;
  role?: string;
  outlet?: string;
  namaToko?: string;
  alamat?: string;
  telepon?: string;
  isProfileComplete?: boolean;
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const [showRegister, setShowRegister] = useState(false);
  const [users, setUsers] = useState<Record<string, UserData>>({});

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem(USERS_KEY);
        if (jsonValue) {
          const parsed = JSON.parse(jsonValue);
          console.log('Data dimuat dari AsyncStorage:', parsed);
          setUsers(parsed);
        }
      } catch (e) {
        console.error('Gagal memuat data:', e);
      }
    };
    loadUsers();
  }, []);

  const saveUsers = async (newUsers: typeof users) => {
    try {
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(newUsers));
      console.log('Data disimpan ke AsyncStorage');
    } catch (e) {
      console.error('Gagal menyimpan:', e);
    }
  };

const handleRegister = async (
  name: string,
  email: string,
  password: string,
  outlet: string
) => {
  try {
    const trimmedEmail = email.trim().toLowerCase();

    const userCredential = await createUserWithEmailAndPassword(
      auth,
      trimmedEmail,
      password
    );

    const user = userCredential.user;

    await set(ref(db, 'users/' + user.uid), {
      name: name.trim(),
      email: trimmedEmail,
      role: 'operator',
      outlet: outlet.trim(),
      isProfileComplete: false,
      createdAt: new Date().toISOString(),
    });

    Alert.alert(
      'Pendaftaran Berhasil',
      'Akun berhasil dibuat dan disimpan ke Firebase.'
    );

    setCurrentUserEmail(trimmedEmail);
    setIsLoggedIn(true);

    return true;
  } catch (error: any) {
    Alert.alert(
      'Registrasi Gagal',
      error.message || 'Terjadi kesalahan'
    );

    return false;
  }
};

const handleLogin = async (
  email: string,
  password: string
) => {
  console.log('handleLogin dipanggil');
  try {
    const trimmedEmail = email.trim().toLowerCase();

    const userCredential = await signInWithEmailAndPassword(
      auth,
      trimmedEmail,
      password
    );

    const firebaseUser: UserData = {
  name: userCredential.user.email?.split('@')[0] || 'Pengguna',
  email: trimmedEmail,
  password: '',
  isProfileComplete: true,
};

setUsers({
  [trimmedEmail]: firebaseUser,
});
    setCurrentUserEmail(trimmedEmail);
    setIsLoggedIn(true);

    Alert.alert(
      'Login Berhasil',
      `Selamat datang kembali, ${userCredential.user.email}`
    );

    return true;
} catch (error: any) {
  console.error('ERROR LOGIN:', error);

  Alert.alert(
    'Login Gagal',
    error.message || 'Email atau password salah'
  );

  return false;
}
};

  const handleProfileComplete = (updates: Partial<UserData>) => {
    if (!currentUserEmail) return;

    const updatedUser = {
      ...users[currentUserEmail],
      ...updates,
      isProfileComplete: true,
    };

    const updatedUsers = { ...users, [currentUserEmail]: updatedUser };
    setUsers(updatedUsers);
    saveUsers(updatedUsers);

    Alert.alert('Sukses', 'Profil toko telah dilengkapi. Selamat datang di beranda!');
  };

const currentUser = currentUserEmail
  ? users[currentUserEmail]
  : {
      name: 'Pengguna',
      email: currentUserEmail || '',
      isProfileComplete: true,
    };

  if (!isLoggedIn) {
    return (
      <View style={styles.container}>
        {showRegister ? (
          <RegisterScreen onRegister={handleRegister} onBackToLogin={() => setShowRegister(false)} />
        ) : (
          <LoginScreen onLogin={handleLogin} switchToRegister={() => setShowRegister(true)} />
        )}
        {Platform.OS !== 'web' && <StatusBar style="dark" />}
      </View>
    );
  }

  if (currentUser && !currentUser.isProfileComplete) {
    return (
      <ProfileSetupScreen
        user={currentUser}
        onComplete={handleProfileComplete}
        onLogout={() => {
          setIsLoggedIn(false);
          setCurrentUserEmail(null);
        }}
      />
    );
  }

  return currentUser ? (
    <HomeScreen
      user={currentUser}
      onLogout={() => {
        setIsLoggedIn(false);
        setCurrentUserEmail(null);
      }}
    />
  ) : null;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fc' },
}); 