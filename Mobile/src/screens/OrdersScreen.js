import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, Text, TouchableOpacity, Platform, TextInput } from 'react-native';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner, EmptyState } from '../components/CommonComponents';
import { COLORS, SPACING, SIZES, BORDER_RADIUS, SHADOWS } from '../styles/theme';

export const OrdersScreen = ({ navigation }) => {
  const { orders, loading, fetchOrders, updateOrderStatus, editOrderItems, deleteOrder, payOrder } = useCart();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null); // order ID being edited
  const [editItems, setEditItems] = useState([]); // items being edited

  const isSupplier = user?.role === 'supplier';

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    if (isSupplier) {
      await fetchOrders({ supplierId: user.id });
    } else {
      await fetchOrders({ customerId: user.id });
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  // --- Supplier: Mark as Shipped ---
  const handleShipOrder = async (orderId) => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Mark this order as Shipped?');
      if (!confirmed) return;
    }
    setUpdatingId(orderId);
    try {
      const result = await updateOrderStatus(orderId, 'dispatched', user.role, user.id);
      if (!result.success && Platform.OS === 'web') {
        window.alert('Error: ' + (result.error || 'Failed to update'));
      }
    } finally {
      setUpdatingId(null);
    }
  };

  // --- Customer: Start editing an order ---
  const startEditing = (order) => {
    setEditingOrder(order._id);
    setEditItems(order.items.map(item => ({
      part: item.part?._id || item.part,
      supplier: item.supplier?._id || item.supplier,
      quantity: item.quantity,
      price: item.price,
      subtotal: item.price * item.quantity,
      partName: item.part?.name || 'Part',
    })));
  };

  const cancelEditing = () => {
    setEditingOrder(null);
    setEditItems([]);
  };

  const updateItemQuantity = (index, newQty) => {
    const qty = Math.max(1, parseInt(newQty) || 1);
    setEditItems(prev => prev.map((item, i) =>
      i === index ? { ...item, quantity: qty, subtotal: item.price * qty } : item
    ));
  };

  const saveEdits = async (orderId) => {
    const itemsToSend = editItems.map(({ part, supplier, quantity, price, subtotal }) => ({
      part, supplier, quantity, price, subtotal: price * quantity,
    }));
    setUpdatingId(orderId);
    const result = await editOrderItems(orderId, itemsToSend, user.id);
    setUpdatingId(null);
    if (result.success) {
      setEditingOrder(null);
      setEditItems([]);
      if (Platform.OS === 'web') window.alert('Order updated!');
    } else {
      if (Platform.OS === 'web') window.alert('Error: ' + result.error);
    }
  };

  // --- Customer: Delete order ---
  const handleDeleteOrder = async (orderId, orderNumber) => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`Delete order ${orderNumber}? This cannot be undone.`);
      if (!confirmed) return;
    }
    setUpdatingId(orderId);
    const result = await deleteOrder(orderId, user.id);
    setUpdatingId(null);
    if (!result.success && Platform.OS === 'web') {
      window.alert('Error: ' + result.error);
    }
  };

  // --- Customer: Pay for shipped order ---
  const handlePayOrder = async (orderId, orderNumber, total) => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`Pay Rs. ${total?.toFixed(2)} for order ${orderNumber}?`);
      if (!confirmed) return;
    }
    setUpdatingId(orderId);
    const result = await payOrder(orderId, user.id);
    setUpdatingId(null);
    if (result.success) {
      if (Platform.OS === 'web') window.alert('Payment successful! Order marked as Delivered.');
    } else {
      if (Platform.OS === 'web') window.alert('Payment failed: ' + result.error);
    }
  };

  // --- Helpers ---
  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending': return '🟡 PENDING';
      case 'dispatched': return '📦 SHIPPED';
      case 'delivered': return '✅ DELIVERED';
      case 'cancelled': return '❌ CANCELLED';
      default: return status?.toUpperCase();
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#FF9800';
      case 'dispatched': return '#2196F3';
      case 'delivered': return '#4CAF50';
      case 'cancelled': return '#F44336';
      default: return COLORS.gray;
    }
  };

  // Split orders into sections
  const pendingOrders = orders.filter(o => o.status === 'pending');
  const shippedOrders = orders.filter(o => o.status === 'dispatched');
  const deliveredOrders = orders.filter(o => o.status === 'delivered');

  if (loading && !refreshing && orders.length === 0) {
    return <LoadingSpinner />;
  }

  // --- Render a single order card ---
  const renderOrderCard = (order) => {
    const isEditing = editingOrder === order._id;

    return (
      <View key={order._id} style={styles.orderCard}>
        {/* Order Header with Order Number */}
        <View style={styles.orderHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.orderNumber}>{order.orderNumber}</Text>
            <Text style={styles.orderDate}>
              {new Date(order.createdAt).toLocaleDateString()}
            </Text>
          </View>
          <View style={[styles.statusChip, { backgroundColor: getStatusColor(order.status) }]}>
            <Text style={styles.statusChipText}>{getStatusLabel(order.status)}</Text>
          </View>
        </View>

        {/* Customer Info (Supplier view only) */}
        {isSupplier && (
          <View style={styles.customerInfo}>
            <Text style={styles.sectionLabel}>Customer</Text>
            <Text style={styles.infoValue}>
              {order.customer?.name || order.customerDetails?.name || 'N/A'}
            </Text>
            <Text style={styles.infoValueSmall}>
              {order.customer?.email || order.customerDetails?.email || ''}
            </Text>
          </View>
        )}

        {/* Order Items */}
        <View style={styles.itemsSection}>
          <Text style={styles.sectionLabel}>Items</Text>
          {isEditing ? (
            // Editable items
            editItems.map((item, index) => (
              <View key={index} style={styles.editItemRow}>
                <Text style={styles.editItemName} numberOfLines={1}>{item.partName}</Text>
                <View style={styles.qtyEditor}>
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => updateItemQuantity(index, item.quantity - 1)}
                  >
                    <Text style={styles.qtyBtnText}>-</Text>
                  </TouchableOpacity>
                  <TextInput
                    style={styles.qtyInput}
                    value={String(item.quantity)}
                    onChangeText={(val) => updateItemQuantity(index, val)}
                    keyboardType="number-pad"
                  />
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => updateItemQuantity(index, item.quantity + 1)}
                  >
                    <Text style={styles.qtyBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.editItemPrice}>Rs. {(item.price * item.quantity).toFixed(2)}</Text>
              </View>
            ))
          ) : (
            // Read-only items
            order.items?.map((item, index) => (
              <View key={index} style={styles.orderItem}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.part?.name || 'Part'} × {item.quantity}
                </Text>
                <Text style={styles.itemPrice}>Rs. {item.subtotal?.toFixed(2)}</Text>
              </View>
            ))
          )}
        </View>

        {/* Total */}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>Rs. {order.total?.toFixed(2)}</Text>
        </View>

        {/* Payment Status (visible to supplier always, customer on shipped+) */}
        {(isSupplier || order.status === 'dispatched' || order.status === 'delivered') && (
          <View style={[
            styles.paymentBadge,
            { backgroundColor: order.paymentStatus === 'completed' ? '#E8F5E9' : '#FFF3E0' }
          ]}>
            <Text style={styles.paymentLabel}>Payment:</Text>
            <Text style={[
              styles.paymentValue,
              { color: order.paymentStatus === 'completed' ? '#4CAF50' : '#FF9800' }
            ]}>
              {order.paymentStatus === 'completed' ? '✅ PAID' : '⏳ PENDING'}
            </Text>
          </View>
        )}

        {/* === ACTION BUTTONS === */}

        {/* Supplier: Ship button (pending only) */}
        {isSupplier && order.status === 'pending' && (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#2196F3' }]}
            onPress={() => handleShipOrder(order._id)}
            disabled={updatingId === order._id}
          >
            <Text style={styles.actionBtnText}>
              {updatingId === order._id ? '⏳ Updating...' : '📦 Mark as Shipped'}
            </Text>
          </TouchableOpacity>
        )}

        {/* Customer: Pay button (shipped + unpaid only) */}
        {!isSupplier && order.status === 'dispatched' && order.paymentStatus !== 'completed' && (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#4CAF50' }]}
            onPress={() => handlePayOrder(order._id, order.orderNumber, order.total)}
            disabled={updatingId === order._id}
          >
            <Text style={styles.actionBtnText}>
              {updatingId === order._id ? '⏳ Processing...' : `💳 Pay Rs. ${order.total?.toFixed(2)}`}
            </Text>
          </TouchableOpacity>
        )}

        {/* Customer: Edit / Delete buttons (pending only) */}
        {!isSupplier && order.status === 'pending' && !isEditing && (
          <View style={styles.customerActions}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#FF9800', flex: 1, marginRight: 6 }]}
              onPress={() => startEditing(order)}
            >
              <Text style={styles.actionBtnText}>✏️ Edit Quantity</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#F44336', flex: 1, marginLeft: 6 }]}
              onPress={() => handleDeleteOrder(order._id, order.orderNumber)}
              disabled={updatingId === order._id}
            >
              <Text style={styles.actionBtnText}>
                {updatingId === order._id ? '⏳...' : '🗑️ Delete'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Customer: Save / Cancel editing */}
        {!isSupplier && isEditing && (
          <View style={styles.customerActions}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#4CAF50', flex: 1, marginRight: 6 }]}
              onPress={() => saveEdits(order._id)}
              disabled={updatingId === order._id}
            >
              <Text style={styles.actionBtnText}>
                {updatingId === order._id ? '⏳ Saving...' : '✅ Save Changes'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: COLORS.gray, flex: 1, marginLeft: 6 }]}
              onPress={cancelEditing}
            >
              <Text style={styles.actionBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  // --- Section renderer ---
  const renderSection = (title, ordersList, emoji) => {
    if (ordersList.length === 0) return null;
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{emoji} {title} ({ordersList.length})</Text>
        {ordersList.map(order => renderOrderCard(order))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{isSupplier ? 'Customer Orders' : 'My Orders'}</Text>
        <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
          <Text style={styles.refreshText}>🔄 Refresh</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.ordersList} showsVerticalScrollIndicator={false}>
        {orders.length > 0 ? (
          <View style={styles.listContainer}>
            {renderSection('Pending Orders', pendingOrders, '🟡')}
            {renderSection('Shipped Orders', shippedOrders, '📦')}
            {renderSection('Delivered Orders', deliveredOrders, '✅')}
          </View>
        ) : (
          <EmptyState
            title={isSupplier ? "No Orders Received" : "No Orders Yet"}
            message={isSupplier ? "You haven't received any orders yet." : "Start shopping to place your first order!"}
          />
        )}
      </ScrollView>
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
    justifyContent: 'space-between',
    ...SHADOWS.sm,
  },
  title: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  refreshButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: COLORS.light,
    borderRadius: BORDER_RADIUS.md,
  },
  refreshText: {
    fontSize: SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  ordersList: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  listContainer: {
    paddingVertical: SPACING.md,
  },
  // --- Sections ---
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: SPACING.sm,
    paddingBottom: SPACING.xs,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  // --- Order Card ---
  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.md,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  orderNumber: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  orderDate: {
    fontSize: SIZES.xs,
    color: COLORS.gray,
    marginTop: 2,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusChipText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: 'bold',
  },
  // --- Customer Info ---
  customerInfo: {
    backgroundColor: '#f0f8ff',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  sectionLabel: {
    fontSize: SIZES.xs,
    fontWeight: 'bold',
    color: COLORS.dark,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: SIZES.sm,
    color: COLORS.dark,
    fontWeight: '600',
  },
  infoValueSmall: {
    fontSize: SIZES.xs,
    color: COLORS.gray,
  },
  // --- Items ---
  itemsSection: {
    borderTopWidth: 1,
    borderTopColor: COLORS.light,
    paddingTop: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  itemName: {
    fontSize: SIZES.sm,
    color: COLORS.dark,
    flex: 1,
  },
  itemPrice: {
    fontSize: SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  // --- Edit Items ---
  editItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  editItemName: {
    fontSize: SIZES.sm,
    color: COLORS.dark,
    flex: 1,
  },
  qtyEditor: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  qtyBtn: {
    backgroundColor: COLORS.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
  qtyInput: {
    width: 40,
    textAlign: 'center',
    fontSize: SIZES.md,
    fontWeight: 'bold',
    marginHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.primary,
    paddingVertical: 2,
  },
  editItemPrice: {
    fontSize: SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary,
    width: 80,
    textAlign: 'right',
  },
  // --- Total ---
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.light,
    paddingTop: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  totalLabel: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  totalValue: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  // --- Actions ---
  actionBtn: {
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  actionBtnText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: SIZES.sm,
  },
  customerActions: {
    flexDirection: 'row',
    marginTop: SPACING.xs,
  },
  // --- Payment ---
  paymentBadge: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  paymentLabel: {
    fontSize: SIZES.sm,
    fontWeight: '600',
    color: COLORS.dark,
  },
  paymentValue: {
    fontSize: SIZES.sm,
    fontWeight: 'bold',
  },
});

