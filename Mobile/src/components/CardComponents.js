import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Image, Platform } from 'react-native';
import { Star, ShoppingCart, Settings, Store } from 'lucide-react-native';
import { COLORS, SPACING, SIZES, BORDER_RADIUS, SHADOWS } from '../styles/theme';
import { useAuth } from '../context/AuthContext';

const SERVER_URL = Platform.OS === 'web'
  ? 'http://localhost:5000'
  : 'http://172.20.10.4:5000';

const getImageUrl = (imagePath) => {
  if (!imagePath) return 'https://via.placeholder.com/300';
  if (imagePath.startsWith('http')) return imagePath;
  return `${SERVER_URL}/uploads/${imagePath}`;
};

export const ProductCard = ({ product, onPress, onAddToCart }) => {
  const { user } = useAuth();
  const imageUrl = getImageUrl(product.images?.[0]);
  const showAddToCart = user?.role === 'customer';

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <Image
        source={{ uri: imageUrl }}
        style={styles.image}
      />

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>

        <Text style={styles.brand} numberOfLines={1}>
          {product.brand}
        </Text>

        <View style={styles.ratingContainer}>
          <Star size={16} color={COLORS.warning} fill={COLORS.warning} />
          <Text style={styles.rating}>{product.rating?.toFixed(1) || 'N/A'}</Text>
          <Text style={styles.reviewCount}>({product.reviews?.length || 0})</Text>
        </View>

        <View style={styles.priceContainer}>
          <Text style={styles.price}>Rs. {product.price?.toFixed(2)}</Text>
          {product.originalPrice && (
            <Text style={styles.originalPrice}>Rs. {product.originalPrice?.toFixed(2)}</Text>
          )}
        </View>

        <View style={styles.conditionContainer}>
          <Text style={[styles.condition, { color: getConditionColor(product.condition) }]}>
            {product.condition?.toUpperCase()}
          </Text>
          <Text style={[styles.stockText, { color: (product.stock > 0) ? '#4CAF50' : '#F44336' }]}>
            {product.stock > 0 ? `📦 ${product.stock} in stock` : '❌ Out of Stock'}
          </Text>
        </View>

        {showAddToCart && (
          <TouchableOpacity
            style={[styles.addButton, !product.inStock && styles.disabledButton]}
            onPress={() => onAddToCart?.(product)}
            disabled={!product.inStock}
          >
            <ShoppingCart size={18} color={COLORS.white} />
            <Text style={styles.addButtonText}>Add to Cart</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

export const CategoryCard = ({ category, onPress }) => {
  return (
    <TouchableOpacity style={styles.categoryContainer} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.categoryIconWrapper}>
        {category.image ? (
          <Image source={{ uri: getImageUrl(category.image) }} style={styles.categoryImage} />
        ) : (
          <Settings size={28} color={COLORS.primary} />
        )}
      </View>
      <Text style={styles.categoryName} numberOfLines={2}>
        {category.name}
      </Text>
    </TouchableOpacity>
  );
};

export const OrderCard = ({ order, onPress }) => {
  const statusColors = {
    pending: COLORS.warning,
    confirmed: COLORS.accent,
    processing: COLORS.accent,
    dispatched: COLORS.success,
    delivered: COLORS.success,
    cancelled: COLORS.danger,
  };

  return (
    <TouchableOpacity style={styles.orderContainer} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderNumber}>{order.orderNumber}</Text>
        <Text style={[styles.orderStatus, { color: statusColors[order.status] }]}>
          {order.status?.toUpperCase()}
        </Text>
      </View>

      <View style={styles.orderDetails}>
        <Text style={styles.orderLabel}>Items: {order.items?.length}</Text>
        <Text style={styles.orderLabel}>Total: Rs. {order.total?.toFixed(2)}</Text>
      </View>

      <View style={styles.orderFooter}>
        <Text style={styles.orderDate}>
          {new Date(order.createdAt).toLocaleDateString()}
        </Text>
        {order.trackingNumber && (
          <Text style={styles.trackingNumber}>Track: {order.trackingNumber}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

export const SupplierCard = ({ supplier, onPress }) => {
  return (
    <TouchableOpacity style={styles.supplierContainer} onPress={onPress} activeOpacity={0.7}>
      {supplier.image ? (
        <Image
          source={{ uri: getImageUrl(supplier.image) }}
          style={styles.supplierImage}
        />
      ) : (
        <View style={[styles.supplierImage, styles.supplierIconFallback]}>
          <Store size={40} color={COLORS.primary} />
        </View>
      )}

      <View style={styles.supplierContent}>
        <Text style={styles.supplierName}>{supplier.businessName}</Text>

        <View style={styles.ratingContainer}>
          <Star size={14} color={COLORS.warning} fill={COLORS.warning} />
          <Text style={styles.rating}>{supplier.rating?.toFixed(1) || 'N/A'}</Text>
          <Text style={styles.reviewCount}>({supplier.totalReviews || 0} reviews)</Text>
        </View>

        <Text style={styles.supplierLocation}>
          {supplier.city && supplier.state ? `${supplier.city}, ${supplier.state}` : 'Location N/A'}
        </Text>

        {supplier.verificationStatus === 'verified' && (
          <View style={styles.verifiedBadge}>
            <Text style={styles.verifiedText}>✓ Verified</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const getConditionColor = (condition) => {
  switch (condition) {
    case 'new':
      return COLORS.success;
    case 'refurbished':
      return COLORS.warning;
    case 'used':
      return COLORS.danger;
    default:
      return COLORS.gray;
  }
};

const styles = StyleSheet.create({
  // Product Card
  container: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    marginVertical: SPACING.sm,
    marginHorizontal: SPACING.xs,
    ...SHADOWS.md,
  },
  image: {
    width: '100%',
    height: 200,
    backgroundColor: COLORS.lightGray,
  },
  content: {
    padding: SPACING.md,
  },
  name: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: SPACING.xs,
  },
  brand: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    marginBottom: SPACING.xs,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  rating: {
    fontSize: SIZES.sm,
    fontWeight: '600',
    marginLeft: SPACING.xs,
    color: COLORS.dark,
  },
  reviewCount: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    marginLeft: SPACING.xs,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  price: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  originalPrice: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    textDecorationLine: 'line-through',
    marginLeft: SPACING.sm,
  },
  conditionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    justifyContent: 'space-between',
  },
  condition: {
    fontSize: SIZES.sm,
    fontWeight: '600',
  },
  stockText: {
    fontSize: SIZES.xs,
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  disabledButton: {
    backgroundColor: COLORS.gray,
    opacity: 0.5,
  },
  addButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    marginLeft: SPACING.sm,
  },

  // Category Card
  categoryContainer: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginVertical: SPACING.xs,
    marginHorizontal: SPACING.xs,
    alignItems: 'center',
    justifyContent: 'center',
    width: '95%',
    minHeight: 110,
    ...SHADOWS.sm,
  },
  categoryIconWrapper: {
    width: 50,
    height: 50,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.light,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  categoryImage: {
    width: 50,
    height: 50,
    borderRadius: BORDER_RADIUS.round,
  },
  categoryName: {
    fontSize: SIZES.sm,
    fontWeight: '600',
    color: COLORS.dark,
    textAlign: 'center',
  },

  // Order Card
  orderContainer: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
    ...SHADOWS.md,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  orderNumber: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.dark,
  },
  orderStatus: {
    fontSize: SIZES.sm,
    fontWeight: '600',
  },
  orderDetails: {
    marginBottom: SPACING.sm,
  },
  orderLabel: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    marginVertical: SPACING.xs,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  orderDate: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
  },
  trackingNumber: {
    fontSize: SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },

  // Supplier Card
  supplierContainer: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    marginVertical: SPACING.sm,
    ...SHADOWS.md,
    flexDirection: 'row',
  },
  supplierImage: {
    width: 120,
    height: 120,
    backgroundColor: COLORS.lightGray,
  },
  supplierIconFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.light,
  },
  supplierContent: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: 'space-between',
  },
  supplierName: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: SPACING.xs,
  },
  supplierLocation: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    marginTop: SPACING.sm,
  },
  verifiedBadge: {
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    alignSelf: 'flex-start',
    marginTop: SPACING.sm,
  },
  verifiedText: {
    color: COLORS.white,
    fontSize: SIZES.sm,
    fontWeight: '600',
  },
});

