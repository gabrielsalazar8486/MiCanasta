import React from 'react';
import { View, Text, TextInput, TouchableOpacity, type TextInputProps } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  currencyToggle?: { isBs: boolean; onToggle: () => void };
}

export function Input({ label, error, currencyToggle, ...inputProps }: InputProps) {
  const { colors } = useTheme();

  return (
    <View style={{ gap: 4 }}>
      {label && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: colors.textPrimary }}>{label}</Text>
          {currencyToggle && (
            <TouchableOpacity
              onPress={currencyToggle.onToggle}
              style={{ backgroundColor: currencyToggle.isBs ? colors.emerald : colors.usdGreen, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}
            >
              <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 12 }}>{currencyToggle.isBs ? 'Bs' : 'USD'}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
      <TextInput
        placeholderTextColor={colors.textLight}
        style={{
          backgroundColor: colors.bgInput,
          borderWidth: 1,
          borderColor: error ? colors.danger : colors.borderInput,
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 10,
          fontSize: 15,
          color: colors.textPrimary,
        }}
        {...inputProps}
      />
      {error && <Text style={{ fontSize: 12, color: colors.danger, marginTop: 2 }}>{error}</Text>}
    </View>
  );
}
