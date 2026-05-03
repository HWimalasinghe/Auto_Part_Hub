import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, Text } from 'react-native';
import { orderAPI } from '../utils/api';
import { Button, LoadingSpinner, EmptyState, Badge } from '../components/CommonComponents';
import { COLORS, SPACING, SIZES, BORDER_RADIUS, SHADOWS } from '../styles/theme';

export const OrderDetailsScreen = ({ navigation, route }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderDetails();
  }, []);

  const fetchOrderDetails = async () => {
    try {
      const response = await orderAPI.getById(orderId);
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!order) {
    return <EmptyState title="Order Not Found" message="This order is no longer available" />;
  }

  const statusColors = {
    pending: COLORS.warning,
    confirmed: COLORS.accent,
    processing: COLORS.accent,
    dispatched: COLORS.success,
    delivered: COLORS.success,
    cancelled: COLORS.danger,
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Back Button */}
      <View style={styles.backButton}>
        <Button label="← Back" variant="outline" onPress={() => navigation.goBack()} />
      </View>

      {/* Order Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.orderNumber}>{order.orderNumber}</Text>
          <Text style={styles.orderDate}>
            {new Date(order.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </Text>
        </View>
        <Badge label={order.status?.toUpperCase()} />
      </View>

      {/* Status Timeline */}
      <View style={styles.statusSection}>
        <Text style={styles.sectionTitle}>Order Status</Text>
        <View style={styles.statusTimeline}>
          {['pending', 'processing', 'dispatched', 'delivered'].map((status, index) => (
            <View key={status} style={styles.timelineItem}>
              <View
                style={[
                  styles.timelineCircle,
                  {
                    backgroundColor:
                      ['pending', 'confirmed', 'processing', 'dispatched', 'delivered'].includes(order.status) &&
                      ['pending', 'confirmed', 'processing', 'dispatched', 'delivered'].indexOf(order.status) >= index
                        ? statusColors[order.status]
                        : COLORS.lightGray,
                  },
                ]}
              />
              <Text style={styles.statusLabel}>{status.charAt(0).toUpperCase() + status.slice(1)}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Items Section */}
      <View style={styles.itemsSection}>
        <Text style={styles.sectionTitle}>Order Items</Text>
        {order.items?.map((item, index) => (
          <View key={index} style={styles.itemCard}>
            <View>
              <Text style={styles.itemName} numberOfLines={2}>{item.part?.name}</Text>
              <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
            </View>
            <Text style={styles.itemPrice}>Rs. {(item.subtotal)?.toFixed(2)}</Text>
          </View>
        ))}
      </View>

      {/* Pricing Breakdown */}
      <View style={styles.pricingSection}>
        <Text style={styles.sectionTitle}>Price Breakdown</Text>
        <View style={styles.pricingRow}>
          <Text style={styles.pricingLabel}>Subtotal</Text>
          <Text style={styles.pricingValue}>Rs. {order.subtotal?.toFixed(2)}</Text>
        </View>
        <View style={styles.pricingRow}>
          <Text style={styles.pricingLabel}>Tax</Text>
          <Text style={styles.pricingValue}>Rs. {order.tax?.toFixed(2)}</Text>
        </View>
        <View style={styles.pricingRow}>
          <Text style={styles.pricingLabel}>Shipping</Text>
          <Text style={styles.pricingValue}>Rs. {order.shipping?.toFixed(2)}</Text>
        </View>
        <View style={[styles.pricingRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>Rs. {order.total?.toFixed(2)}</Text>
        </View>
      </View>

      {/* Shipping Address */}
      {order.customer && (
        <View style={styles.addressSection}>
          <Text style={styles.sectionTitle}>Shipping Address</Text>
          <View style={styles.addressCard}>
            <Text style={styles.addressName}>{order.customer.name}</Text>
            <Text style={styles.addressText}>{order.customer.address}</Text>
            <Text style={styles.addressText}>
              {order.customer.city}, {order.customer.state} {order.customer.zipCode}
            </Text>
            <Text style={styles.addressText}>{order.customer.country}</Text>
            <Text style={styles.addressText}>Phone: {order.customer.phone}</Text>
          </View>
        </View>
      )}

      {/* Tracking Information */}
      {order.trackingNumber && (
        <View style={styles.trackingSection}>
          <Text style={styles.sectionTitle}>Tracking Information</Text>
          <View style={styles.trackingCard}>
            <Text style={styles.trackingLabel}>Tracking Number</Text>
            <Text style={styles.trackingNumber}>{order.trackingNumber}</Text>
          </View>
        </View>
      )}

      {/* Payment Status */}
      <View style={styles.paymentSection}>
        <Text style={styles.sectionTitle}>Payment Status</Text>
        <View style={styles.paymentCard}>
          <Text style={styles.paymentLabel}>Payment Method</Text>
          <Text style={styles.paymentValue}>{order.paymentMethod?.toUpperCase()}</Text>
          <Text style={[styles.paymentStatus, { color: order.paymentStatus === 'completed' ? COLORS.success : COLORS.warning }]}>
            {order.paymentStatus?.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      {order.status !== 'delivered' && order.status !== 'cancelled' && (
        <View style={styles.actionButtons}>
          <Button
            label="Cancel Order"
            variant="outline"
            onPress={() => {/* Handle cancel */}}
            style={styles.cancelButton}
          />
        </View>
      )}

      {order.status === 'delivered' && (
        <View style={styles.actionButtons}>
          <Button
            label="Leave a Review"
            onPress={() => navigation.navigate('ReviewOrder', { orderId })}
          />
        </View>
      )}

      <View style={{ height: SPACING.xl }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.light,
  },
  backButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.md,
  },
  orderNumber: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  orderDate: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    marginTop: SPACING.xs,
  },
  statusSection: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: SIZES.lg,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: SPACING.md,
  },
  statusTimeline: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timelineItem: {
    alignItems: 'center',
    flex: 1,
  },
  timelineCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginBottom: SPACING.sm,
  },
  statusLabel: {
    fontSize: SIZES.xs,
    color: COLORS.gray,
    textAlign: 'center',
  },
  itemsSection: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
  },
  itemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  itemName: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: SPACING.xs,
    flex: 1,
  },
  itemQuantity: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
  },
  itemPrice: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginLeft: SPACING.md,
  },
  pricingSection: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
  },
  pricingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  pricingLabel: {
    fontSize: SIZES.md,
    color: COLORS.gray,
  },
  pricingValue: {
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
  addressSection: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
  },
  addressCard: {
    backgroundColor: COLORS.lightGray,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  addressName: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: SPACING.sm,
  },
  addressText: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    marginBottom: SPACING.xs,
  },
  trackingSection: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
  },
  trackingCard: {
    backgroundColor: COLORS.lightGray,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  trackingLabel: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    marginBottom: SPACING.sm,
  },
  trackingNumber: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  paymentSection: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
  },
  paymentCard: {
    backgroundColor: COLORS.lightGray,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  paymentLabel: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    marginBottom: SPACING.sm,
  },
  paymentValue: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: SPACING.sm,
  },
  paymentStatus: {
    fontSize: SIZES.sm,
    fontWeight: 'bold',
  },
  actionButtons: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.lg,
  },
  cancelButton: {
    marginBottom: SPACING.md,
  },
});

