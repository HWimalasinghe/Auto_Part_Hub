import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Text, Alert } from 'react-native';
import { useProducts } from '../context/ProductContext';
import { Button, Input, LoadingSpinner } from '../components/CommonComponents';
import { COLORS, SPACING, SIZES, BORDER_RADIUS } from '../styles/theme';

export const AddCategoryScreen = ({ navigation }) => {
  const { addCategory, loading } = useProducts();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '', // Optional
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    let newErrors = {};
    if (!formData.name) newErrors.name = 'Category name is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const result = await addCategory(formData);
    if (result.success) {
      Alert.alert('Success', 'Category created successfully!');
      navigation.goBack();
    } else {
      Alert.alert('Error', result.error || 'Failed to create category');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Create New Category</Text>
      
      <Input
        label="Category Name"
        placeholder="e.g. Engine Parts, Brake System"
        value={formData.name}
        onChangeText={(text) => setFormData({ ...formData, name: text })}
        error={errors.name}
      />

      <Input
        label="Description (Optional)"
        placeholder="Brief description of parts in this category"
        value={formData.description}
        onChangeText={(text) => setFormData({ ...formData, description: text })}
        multiline
        numberOfLines={3}
      />

      <View style={styles.buttonContainer}>
        <Button label="Create Category" onPress={handleSubmit} />
        <Button 
          label="Cancel" 
          variant="outline" 
          onPress={() => navigation.goBack()} 
          style={{ marginTop: SPACING.md }} 
        />
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          After creating a category, its ID will appear on the "Add Part" screen for you to use.
        </Text>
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
  buttonContainer: {
    marginTop: SPACING.xl,
  },
  infoBox: {
    marginTop: SPACING.xl,
    padding: SPACING.md,
    backgroundColor: COLORS.light,
    borderRadius: BORDER_RADIUS.md,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  infoText: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    fontStyle: 'italic',
  },
});
