import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from '../firebase';
import {
  ref,
  push,
  set,
  onValue,
  remove
} from 'firebase/database';

type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  image?: string;
};

const STORAGE_KEY = '@kasirapp_products';

export default function ProductScreen({ onBack }: any) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

const loadProducts = async () => {
  const productsRef = ref(db, 'products');

  onValue(productsRef, snapshot => {
    const data = snapshot.val();

    if (data) {
      const loadedProducts = Object.keys(data).map(key => ({
        id: key,
        ...data[key],
      }));

      setProducts(loadedProducts);
    } else {
      setProducts([]);
    }

    setLoading(false);
  });
};

  const saveProducts = async (data: Product[]) => {
    setProducts(data);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const addProduct = async () => {
  if (!name || !price || !stock) {
    Alert.alert('Error', 'Isi semua field');
    return;
  }

  try {
    const productsRef = ref(db, 'products');

    const newProductRef = push(productsRef);

    await set(newProductRef, {
      name,
      price: Number(price),
      stock: Number(stock),
      category: 'Umum',
      createdAt: new Date().toISOString(),
    });

    Alert.alert('Sukses', 'Produk berhasil ditambahkan');

    setName('');
    setPrice('');
    setStock('');
  } catch (error) {
    Alert.alert('Error', 'Gagal menambahkan produk');
    console.log(error);
  }
};

const deleteProduct = async (id: string) => {
  try {
    await remove(ref(db, `products/${id}`));

    Alert.alert('Sukses', 'Produk berhasil dihapus');
  } catch (error) {
    Alert.alert('Error', 'Gagal menghapus produk');
  }
};

  const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.title}>Produk</Text>
      </View>

      {/* TOTAL */}
      <View style={styles.cardTotal}>
        <Text style={styles.totalText}>Total Nilai Barang</Text>
        <Text style={styles.totalValue}>Rp {totalValue}</Text>
      </View>

      {/* FORM */}
      <View style={styles.form}>
        <TextInput
          placeholder="Nama Produk"
          value={name}
          onChangeText={setName}
          style={styles.input}
        />
        <TextInput
          placeholder="Harga"
          value={price}
          onChangeText={setPrice}
          keyboardType="numeric"
          style={styles.input}
        />
        <TextInput
          placeholder="Stok"
          value={stock}
          onChangeText={setStock}
          keyboardType="numeric"
          style={styles.input}
        />

        <TouchableOpacity style={styles.button} onPress={addProduct}>
          <Text style={styles.buttonText}>Tambah Produk</Text>
        </TouchableOpacity>
      </View>

      {/* LIST */}
      <ScrollView>
        {products.length === 0 ? (
          <Text style={styles.empty}>📦 Belum ada produk</Text>
        ) : (
          products.map(item => {
            const isLow = item.stock < 10;
            const isOut = item.stock === 0;

            return (
              <View key={item.id} style={styles.card}>
                <Text style={styles.name}>{item.name}</Text>
                <Text>Harga: Rp {item.price}</Text>
                <Text style={{
                  color: isOut ? 'red' : isLow ? 'orange' : 'black'
                }}>
                  Stok: {item.stock} {isOut ? '(Habis)' : isLow ? '(Menipis)' : ''}
                </Text>

                <TouchableOpacity
                  onPress={() => deleteProduct(item.id)}
                  style={styles.delete}
                >
                  <Text style={{ color: 'white' }}>Hapus</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fc' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366f1',
    padding: 15,
  },

  title: {
    color: 'white',
    fontSize: 20,
    marginLeft: 10,
  },

  cardTotal: {
    backgroundColor: '#6366f1',
    margin: 15,
    padding: 15,
    borderRadius: 10,
  },

  totalText: {
    color: 'white',
  },

  totalValue: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },

  form: {
    padding: 15,
  },

  input: {
    backgroundColor: 'white',
    padding: 10,
    marginBottom: 10,
    borderRadius: 8,
  },

  button: {
    backgroundColor: '#10b981',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  buttonText: {
    color: 'white',
  },

  card: {
    backgroundColor: 'white',
    margin: 10,
    padding: 15,
    borderRadius: 10,
  },

  name: {
    fontWeight: 'bold',
    fontSize: 16,
  },

  delete: {
    marginTop: 10,
    backgroundColor: 'red',
    padding: 8,
    borderRadius: 5,
    alignItems: 'center',
  },

  empty: {
    textAlign: 'center',
    marginTop: 20,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});