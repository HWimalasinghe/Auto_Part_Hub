import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Text, Alert, Image, Platform, TouchableOpacity } from 'react-native';
import { useProducts } from '../context/ProductContext';
import { useAuth } from '../context/AuthContext';
import { Button, Input, LoadingSpinner } from '../components/CommonComponents';
import { COLORS, SPACING, SIZES, BORDER_RADIUS } from '../styles/theme';
import * as ImagePicker from 'expo-image-picker';

const CONDITIONS = ['new', 'used', 'refurbished'];

export const AddPartScreen = ({ navigation }) => {
  const { categories, addProduct, fetchCategories, loading: productLoading } = useProducts();
  const { user } = useAuth();

  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchCategories();
    });
    return unsubscribe;
  }, [navigation, fetchCategories]);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    sku: '',
    price: '',
    category: '',
    brand: '',
    condition: 'new',
    stock: '',
    vehicleBrand: '',
    vehicleModel: '',
    imageUrl: '',
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    let newErrors = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.price) newErrors.price = 'Price is required';
    if (isNaN(formData.price)) newErrors.price = 'Price must be a number';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.brand) newErrors.brand = 'Brand is required';
    if (!formData.stock) newErrors.stock = 'Stock is required';
    if (isNaN(formData.stock)) newErrors.stock = 'Stock must be a number';
    if (!formData.vehicleBrand) newErrors.vehicleBrand = 'Vehicle brand is required';
    if (!formData.vehicleModel) newErrors.vehicleModel = 'Vehicle model is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const data = new FormData();
    data.append('name', formData.name);
    data.append('brand', formData.brand);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('stock', formData.stock);
    data.append('category', formData.category);
    data.append('supplier', user?.id);
    data.append('sku', formData.sku || `SKU-${Date.now()}`);
    data.append('condition', formData.condition);

    // Send fitments as JSON string
    const fitments = [{
      make: formData.vehicleBrand,
      model: formData.vehicleModel,
    }];
    data.append('fitments', JSON.stringify(fitments));

    if (formData.imageUrl) {
      data.append('imageUrl', formData.imageUrl);
    }

    const result = await addProduct(data);
    if (result.success) {
      if (Platform.OS === 'web') {
        window.alert('Part added successfully!');
      } else {
        Alert.alert('Success', 'Part added successfully!');
      }
      navigation.goBack();
    } else {
      if (Platform.OS === 'web') {
        window.alert('Error: ' + (result.error || 'Failed to add part'));
      } else {
        Alert.alert('Error', result.error || 'Failed to add part');
      }
    }
  };

  if (productLoading) return <LoadingSpinner />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Add New Spare Part</Text>
      
      <Input
        label="Part Name *"
        placeholder="e.g. Brake Pads"
        value={formData.name}
        onChangeText={(text) => setFormData({ ...formData, name: text })}
        error={errors.name}
      />

      <Input
        label="Part Brand *"
        placeholder="e.g. Bosch"
        value={formData.brand}
        onChangeText={(text) => setFormData({ ...formData, brand: text })}
        error={errors.brand}
      />

      <Input
        label="Description"
        placeholder="Detailed description of the part"
        value={formData.description}
        onChangeText={(text) => setFormData({ ...formData, description: text })}
        multiline
        numberOfLines={4}
      />

      <Input
        label="Price (Rs.) *"
        placeholder="0.00"
        value={formData.price}
        onChangeText={(text) => setFormData({ ...formData, price: text })}
        keyboardType="numeric"
        error={errors.price}
      />

      <Input
        label="Stock Level *"
        placeholder="e.g. 50"
        value={formData.stock}
        onChangeText={(text) => setFormData({ ...formData, stock: text })}
        keyboardType="numeric"
        error={errors.stock}
      />

      {/* Condition Selector */}
      <Text style={styles.label}>Condition *</Text>
      <View style={styles.conditionRow}>
        {CONDITIONS.map((cond) => (
          <TouchableOpacity
            key={cond}
            style={[
              styles.conditionBtn,
              formData.condition === cond && styles.conditionBtnActive,
            ]}
            onPress={() => setFormData({ ...formData, condition: cond })}
          >
            <Text style={[
              styles.conditionBtnText,
              formData.condition === cond && styles.conditionBtnTextActive,
            ]}>
              {cond.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Vehicle Info Section */}
      <View style={styles.vehicleSection}>
        <Text style={styles.sectionTitle}>🚗 Vehicle Fitment</Text>
        <Text style={styles.sectionHint}>Specify which vehicle this part fits</Text>
        
        <Input
          label="Vehicle Brand *"
          placeholder="e.g. Toyota, Honda, BMW"
          value={formData.vehicleBrand}
          onChangeText={(text) => setFormData({ ...formData, vehicleBrand: text })}
          error={errors.vehicleBrand}
        />

        <Input
          label="Vehicle Model *"
          placeholder="e.g. Corolla, Civic, X5"
          value={formData.vehicleModel}
          onChangeText={(text) => setFormData({ ...formData, vehicleModel: text })}
          error={errors.vehicleModel}
        />
      </View>

      {/* Category Selector */}
      <Text style={styles.label}>Category *</Text>
      {categories.length > 0 ? (
        <View style={styles.categoryGrid}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat._id}
              style={[
                styles.categoryOption,
                formData.category === cat._id && styles.categoryOptionActive,
              ]}
              onPress={() => setFormData({ ...formData, category: cat._id })}
            >
              <Text style={[
                styles.categoryOptionText,
                formData.category === cat._id && styles.categoryOptionTextActive,
              ]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <Text style={styles.errorText}>No categories found.</Text>
      )}
      {errors.category && <Text style={styles.errorText}>{errors.category}</Text>}

      {/* Image URL Input */}
      <View style={styles.imageSection}>
        <Input
          label="Part Image URL"
          placeholder="https://example.com/image.jpg"
          value={formData.imageUrl}
          onChangeText={(text) => setFormData({ ...formData, imageUrl: text })}
        />
        {formData.imageUrl ? (
          <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: formData.imageUrl }} style={styles.previewImage} />
            <Text style={styles.imageInfo}>Image preview</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.buttonContainer}>
        <Button label="Add Part" onPress={handleSubmit} />
        <Button 
          label="Cancel" 
          variant="outline" 
          onPress={() => navigation.goBack()} 
          style={{ marginTop: SPACING.md }} 
        />
      </View>

      <View style={styles.addCategoryHeader}>
        <Text style={styles.subtitle}>Manage Categories:</Text>
        <Button 
          label="+ New Category" 
          variant="outline" 
          onPress={() => navigation.navigate('AddCategory')} 
          style={styles.smallBtn}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  content: {
    padding: SPACING.lg,
  },
  title: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: SPACING.xl,
  },
  subtitle: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  label: {
    fontSize: SIZES.sm,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: SPACING.xs,
    marginTop: SPACING.md,
  },
  // Condition
  conditionRow: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  conditionBtn: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: BORDER_RADIUS.sm,
    marginHorizontal: 3,
    backgroundColor: COLORS.white,
  },
  conditionBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  conditionBtnText: {
    fontSize: SIZES.xs,
    fontWeight: '600',
    color: COLORS.gray,
  },
  conditionBtnTextActive: {
    color: COLORS.white,
  },
  // Vehicle
  vehicleSection: {
    backgroundColor: '#f0f8ff',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 4,
  },
  sectionHint: {
    fontSize: SIZES.xs,
    color: COLORS.gray,
    marginBottom: SPACING.sm,
  },
  // Category Grid
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.md,
  },
  categoryOption: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: BORDER_RADIUS.md,
    margin: 3,
    backgroundColor: COLORS.white,
  },
  categoryOptionActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryOptionText: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    fontWeight: '600',
  },
  categoryOptionTextActive: {
    color: COLORS.white,
  },
  buttonContainer: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  addCategoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
    marginBottom: SPACING.xl,
  },
  smallBtn: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    height: 40,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: SIZES.sm,
    marginTop: SPACING.xs,
  },
  imageSection: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.light,
    borderRadius: BORDER_RADIUS.md,
  },
  imagePreviewContainer: {
    marginTop: SPACING.sm,
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.xs,
    resizeMode: 'cover',
  },
  imageInfo: {
    fontSize: SIZES.xs,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
});

