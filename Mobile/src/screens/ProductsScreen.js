import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Text, FlatList, TextInput, TouchableOpacity, Platform } from 'react-native';
import { Filter, Search as SearchIcon, ChevronDown } from 'lucide-react-native';
import { useProducts } from '../context/ProductContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/CardComponents';
import { Button, LoadingSpinner, EmptyState } from '../components/CommonComponents';
import { sparePartAPI } from '../utils/api';
import { COLORS, SPACING, SIZES, BORDER_RADIUS, SHADOWS } from '../styles/theme';

const CONDITIONS = ['new', 'used', 'refurbished'];
const PRICE_RANGES = [
  { label: 'All Prices', min: null, max: null },
  { label: 'Rs. 0 - Rs. 500', min: 0, max: 500 },
  { label: 'Rs. 500 - Rs. 2000', min: 500, max: 2000 },
  { label: 'Rs. 2000 - Rs. 5000', min: 2000, max: 5000 },
  { label: 'Rs. 5000+', min: 5000, max: null },
];

export const ProductsScreen = ({ navigation, route }) => {
  const { products, loading, fetchProducts, searchProducts } = useProducts();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCondition, setSelectedCondition] = useState(null);
  const [selectedPriceRange, setSelectedPriceRange] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  // Vehicle dropdown state
  const [vehicleBrands, setVehicleBrands] = useState([]);
  const [vehicleModels, setVehicleModels] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [selectedModel, setSelectedModel] = useState(null);
  const [showBrandDropdown, setShowBrandDropdown] = useState(false);
  const [showModelDropdown, setShowModelDropdown] = useState(false);

  const categoryId = route?.params?.categoryId || null;

  // Fetch vehicle brands on mount
  useEffect(() => {
    loadVehicleBrands();
  }, []);

  // Fetch models when brand changes
  useEffect(() => {
    if (selectedBrand) {
      loadVehicleModels(selectedBrand);
    } else {
      setVehicleModels([]);
      setSelectedModel(null);
    }
  }, [selectedBrand]);

  // Reload products when filters change
  useEffect(() => {
    loadProducts();
  }, [selectedCondition, selectedPriceRange, selectedBrand, selectedModel]);

  const loadVehicleBrands = async () => {
    try {
      const response = await sparePartAPI.getVehicleFitments({});
      setVehicleBrands(response.data.brands || []);
    } catch (err) {
      console.log('Error loading brands:', err);
    }
  };

  const loadVehicleModels = async (brand) => {
    try {
      const response = await sparePartAPI.getVehicleFitments({ brand });
      setVehicleModels(response.data.models || []);
    } catch (err) {
      console.log('Error loading models:', err);
    }
  };

  const loadProducts = () => {
    if (searchQuery) {
      searchProducts(searchQuery);
      return;
    }
    const filters = { category: categoryId };
    if (selectedCondition) filters.condition = selectedCondition;
    if (selectedPriceRange) {
      if (selectedPriceRange.min !== null) filters.minPrice = selectedPriceRange.min;
      if (selectedPriceRange.max !== null) filters.maxPrice = selectedPriceRange.max;
    }
    if (selectedBrand) filters.vehicleBrand = selectedBrand;
    if (selectedModel) filters.vehicleModel = selectedModel;
    fetchProducts(filters);
  };

  const handleSearch = () => {
    if (searchQuery) {
      searchProducts(searchQuery);
    } else {
      loadProducts();
    }
  };

  const handleProductPress = (product) => {
    navigation.navigate('ProductDetails', { productId: product._id });
  };

  const handleAddToCart = (product) => {
    addToCart(product);
    if (Platform.OS === 'web') {
      window.alert(`${product.name} added to cart!`);
    }
  };

  const clearAllFilters = () => {
    setSelectedCondition(null);
    setSelectedPriceRange(null);
    setSelectedBrand(null);
    setSelectedModel(null);
  };

  const selectBrand = (brand) => {
    setSelectedBrand(brand);
    setSelectedModel(null); // Reset model when brand changes
    setShowBrandDropdown(false);
  };

  const selectModel = (model) => {
    setSelectedModel(model);
    setShowModelDropdown(false);
  };

  const hasActiveFilters = selectedCondition || selectedPriceRange || selectedBrand || selectedModel;

  if (loading && products.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Button label="← Back" variant="outline" onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Spare Parts</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchIcon size={20} color={COLORS.gray} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search parts..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
          placeholderTextColor={COLORS.gray}
        />
      </View>

      {/* Filter Toggle */}
      <View style={styles.filterToggleRow}>
        <TouchableOpacity
          style={[styles.filterToggle, showFilters && styles.filterToggleActive]}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Filter size={16} color={showFilters ? COLORS.white : COLORS.primary} />
          <Text style={[styles.filterToggleText, showFilters && { color: COLORS.white }]}>
            Filters {hasActiveFilters ? '●' : ''}
          </Text>
        </TouchableOpacity>
        {hasActiveFilters && (
          <TouchableOpacity style={styles.clearBtn} onPress={clearAllFilters}>
            <Text style={styles.clearBtnText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filters Panel */}
      {showFilters && (
        <View style={styles.filtersPanel}>

          {/* Condition Filter */}
          <Text style={styles.filterLabel}>Condition</Text>
          <View style={styles.filterChips}>
            {CONDITIONS.map((cond) => (
              <TouchableOpacity
                key={cond}
                style={[styles.chip, selectedCondition === cond && styles.chipActive]}
                onPress={() => setSelectedCondition(selectedCondition === cond ? null : cond)}
              >
                <Text style={[styles.chipText, selectedCondition === cond && styles.chipTextActive]}>
                  {cond.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Price Range Filter */}
          <Text style={styles.filterLabel}>Price Range</Text>
          <View style={styles.filterChips}>
            {PRICE_RANGES.map((range) => (
              <TouchableOpacity
                key={range.label}
                style={[styles.chip, selectedPriceRange?.label === range.label && styles.chipActive]}
                onPress={() => setSelectedPriceRange(
                  selectedPriceRange?.label === range.label ? null : range
                )}
              >
                <Text style={[styles.chipText, selectedPriceRange?.label === range.label && styles.chipTextActive]}>
                  {range.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Vehicle Brand Dropdown */}
          <Text style={styles.filterLabel}>🚗 Vehicle Brand</Text>
          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => { setShowBrandDropdown(!showBrandDropdown); setShowModelDropdown(false); }}
          >
            <Text style={[styles.dropdownText, !selectedBrand && { color: COLORS.gray }]}>
              {selectedBrand || 'Select Vehicle Brand'}
            </Text>
            <ChevronDown size={18} color={COLORS.gray} />
          </TouchableOpacity>

          {showBrandDropdown && (
            <View style={styles.dropdownList}>
              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => { setSelectedBrand(null); setShowBrandDropdown(false); }}
              >
                <Text style={[styles.dropdownItemText, { color: COLORS.danger }]}>✕ Clear Brand</Text>
              </TouchableOpacity>
              {vehicleBrands.length > 0 ? (
                vehicleBrands.map((brand) => (
                  <TouchableOpacity
                    key={brand}
                    style={[styles.dropdownItem, selectedBrand === brand && styles.dropdownItemActive]}
                    onPress={() => selectBrand(brand)}
                  >
                    <Text style={[
                      styles.dropdownItemText,
                      selectedBrand === brand && styles.dropdownItemTextActive
                    ]}>{brand}</Text>
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.dropdownItem}>
                  <Text style={styles.dropdownEmptyText}>No brands available</Text>
                </View>
              )}
            </View>
          )}

          {/* Vehicle Model Dropdown */}
          <Text style={styles.filterLabel}>🚘 Vehicle Model</Text>
          <TouchableOpacity
            style={[styles.dropdown, !selectedBrand && styles.dropdownDisabled]}
            onPress={() => {
              if (selectedBrand) {
                setShowModelDropdown(!showModelDropdown);
                setShowBrandDropdown(false);
              }
            }}
            disabled={!selectedBrand}
          >
            <Text style={[styles.dropdownText, (!selectedModel || !selectedBrand) && { color: COLORS.gray }]}>
              {!selectedBrand ? 'Select a brand first' : selectedModel || 'Select Vehicle Model'}
            </Text>
            <ChevronDown size={18} color={COLORS.gray} />
          </TouchableOpacity>

          {showModelDropdown && selectedBrand && (
            <View style={styles.dropdownList}>
              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => { setSelectedModel(null); setShowModelDropdown(false); }}
              >
                <Text style={[styles.dropdownItemText, { color: COLORS.danger }]}>✕ Clear Model</Text>
              </TouchableOpacity>
              {vehicleModels.length > 0 ? (
                vehicleModels.map((model) => (
                  <TouchableOpacity
                    key={model}
                    style={[styles.dropdownItem, selectedModel === model && styles.dropdownItemActive]}
                    onPress={() => selectModel(model)}
                  >
                    <Text style={[
                      styles.dropdownItemText,
                      selectedModel === model && styles.dropdownItemTextActive
                    ]}>{model}</Text>
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.dropdownItem}>
                  <Text style={styles.dropdownEmptyText}>No models for this brand</Text>
                </View>
              )}
            </View>
          )}

          <TouchableOpacity style={styles.applyBtn} onPress={() => { loadProducts(); setShowFilters(false); }}>
            <Text style={styles.applyBtnText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Active Filter Tags */}
      {hasActiveFilters && (
        <ScrollView horizontal style={styles.activeFilters} showsHorizontalScrollIndicator={false}>
          {selectedCondition && (
            <View style={styles.activeTag}>
              <Text style={styles.activeTagText}>Condition: {selectedCondition}</Text>
            </View>
          )}
          {selectedPriceRange && (
            <View style={styles.activeTag}>
              <Text style={styles.activeTagText}>{selectedPriceRange.label}</Text>
            </View>
          )}
          {selectedBrand && (
            <View style={styles.activeTag}>
              <Text style={styles.activeTagText}>🚗 {selectedBrand}</Text>
            </View>
          )}
          {selectedModel && (
            <View style={styles.activeTag}>
              <Text style={styles.activeTagText}>🚘 {selectedModel}</Text>
            </View>
          )}
        </ScrollView>
      )}

      {/* Products List */}
      <ScrollView style={styles.productsList} showsVerticalScrollIndicator={false}>
        {products.length > 0 ? (
          <FlatList
            data={products}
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
          <EmptyState
            title="No Products Found"
            message="Try adjusting your search or filters"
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
  },
  title: {
    fontSize: SIZES.lg,
    fontWeight: '600',
    color: COLORS.dark,
    marginLeft: SPACING.md,
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray,
  },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    fontSize: SIZES.md,
    color: COLORS.dark,
  },
  // Filter Toggle
  filterToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.xs,
  },
  filterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
  },
  filterToggleActive: {
    backgroundColor: COLORS.primary,
  },
  filterToggleText: {
    fontSize: SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 6,
  },
  clearBtn: {
    marginLeft: SPACING.md,
  },
  clearBtnText: {
    fontSize: SIZES.sm,
    color: COLORS.danger,
    fontWeight: '600',
  },
  // Filters Panel
  filtersPanel: {
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    ...SHADOWS.md,
  },
  filterLabel: {
    fontSize: SIZES.sm,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginTop: SPACING.sm,
    marginBottom: 6,
  },
  filterChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.xs,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gray,
    marginRight: 6,
    marginBottom: 6,
    backgroundColor: COLORS.white,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: SIZES.xs,
    color: COLORS.gray,
    fontWeight: '600',
  },
  chipTextActive: {
    color: COLORS.white,
  },
  // Dropdown
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: 4,
    backgroundColor: COLORS.white,
  },
  dropdownDisabled: {
    backgroundColor: '#f5f5f5',
    borderColor: '#ddd',
  },
  dropdownText: {
    fontSize: SIZES.sm,
    color: COLORS.dark,
    flex: 1,
  },
  dropdownList: {
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.white,
    maxHeight: 200,
    overflow: 'scroll',
  },
  dropdownItem: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dropdownItemActive: {
    backgroundColor: '#E3F2FD',
  },
  dropdownItemText: {
    fontSize: SIZES.sm,
    color: COLORS.dark,
  },
  dropdownItemTextActive: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  dropdownEmptyText: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    fontStyle: 'italic',
  },
  // Apply Button
  applyBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  applyBtnText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: SIZES.md,
  },
  // Active Tags
  activeFilters: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  activeTag: {
    backgroundColor: '#E3F2FD',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginRight: 6,
  },
  activeTagText: {
    fontSize: SIZES.xs,
    color: '#1565C0',
    fontWeight: '600',
  },
  productsList: {
    paddingHorizontal: SPACING.md,
  },
});

