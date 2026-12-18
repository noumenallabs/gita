import React, { useState } from 'react';
import {
  TextInput,
  View,
  Text,
  ViewStyle,
  TextStyle,
  KeyboardTypeOptions,
  ReturnKeyTypeOptions,
} from 'react-native';
import { colors } from '../../theme/colors';

export interface InputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  keyboardType?: KeyboardTypeOptions;
  returnKeyType?: ReturnKeyTypeOptions;
  secureTextEntry?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  maxLength?: number;
  editable?: boolean;
  style?: ViewStyle;
  inputStyle?: TextStyle;
  onFocus?: () => void;
  onBlur?: () => void;
  onSubmitEditing?: () => void;
}

export const Input: React.FC<InputProps> = ({
  value,
  onChangeText,
  placeholder,
  label,
  error,
  keyboardType = 'default',
  returnKeyType = 'done',
  secureTextEntry = false,
  multiline = false,
  numberOfLines = 1,
  maxLength,
  editable = true,
  style,
  inputStyle,
  onFocus,
  onBlur,
  onSubmitEditing,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const getContainerStyle = (): ViewStyle => ({
    marginBottom: 16,
  });

  const getLabelStyle = (): TextStyle => ({
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSoft,
    marginBottom: 6,
  });

  const getInputContainerStyle = (): ViewStyle => ({
    borderWidth: 1,
    borderRadius: 8,
    borderColor: error ? colors.red : isFocused ? colors.accent : colors.border,
    backgroundColor: editable ? colors.card : colors.bgDeep,
    paddingHorizontal: 12,
    paddingVertical: multiline ? 12 : 14,
    minHeight: multiline ? numberOfLines * 20 + 24 : 44,
  });

  const getInputStyle = (): TextStyle => ({
    fontSize: 16,
    color: colors.text,
    flex: 1,
    textAlignVertical: multiline ? 'top' : 'center',
  });

  const getErrorStyle = (): TextStyle => ({
    fontSize: 12,
    color: colors.red,
    marginTop: 4,
  });

  return (
    <View style={[getContainerStyle(), style]}>
      {label && <Text style={getLabelStyle()}>{label}</Text>}

      <View style={getInputContainerStyle()}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType={keyboardType}
          returnKeyType={returnKeyType}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          numberOfLines={numberOfLines}
          maxLength={maxLength}
          editable={editable}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onSubmitEditing={onSubmitEditing}
          style={[getInputStyle(), inputStyle]}
        />
      </View>

      {error && <Text style={getErrorStyle()}>{error}</Text>}
    </View>
  );
};
