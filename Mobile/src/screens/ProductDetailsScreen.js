import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Text, Image, TouchableOpacity, TextInput, Platform } from 'react-native';
import { Star, ShoppingCart } from 'lucide-react-native';
import { sparePartAPI } from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Button, LoadingSpinner, EmptyState, Badge } from '../components/CommonComponents';
import { COLORS, SPACING, SIZES, BORDER_RADIUS, SHADOWS } from '../styles/theme';

export const ProductDetailsScreen = ({ navigation, route }) => {
  const { productId } = route.params;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { user } = useAuth();

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Supplier edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});

  const isSupplier = user?.role === 'supplier';
  const isCustomer = user?.role === 'customer';
  const isOwner = isSupplier && product?.supplier?._id === user?.id;

  useEffect(() => {
    fetchProductDetails();
  }, []);

  const fetchProductDetails = async () => {
    try {
      const response = await sparePartAPI.getById(productId);
      setProduct(response.data);
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
    if (Platform.OS === 'web') window.alert(`${product.name} added to cart!`);
  };

  // === SUPPLIER: Edit Part ===
  const startEditingPart = () => {
    setEditData({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      brand: product.brand || '',
      condition: product.condition || 'new',
      stock: String(product.stock || 0),
    });
    setIsEditing(true);
  };

  const savePartEdits = async () => {
    try {
      await sparePartAPI.update(product._id, {
        name: editData.name,
        description: editData.description,
        price: Number(editData.price),
        brand: editData.brand,
        condition: editData.condition,
        stock: Number(editData.stock),
      });
      setIsEditing(false);
      fetchProductDetails(); // Refresh
      if (Platform.OS === 'web') window.alert('Part updated successfully!');
    } catch (err) {
      if (Platform.OS === 'web') window.alert('Error: ' + err.message);
    }
  };

  // === SUPPLIER: Delete Part ===
  const handleDeletePart = async () => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`Do you want to delete "${product.name}"?\n\nThis cannot be undone.`);
      if (!confirmed) return;
    }
    try {
      await sparePartAPI.delete(product._id);
      if (Platform.OS === 'web') window.alert('Part deleted successfully!');
      navigation.goBack();
    } catch (err) {
      if (Platform.OS === 'web') window.alert('Error: ' + err.message);
    }
  };

  // === CUSTOMER: Add Review ===
  const handleSubmitReview = async () => {
    if (!reviewComment.trim()) {
      if (Platform.OS === 'web') window.alert('Please write a review comment');
      return;
    }
    setSubmitting(true);
    try {
      if (editingReviewId) {
        // Edit existing review
        await sparePartAPI.editReview(product._id, editingReviewId, {
          userId: user.id,
          rating: reviewRating,
          comment: reviewComment,
        });
        if (Platform.OS === 'web') window.alert('Review updated!');
      } else {
        // Add new review
        await sparePartAPI.addReview(product._id, {
          userId: user.id,
          user: user.name || user.email,
          rating: reviewRating,
          comment: reviewComment,
        });
        if (Platform.OS === 'web') window.alert('Review added!');
      }
      setReviewComment('');
      setReviewRating(5);
      setEditingReviewId(null);
      fetchProductDetails(); // Refresh
    } catch (err) {
      const msg = err.response?.data?.error || err.message;
      if (Platform.OS === 'web') window.alert('Error: ' + msg);
    } finally {
      setSubmitting(false);
    }
  };

  // === CUSTOMER: Start editing own review ===
  const startEditingReview = (review) => {
    setEditingReviewId(review._id);
    setReviewRating(review.rating);
    setReviewComment(review.comment);
  };

  const cancelEditingReview = () => {
    setEditingReviewId(null);
    setReviewRating(5);
    setReviewComment('');
  };

  // === Star Rating Component ===
  const StarRating = ({ rating, onRate, size = 24 }) => (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity key={star} onPress={() => onRate && onRate(star)}>
          <Star
            size={size}
            color={COLORS.warning}
            fill={star <= rating ? COLORS.warning : 'transparent'}
            style={{ marginRight: 2 }}
          />
        </TouchableOpacity>
      ))}
    </View>
  );

  if (loading) return <LoadingSpinner />;
  if (!product) return <EmptyState title="Product Not Found" message="This product is no longer available" />;

  const mainImage = product.images?.[0] || 'https://via.placeholder.com/300';
  const myReview = product.reviews?.find(r => r.userId === user?.id);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Back Button */}
      <View style={styles.backButton}>
        <Button label="← Back" variant="outline" onPress={() => navigation.goBack()} />
      </View>

      {/* Product Image */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: mainImage }} style={styles.image} />
        <Badge label={product.condition?.toUpperCase()} variant="primary" style={styles.conditionBadge} />
      </View>

      {/* === SUPPLIER EDIT MODE === */}
      {isOwner && isEditing ? (
        <View style={styles.editSection}>
          <Text style={styles.sectionTitle}>✏️ Edit Part</Text>
          <Text style={styles.editLabel}>Name</Text>
          <TextInput style={styles.editInput} value={editData.name} onChangeText={(t) => setEditData({...editData, name: t})} />
          <Text style={styles.editLabel}>Price (Rs.)</Text>
          <TextInput style={styles.editInput} value={editData.price} onChangeText={(t) => setEditData({...editData, price: t})} keyboardType="numeric" />
          <Text style={styles.editLabel}>Brand</Text>
          <TextInput style={styles.editInput} value={editData.brand} onChangeText={(t) => setEditData({...editData, brand: t})} />
          <Text style={styles.editLabel}>Stock Quantity</Text>
          <TextInput style={styles.editInput} value={editData.stock} onChangeText={(t) => setEditData({...editData, stock: t})} keyboardType="numeric" />
          <Text style={styles.editLabel}>Description</Text>
          <TextInput style={[styles.editInput, { height: 80 }]} value={editData.description} onChangeText={(t) => setEditData({...editData, description: t})} multiline />
          <View style={{ flexDirection: 'row', marginTop: SPACING.md }}>
            <TouchableOpacity style={[styles.editBtn, { backgroundColor: '#4CAF50', flex: 1, marginRight: 6 }]} onPress={savePartEdits}>
              <Text style={styles.editBtnText}>✅ Save</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.editBtn, { backgroundColor: COLORS.gray, flex: 1, marginLeft: 6 }]} onPress={() => setIsEditing(false)}>
              <Text style={styles.editBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <>
          {/* Product Info */}
          <View style={styles.infoSection}>
            <Text style={styles.productName}>{product.name}</Text>
            <View style={styles.ratingContainer}>
              <StarRating rating={Math.round(product.rating || 0)} size={20} />
              <Text style={styles.rating}>{product.rating?.toFixed(1) || 'N/A'}</Text>
              <Text style={styles.reviews}>({product.reviews?.length || 0} reviews)</Text>
            </View>
            {product.brand && <Text style={styles.brand}>Brand: {product.brand}</Text>}
            {product.warranty && <Text style={styles.warranty}>Warranty: {product.warranty}</Text>}
          </View>

          {/* Pricing */}
          {/* Pricing + Stock */}
          <View style={styles.pricingSection}>
            <View>
              <Text style={styles.price}>Rs. {product.price?.toFixed(2)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Badge label={product.stock > 0 ? 'In Stock' : 'Out of Stock'} variant={product.stock > 0 ? 'success' : 'danger'} />
              <Text style={{ fontSize: 13, fontWeight: 'bold', marginTop: 4, color: product.stock > 0 ? '#4CAF50' : '#F44336' }}>
                📦 {product.stock || 0} units available
              </Text>
            </View>
          </View>

          {/* Description */}
          {product.description && (
            <View style={styles.descriptionSection}>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>{product.description}</Text>
            </View>
          )}

          {/* Fitments */}
          {product.fitments?.length > 0 && (
            <View style={styles.fitmentsSection}>
              <Text style={styles.sectionTitle}>🚗 Compatible Vehicles</Text>
              {product.fitments.map((f, i) => (
                <View key={i} style={styles.fitmentItem}>
                  <Text style={styles.fitmentText}>{f.make} {f.model} {f.year || ''}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Supplier Actions: Edit / Delete */}
          {isOwner && (
            <View style={styles.supplierActions}>
              <TouchableOpacity style={[styles.editBtn, { backgroundColor: '#FF9800', flex: 1, marginRight: 6 }]} onPress={startEditingPart}>
                <Text style={styles.editBtnText}>✏️ Edit Part</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.editBtn, { backgroundColor: '#F44336', flex: 1, marginLeft: 6 }]} onPress={handleDeletePart}>
                <Text style={styles.editBtnText}>🗑️ Delete Part</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Customer: Add to Cart */}
          {isCustomer && (
            <View style={styles.actionSection}>
              <View style={styles.quantityContainer}>
                <Button label="-" onPress={() => setQuantity(Math.max(1, quantity - 1))} style={styles.quantityButton} />
                <Text style={styles.quantityText}>{quantity}</Text>
                <Button label="+" onPress={() => setQuantity(quantity + 1)} style={styles.quantityButton} />
              </View>
              <Button label="🛒 Add to Cart" onPress={handleAddToCart} disabled={!product.inStock} style={styles.addToCartButton} />
            </View>
          )}
        </>
      )}

      {/* ========== REVIEWS SECTION ========== */}
      <View style={styles.reviewsSection}>
        <Text style={styles.sectionTitle}>⭐ Reviews ({product.reviews?.length || 0})</Text>

        {/* Customer: Write / Edit Review Form */}
        {isCustomer && (
          <View style={styles.reviewForm}>
            <Text style={styles.reviewFormTitle}>
              {editingReviewId ? '✏️ Edit Your Review' : myReview ? 'You already reviewed this part' : '📝 Write a Review'}
            </Text>
            
            {(!myReview || editingReviewId) && (
              <>
                <Text style={styles.editLabel}>Your Rating</Text>
                <StarRating rating={reviewRating} onRate={setReviewRating} size={32} />
                
                <Text style={[styles.editLabel, { marginTop: SPACING.sm }]}>Your Review</Text>
                <TextInput
                  style={[styles.editInput, { height: 80 }]}
                  placeholder="Share your experience with this part..."
                  value={reviewComment}
                  onChangeText={setReviewComment}
                  multiline
                  placeholderTextColor={COLORS.gray}
                />
                
                <View style={{ flexDirection: 'row', marginTop: SPACING.sm }}>
                  <TouchableOpacity
                    style={[styles.editBtn, { backgroundColor: COLORS.primary, flex: 1 }]}
                    onPress={handleSubmitReview}
                    disabled={submitting}
                  >
                    <Text style={styles.editBtnText}>
                      {submitting ? '⏳...' : editingReviewId ? '✅ Update Review' : '📨 Submit Review'}
                    </Text>
                  </TouchableOpacity>
                  {editingReviewId && (
                    <TouchableOpacity
                      style={[styles.editBtn, { backgroundColor: COLORS.gray, flex: 1, marginLeft: 6 }]}
                      onPress={cancelEditingReview}
                    >
                      <Text style={styles.editBtnText}>Cancel</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </>
            )}
          </View>
        )}

        {/* All Reviews */}
        {product.reviews?.length > 0 ? (
          product.reviews.map((review, index) => {
            const isMyReview = review.userId === user?.id;
            return (
              <View key={review._id || index} style={styles.reviewItem}>
                <View style={styles.reviewHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reviewUser}>
                      {review.user} {isMyReview ? '(You)' : ''}
                    </Text>
                    <Text style={styles.reviewDate}>
                      {new Date(review.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                  <StarRating rating={review.rating} size={14} />
                </View>
                <Text style={styles.reviewComment}>{review.comment}</Text>
                
                {/* Only the author sees the Edit button */}
                {isMyReview && !editingReviewId && (
                  <TouchableOpacity
                    style={styles.editReviewBtn}
                    onPress={() => startEditingReview(review)}
                  >
                    <Text style={styles.editReviewBtnText}>✏️ Edit My Review</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })
        ) : (
          <Text style={styles.noReviews}>No reviews yet. Be the first to review!</Text>
        )}
      </View>

      <View style={{ height: SPACING.xl }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light },
  backButton: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.md },
  imageContainer: {
    width: '100%', height: 300, backgroundColor: COLORS.white,
    justifyContent: 'center', alignItems: 'center', position: 'relative',
  },
  image: { width: '100%', height: '100%', resizeMode: 'contain' },
  conditionBadge: { position: 'absolute', bottom: SPACING.md, left: SPACING.md },
  infoSection: { padding: SPACING.lg, backgroundColor: COLORS.white, marginTop: SPACING.sm },
  productName: { fontSize: SIZES.xl, fontWeight: 'bold', color: COLORS.dark, marginBottom: SPACING.md },
  ratingContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  rating: { marginLeft: SPACING.sm, fontWeight: '600', fontSize: SIZES.md, color: COLORS.dark },
  reviews: { marginLeft: SPACING.sm, fontSize: SIZES.sm, color: COLORS.gray },
  brand: { fontSize: SIZES.md, color: COLORS.gray, marginBottom: SPACING.sm },
  warranty: { fontSize: SIZES.md, color: COLORS.success, fontWeight: '600' },
  pricingSection: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white, marginTop: SPACING.sm,
  },
  price: { fontSize: SIZES.xxl, fontWeight: 'bold', color: COLORS.primary },
  descriptionSection: { padding: SPACING.lg, backgroundColor: COLORS.white, marginTop: SPACING.sm },
  sectionTitle: { fontSize: SIZES.lg, fontWeight: '600', color: COLORS.dark, marginBottom: SPACING.md },
  description: { fontSize: SIZES.md, color: COLORS.gray, lineHeight: 22 },
  fitmentsSection: { padding: SPACING.lg, backgroundColor: COLORS.white, marginTop: SPACING.sm },
  fitmentItem: { paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  fitmentText: { fontSize: SIZES.md, color: COLORS.dark },
  // Supplier Actions
  supplierActions: { flexDirection: 'row', padding: SPACING.lg, backgroundColor: COLORS.white, marginTop: SPACING.sm },
  // Cart
  actionSection: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg, backgroundColor: COLORS.white, marginTop: SPACING.sm },
  quantityContainer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.md, backgroundColor: '#f5f5f5', borderRadius: BORDER_RADIUS.md, paddingVertical: SPACING.md,
  },
  quantityButton: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, minWidth: 50 },
  quantityText: { fontSize: SIZES.lg, fontWeight: 'bold', marginHorizontal: SPACING.lg, color: COLORS.dark },
  addToCartButton: { width: '100%' },
  // Edit Section
  editSection: { padding: SPACING.lg, backgroundColor: COLORS.white, marginTop: SPACING.sm },
  editLabel: { fontSize: SIZES.sm, fontWeight: '600', color: COLORS.dark, marginBottom: 4, marginTop: SPACING.sm },
  editInput: {
    borderWidth: 1, borderColor: COLORS.gray, borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, fontSize: SIZES.sm, color: COLORS.dark,
  },
  editBtn: { paddingVertical: SPACING.sm, borderRadius: BORDER_RADIUS.md, alignItems: 'center' },
  editBtnText: { color: COLORS.white, fontWeight: 'bold', fontSize: SIZES.sm },
  // Reviews
  reviewsSection: { padding: SPACING.lg, backgroundColor: COLORS.white, marginTop: SPACING.sm },
  reviewForm: {
    backgroundColor: '#f8f9fa', padding: SPACING.md, borderRadius: BORDER_RADIUS.md, marginBottom: SPACING.lg,
    borderWidth: 1, borderColor: '#e0e0e0',
  },
  reviewFormTitle: { fontSize: SIZES.md, fontWeight: '600', color: COLORS.dark, marginBottom: SPACING.sm },
  reviewItem: {
    marginBottom: SPACING.md, paddingBottom: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.sm },
  reviewUser: { fontWeight: '600', color: COLORS.dark, fontSize: SIZES.md },
  reviewDate: { fontSize: SIZES.xs, color: COLORS.gray, marginTop: 2 },
  reviewComment: { color: COLORS.gray, fontSize: SIZES.sm, lineHeight: 18 },
  editReviewBtn: {
    marginTop: SPACING.xs, alignSelf: 'flex-start',
    paddingVertical: 4, paddingHorizontal: 10, backgroundColor: '#E3F2FD', borderRadius: 6,
  },
  editReviewBtnText: { fontSize: SIZES.xs, color: '#1565C0', fontWeight: '600' },
  noReviews: { fontSize: SIZES.sm, color: COLORS.gray, fontStyle: 'italic', textAlign: 'center', paddingVertical: SPACING.lg },
});

