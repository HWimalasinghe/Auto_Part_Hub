import React, { useEffect } from 'react';
import { View, ScrollView, StyleSheet, Text, FlatList, TouchableOpacity, Platform } from 'react-native';
import { Search, MapPin } from 'lucide-react-native';
import { useProducts } from '../context/ProductContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ProductCard, CategoryCard } from '../components/CardComponents';
import { Button, LoadingSpinner, EmptyState } from '../components/CommonComponents';
import { COLORS, SPACING, SIZES, BORDER_RADIUS, SHADOWS } from '../styles/theme';

export const HomeScreen = ({ navigation }) => {
  const { products, categories, loading, fetchProducts, fetchCategories, toggleCategory, deleteCategory } = useProducts();
  const { user, logout } = useAuth();
  const { addToCart } = useCart();
  
  useEffect(() => {
    fetchCategories(user?.role);
    fetchProducts();
  }, []);

  const handleLogout = async () => {
    await logout();
  };

  const handleProductPress = (product) => {
    navigation.navigate('ProductDetails', { productId: product._id });
  };

  const handleCategoryPress = (category) => {
    navigation.navigate('Products', { categoryId: category._id });
  };

  const handleSearch = () => {
    navigation.navigate('Search');
  };

  const handleAddToCart = (product) => {
    addToCart(product);
    if (Platform.OS === 'web') {
      window.alert(`${product.name} added to cart!`);
    }
  };

  // --- Supplier: Toggle category ---
  const handleToggleCategory = async (category) => {
    const result = await toggleCategory(category._id);
    if (result.success) {
      const status = result.category.isActive ? 'enabled' : 'disabled';
      if (Platform.OS === 'web') {
        window.alert(`Category "${category.name}" has been ${status}`);
      }
    }
  };

  // --- Supplier: Delete category ---
  const handleDeleteCategory = async (category) => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`Do you want to delete "${category.name}" category?\n\nThis will permanently remove the category and all parts inside it.`);
      if (!confirmed) return;
    }
    const result = await deleteCategory(category._id);
    if (result.success) {
      if (Platform.OS === 'web') {
        window.alert(`Category "${category.name}" has been permanently deleted`);
      }
    } else {
      if (Platform.OS === 'web') {
        window.alert('Error: ' + result.error);
      }
    }
  };

  if (loading && products.length === 0) {
    return <LoadingSpinner />;
  }

  const isSupplier = user?.role === 'supplier';
  const isCustomer = user?.role === 'customer';

  // --- Render category card with supplier actions ---
  const renderCategoryItem = ({ item }) => {
    const isDisabled = item.isActive === false;

    return (
      <View style={[styles.categoryWrapper, isDisabled && styles.categoryDisabled]}>
        <CategoryCard category={item} onPress={() => handleCategoryPress(item)} />
        
        {isSupplier && (
          <View style={styles.categoryActions}>
            <TouchableOpacity
              style={[styles.catActionBtn, { backgroundColor: isDisabled ? '#4CAF50' : '#FF9800' }]}
              onPress={() => handleToggleCategory(item)}
            >
              <Text style={styles.catActionText}>
                {isDisabled ? '✅ Enable' : '🚫 Disable'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.catActionBtn, { backgroundColor: '#F44336' }]}
              onPress={() => handleDeleteCategory(item)}
            >
              <Text style={styles.catActionText}>🗑️ Delete</Text>
            </TouchableOpacity>
          </View>
        )}

        {isSupplier && isDisabled && (
          <View style={styles.disabledBadge}>
            <Text style={styles.disabledBadgeText}>DISABLED</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting} numberOfLines={1}>
          Welcome, {user?.name || user?.businessName || 'Guest'}
        </Text>
        <Button
          label="Logout"
          variant="outline"
          onPress={handleLogout}
          style={styles.logoutBtn}
        />
      </View>

      {/* Location */}
      <View style={styles.locationContainer}>
        <MapPin size={20} color={COLORS.primary} />
        <Text style={styles.locationText}>Delivering to your location</Text>
      </View>

      {/* Search Bar */}
      <Button
        label="Search spare parts..."
        onPress={handleSearch}
        variant="outline"
        style={styles.searchBar}
      />

      {/* Categories Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <Button label="View All" variant="outline" onPress={() => navigation.navigate('Products')} />
        </View>
        {categories.length > 0 ? (
          <FlatList
            data={categories.slice(0, 6)}
            renderItem={renderCategoryItem}
            keyExtractor={(item) => item._id}
            numColumns={2}
            scrollEnabled={false}
            columnWrapperStyle={{ justifyContent: 'space-between' }}
          />
        ) : (
          <EmptyState title="No Categories" message="No categories available" />
        )}
      </View>

      {/* Featured Products Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured Parts</Text>
          <Button label="View All" variant="outline" onPress={() => navigation.navigate('Products')} />
        </View>
        {products.length > 0 ? (
          <FlatList
            data={products.slice(0, 6)}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={() => handleProductPress(item)}
                onAddToCart={handleAddToCart}
              />
            )}
            keyExtractor={(item) => item._id}
            scrollEnabled={false}
          />
        ) : (
          <EmptyState title="No Products" message="No spare parts available at the moment" />
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        {isSupplier && (
          <Button 
            label="+ Add New Part" 
            onPress={() => navigation.navigate('AddPart')} 
            style={{ marginBottom: SPACING.md, backgroundColor: COLORS.success }}
          />
        )}
        
        {isCustomer && (
          <Button 
            label="🛒 My Shopping Cart" 
            onPress={() => navigation.navigate('Cart')} 
            style={{ marginBottom: SPACING.md, backgroundColor: COLORS.primary }}
          />
        )}

        <Button label="Browse All Parts" onPress={() => navigation.navigate('Products')} />
        <Button label="View My Orders" onPress={() => navigation.navigate('Orders')} variant="secondary" />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.light,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  greeting: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.dark,
    flex: 1,
  },
  logoutBtn: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  locationText: {
    marginLeft: SPACING.sm,
    color: COLORS.gray,
    fontSize: SIZES.sm,
  },
  searchBar: {
    marginBottom: SPACING.lg,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: SIZES.lg,
    fontWeight: '600',
    color: COLORS.dark,
  },
  quickActions: {
    marginBottom: SPACING.xl,
  },
  // Category Management
  categoryWrapper: {
    flex: 1,
    margin: 2,
    position: 'relative',
  },
  categoryDisabled: {
    opacity: 0.5,
  },
  categoryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingTop: 4,
    gap: 4,
  },
  catActionBtn: {
    flex: 1,
    paddingVertical: 5,
    borderRadius: 6,
    alignItems: 'center',
  },
  catActionText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  disabledBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(244,67,54,0.9)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  disabledBadgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: 'bold',
  },
});
