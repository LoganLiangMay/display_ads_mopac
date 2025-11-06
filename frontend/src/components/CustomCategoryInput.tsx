import React, { useState, useCallback, useEffect } from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';

// Component props interface
interface CustomCategoryInputProps {
  onSubmit: (categories: string[]) => Promise<void>;
}

// Validation error type
interface ValidationError {
  message: string;
}

// Category row state
interface CategoryRow {
  id: string;
  value: string;
}

export function CustomCategoryInput({ onSubmit }: CustomCategoryInputProps) {
  // State management
  const [categories, setCategories] = useState<CategoryRow[]>([
    { id: '1', value: '' },
    { id: '2', value: '' },
    { id: '3', value: '' },
  ]);
  const [errors, setErrors] = useState<Record<string, ValidationError>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [validationTimeout, setValidationTimeout] = useState<NodeJS.Timeout | null>(null);

  // Validation regex: alphanumeric + spaces + hyphens only
  const VALIDATION_REGEX = /^[a-zA-Z0-9\s\-]+$/;
  const MAX_CATEGORIES = 15;
  const MAX_CHAR_LENGTH = 50;

  // Debounced validation function
  const validateCategories = useCallback(() => {
    const newErrors: Record<string, ValidationError> = {};
    const values = categories.map(cat => cat.value.trim());

    categories.forEach((category, index) => {
      const trimmedValue = category.value.trim();

      // Check for empty strings (only if value has been entered and cleared)
      if (category.value.length > 0 && trimmedValue === '') {
        newErrors[category.id] = { message: 'Category cannot be empty' };
        return;
      }

      // Skip validation for truly empty fields
      if (trimmedValue === '') {
        return;
      }

      // Check character limit
      if (trimmedValue.length > MAX_CHAR_LENGTH) {
        newErrors[category.id] = { message: `Maximum ${MAX_CHAR_LENGTH} characters allowed` };
        return;
      }

      // Check for invalid characters
      if (!VALIDATION_REGEX.test(trimmedValue)) {
        newErrors[category.id] = { message: 'Only letters, numbers, spaces, and hyphens allowed' };
        return;
      }

      // Check for duplicates (case-insensitive)
      const duplicateIndex = values.findIndex(
        (val, i) => i !== index && val.toLowerCase() === trimmedValue.toLowerCase()
      );
      if (duplicateIndex !== -1) {
        newErrors[category.id] = { message: 'Duplicate category name' };
      }
    });

    setErrors(newErrors);
  }, [categories]);

  // Debounce validation by 300ms
  useEffect(() => {
    if (validationTimeout) {
      clearTimeout(validationTimeout);
    }

    const timeout = setTimeout(() => {
      validateCategories();
    }, 300);

    setValidationTimeout(timeout);

    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [categories]);

  // Add new category row
  const handleAddCategory = useCallback(() => {
    if (categories.length < MAX_CATEGORIES) {
      setCategories([...categories, { id: Date.now().toString(), value: '' }]);
    }
  }, [categories]);

  // Remove category row
  const handleRemoveCategory = useCallback((id: string) => {
    if (categories.length > 1) {
      setCategories(categories.filter(cat => cat.id !== id));
      // Remove error for this field
      const newErrors = { ...errors };
      delete newErrors[id];
      setErrors(newErrors);
    }
  }, [categories, errors]);

  // Update category value
  const handleCategoryChange = useCallback((id: string, value: string) => {
    setCategories(categories.map(cat =>
      cat.id === id ? { ...cat, value } : cat
    ));
    setApiError(null); // Clear API error when user makes changes
  }, [categories]);

  // Check if Generate Report button should be enabled
  const isButtonEnabled = useCallback(() => {
    // Must have at least one non-empty category
    const nonEmptyCategories = categories.filter(cat => cat.value.trim() !== '');
    if (nonEmptyCategories.length === 0) {
      return false;
    }

    // No validation errors
    if (Object.keys(errors).length > 0) {
      return false;
    }

    return true;
  }, [categories, errors]);

  // Handle form submission
  const handleSubmit = async () => {
    setIsLoading(true);
    setApiError(null);

    try {
      const validCategories = categories
        .map(cat => cat.value.trim())
        .filter(val => val !== '');

      await onSubmit(validCategories);
    } catch (error) {
      setApiError('Unable to categorize assets. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl bg-white border border-gray-200 rounded-lg p-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl">✏️</span>
        <h3 className="text-xl font-bold text-gray-900">Define Custom Categories</h3>
      </div>
      <p className="text-sm text-gray-600 mb-6">
        Create your own categories tailored to your specific business needs.
      </p>

      {/* Category input rows */}
      <div className="space-y-3 mb-4">
        {categories.map((category, index) => (
          <div key={category.id} className="space-y-1">
            <div className="flex items-center gap-3">
              {/* Label */}
              <label
                htmlFor={`category-${category.id}`}
                className="text-sm text-gray-600 w-20 text-right flex-shrink-0"
              >
                Category {index + 1}:
              </label>

              {/* Input field */}
              <Input
                id={`category-${category.id}`}
                value={category.value}
                onChange={(e) => handleCategoryChange(category.id, e.target.value)}
                placeholder={
                  index === 0 ? "CTAs" :
                  index === 1 ? "Discounts" :
                  index === 2 ? "Availability" :
                  ""
                }
                className="w-80 h-10"
                disabled={isLoading}
                aria-label={`Category ${index + 1} input`}
                aria-invalid={!!errors[category.id]}
                aria-describedby={errors[category.id] ? `error-${category.id}` : undefined}
              />

              {/* Remove button */}
              <button
                type="button"
                onClick={() => handleRemoveCategory(category.id)}
                disabled={categories.length === 1 || isLoading}
                className="w-6 h-6 flex items-center justify-center rounded-full text-gray-600 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label={`Remove category ${index + 1}`}
              >
                ✕
              </button>
            </div>

            {/* Error message */}
            {errors[category.id] && (
              <div
                id={`error-${category.id}`}
                className="flex items-center gap-1 ml-[5.75rem] text-xs text-red-600"
                role="alert"
              >
                <span>⚠️</span>
                <span>{errors[category.id].message}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Category button */}
      <Button
        variant="outline"
        onClick={handleAddCategory}
        disabled={categories.length >= MAX_CATEGORIES || isLoading}
        className="w-full h-10 mb-6 border-dashed border-2 border-blue-600 text-blue-600 hover:bg-blue-50"
        aria-label="Add category"
      >
        + Add Category
      </Button>

      {/* API Error message */}
      {apiError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md" role="alert">
          <p className="text-sm text-red-600">{apiError}</p>
          <Button
            variant="outline"
            onClick={handleSubmit}
            className="mt-2 text-sm"
            disabled={isLoading}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Generate Report button */}
      <div className="flex flex-col items-center">
        <Button
          onClick={handleSubmit}
          disabled={!isButtonEnabled() || isLoading}
          className="w-48 h-10 bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
          aria-label="Generate report"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Categorizing assets...
            </span>
          ) : (
            'Generate Report'
          )}
        </Button>

        {/* Loading progress text */}
        {isLoading && (
          <p className="mt-2 text-sm text-gray-600">
            Categorizing assets...
          </p>
        )}
      </div>
    </div>
  );
}
