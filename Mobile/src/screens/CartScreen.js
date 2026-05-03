import React from 'react';
import { View, ScrollView, StyleSheet, Text, FlatList, Platform } from 'react-native';
import { Trash2, Plus, Minus } from 'lucide-react-native';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Button, EmptyState } from '../components/CommonComponents';
import { COLORS, SPACING, SIZES, BORDER_RADIUS, SHADOWS } from '../styles/theme';

export const CartScreen = ({ navigation }) => {
  const { cartItems, removeFromCart, updateCartQuantity, getCartTotal, createOrder } = useCart();
  const { user } = useAuth();
  const [isCheckingOut, setIsCheckingOut] = React.useState(false);

  // Check if any cart item is out of stock
  const outOfStockItems = cartItems.filter(item => (item.stock !== undefined && item.stock <= 0));
  const hasOutOfStock = outOfStockItems.length > 0;

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;

    // Block checkout if any item is out of stock
    if (hasOutOfStock) {
      const names = outOfStockItems.map(i => i.name).join(', ');
      if (Platform.OS === 'web') {
        window.alert(`Cannot checkout. These items are out of stock:\n\n${names}\n\nPlease remove them from your cart.`);
      }
      return;
    }

    setIsCheckingOut(true);
    try {
      const orderData = {
        customer: user.id,
        customerDetails: {
          name: user.name,
          email: user.email,
          phone: user.phone || '',
          address: user.address || '',
          city: user.city || '',
          state: user.state || '',
          zipCode: user.zipCode || '',
          country: user.country || '',
        },
        items: cartItems.map(item => ({
          part: item._id,
          supplier: item.supplier,
          quantity: item.quantity,
          price: item.price,
          subtotal: item.price * item.quantity,
        })),
        subtotal: getCartTotal(),
        tax: getCartTotal() * 0.1,
        shipping: 100,
        paymentMethod: 'cash_on_delivery', // Default for now
      };

      await createOrder(orderData);
      navigation.navigate('Orders');
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Button label="← Back" variant="outline" onPress={() => navigation.goBack()} />
          <Text style={styles.title}>Shopping Cart</Text>
        </View>
        <EmptyState
          title="Your Cart is Empty"
          message="Add some spare parts to get started!"
        />
        <View style={styles.emptyCartButton}>
          <Button label="Continue Shopping" onPress={() => navigation.navigate('Products')} />
        </View>
      </View>
    );
  }

  const subtotal = getCartTotal();
  const tax = subtotal * 0.1;
  const shipping = 100;
  const total = subtotal + tax + shipping;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Button label="← Back" variant="outline" onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Shopping Cart</Text>
      </View>

      <ScrollView style={styles.itemsList} showsVerticalScrollIndicator={false}>
        <FlatList
          data={cartItems}
          renderItem={({ item }) => (
            <View style={[styles.cartItem, (item.stock !== undefined && item.stock <= 0) && styles.outOfStockItem]}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.itemBrand}>{item.brand}</Text>
                <Text style={styles.itemPrice}>Rs. {item.price?.toFixed(2)}</Text>
                {item.stock !== undefined && item.stock <= 0 && (
                  <Text style={styles.outOfStockWarning}>❌ OUT OF STOCK — Remove to checkout</Text>
                )}
                {item.stock > 0 && (
                  <Text style={styles.inStockLabel}>📦 {item.stock} in stock</Text>
                )}
              </View>

              <View style={styles.quantityControl}>
                <Button
                  label="-"
                  onPress={() => updateCartQuantity(item._id, item.quantity - 1)}
                  style={styles.quantityBtn}
                />
                <Text style={styles.quantityValue}>{item.quantity}</Text>
                <Button
                  label="+"
                  onPress={() => updateCartQuantity(item._id, item.quantity + 1)}
                  style={styles.quantityBtn}
                />
              </View>

              <Text style={styles.subtotal}>
                Rs. {(item.price * item.quantity)?.toFixed(2)}
              </Text>

              <Button
                label=""
                onPress={() => removeFromCart(item._id)}
                variant="outline"
              >
                <Trash2 size={18} color={COLORS.danger} />
              </Button>
            </View>
          )}
          keyExtractor={(item) => item._id}
          scrollEnabled={false}
        />
      </ScrollView>

      {/* Price Summary */}
      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>Rs. {subtotal?.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Tax (10%)</Text>
          <Text style={styles.summaryValue}>Rs. {tax?.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Shipping</Text>
          <Text style={styles.summaryValue}>Rs. {shipping?.toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>Rs. {total?.toFixed(2)}</Text>
        </View>
      </View>

      {/* Out of Stock Warning */}
      {hasOutOfStock && (
        <View style={styles.stockWarning}>
          <Text style={styles.stockWarningText}>
            ⚠️ {outOfStockItems.length} item(s) in your cart are out of stock. Remove them to proceed.
          </Text>
        </View>
      )}

      {/* Checkout Button */}
      <View style={styles.footer}>
        <Button
          label={hasOutOfStock ? '❌ Cannot Checkout' : isCheckingOut ? 'Processing...' : 'Proceed to Checkout'}
          onPress={handleCheckout}
          disabled={isCheckingOut || hasOutOfStock}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.light,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
  },
  title: {
    fontSize: SIZES.lg,
    fontWeight: '600',
    color: COLORS.dark,
    marginLeft: SPACING.md,
    flex: 1,
  },
  itemsList: {
    flex: 1,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },
  cartItem: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.md,
  },
  itemInfo: {
    marginBottom: SPACING.md,
  },
  itemName: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: SPACING.xs,
  },
  itemBrand: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    marginBottom: SPACING.xs,
  },
  itemPrice: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  quantityBtn: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  quantityValue: {
    marginHorizontal: SPACING.md,
    fontWeight: '600',
    fontSize: SIZES.md,
    color: COLORS.dark,
  },
  subtotal: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: SPACING.md,
  },
  summary: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderTopLeftRadius: BORDER_RADIUS.lg,
    borderTopRightRadius: BORDER_RADIUS.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  summaryLabel: {
    fontSize: SIZES.md,
    color: COLORS.gray,
  },
  summaryValue: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.dark,
  },
  totalRow: {
    borderTopWidth: 2,
    borderTopColor: COLORS.lightGray,
    paddingTopStack: SPACING.md,
  },
  totalLabel: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  totalValue: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white,
  },
  emptyCartButton: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  outOfStockItem: {
    borderWidth: 2,
    borderColor: '#F44336',
    backgroundColor: '#FFF3F3',
  },
  outOfStockWarning: {
    fontSize: 11,
    color: '#F44336',
    fontWeight: 'bold',
    marginTop: 4,
  },
  inStockLabel: {
    fontSize: 11,
    color: '#4CAF50',
    fontWeight: '600',
    marginTop: 2,
  },
  stockWarning: {
    backgroundColor: '#FFF3E0',
    padding: SPACING.md,
    marginHorizontal: SPACING.lg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FF9800',
  },
  stockWarningText: {
    fontSize: 13,
    color: '#E65100',
    fontWeight: '600',
    textAlign: 'center',
  },
});

