import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';
import { ProductProvider } from './src/context/ProductContext';
import { CartProvider } from './src/context/CartContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { COLORS } from './src/styles/theme';

export default function App() {
  return (
    <View style={styles.container}>
      <AuthProvider>
        <ProductProvider>
          <CartProvider>
            <RootNavigator />
          </CartProvider>
        </ProductProvider>
      </AuthProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
});
