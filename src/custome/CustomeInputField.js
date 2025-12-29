import React, { useState, useRef, useEffect } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Animated,
  Platform,
} from 'react-native';
import Color from '../component/Color';
import Entypo from 'react-native-vector-icons/Entypo';
import {
  font,
  height,
  margin,
  padding,
  radius,
  scale,
  verticalScale,
} from '../component/Responsive';
import Font from '../component/Font';

const CustomInputField = ({
  // Basic TextInput props
  value = '',
  onChangeText,
  placeholder,
  placeholderTextColor = Color.grayScale4,
  secureTextEntry = false,
  multiline = false,
  numberOfLines = 1,
  maxLength,
  editable = true,
  autoFocus = false,
  autoCapitalize = 'sentences',
  autoCorrect = true,
  keyboardType = 'default',
  returnKeyType = 'done',
  textContentType,
  onSubmitEditing,
  onFocus,
  onBlur,
  onEndEditing,
  selection,
  selectionColor,
  underlineColorAndroid = 'transparent',

  // Label props
  label,
  labelStyle,
  labelColor = Color.Black,
  labelSize = scale(15),
  floatingLabel = false,

  // Container and styling props
  containerStyle,
  inputStyle,
  inputContainerStyle,

  // Design variants
  variant = 'underlined',
  size = 'medium',

  // Icon props
  leftIcon,
  rightIcon,
  eyeIcon = false,
  iconColor = Color.Black,
  iconSize = scale(20),

  // State props
  success = false,
  disabled = false,

  // Error and helper text props
  helperText,
  errorText,
  successText,
  helperTextStyle,
  errors, // For compatibility with your existing usage

  // Character counter
  showCharacterCount = false,
  characterCountStyle,

  // Prefix and suffix
  prefix,
  suffix,
  prefixStyle,
  suffixStyle,

  // Spacing props
  marginBottom = margin(5),
  marginTop = 0,

  // Animation props
  animatedLabel = false,
  animationDuration = 200,

  // Accessibility props
  accessibilityLabel,
  accessibilityHint,

  // Custom validation
  validator,
  validateOnChange = false,
  validateOnBlur = true,

  // Callback props
  onValidationChange,

  // Password visibility
  setEye,
  eye,

  //   error
  touched = false,
  error = false,
  errorContainerStyle,
  errorTextStyles,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(!secureTextEntry);
  const [validationError, setValidationError] = useState('');
  const [isValid, setIsValid] = useState(true);

  const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;
  const inputRef = useRef(null);

  //   // Determine current error state
  //   const currentError = error || (touched && (errors || errorText));
  //   const currentErrorText =
  //     errors || errorText || (validationError && !isValid ? validationError : '');

  // Handle password visibility toggle
  const togglePasswordVisibility = () => {
    if (setEye && typeof eye === 'boolean') {
      setEye(!eye);
    } else {
      setIsPasswordVisible(!isPasswordVisible);
    }
  };

  const currentPasswordVisibility =
    typeof eye === 'boolean' ? eye : isPasswordVisible;

  // Custom validation logic
  const validateInput = text => {
    if (validator && typeof validator === 'function') {
      const validation = validator(text);
      const valid = validation === true || validation === '';
      setIsValid(valid);
      setValidationError(valid ? '' : validation);

      if (onValidationChange) {
        onValidationChange(valid, validation);
      }
    }
  };

  // Handle text change
  const handleChangeText = text => {
    if (onChangeText) {
      onChangeText(text);
    }

    // Custom validation
    if (validateOnChange) {
      validateInput(text);
    }
  };

  // Handle focus
  const handleFocus = e => {
    setIsFocused(true);

    if (animatedLabel || floatingLabel) {
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: animationDuration,
        useNativeDriver: false,
      }).start();
    }

    onFocus && onFocus(e);
  };

  // Handle blur
  const handleBlur = e => {
    setIsFocused(false);

    if ((animatedLabel || floatingLabel) && !value) {
      Animated.timing(animatedValue, {
        toValue: 0,
        duration: animationDuration,
        useNativeDriver: false,
      }).start();
    }

    if (validateOnBlur) {
      validateInput(value);
    }

    onBlur && onBlur(e);
  };

  // Get container style based on variant
  const getContainerStyle = () => {
    const baseStyle = [styles.inputWrapper];

    switch (variant) {
      case 'outlined':
        return [
          ...baseStyle,
          styles.outlined,
          isFocused && styles.outlinedFocused,
          error && styles.outlinedError,
          success && styles.outlinedSuccess,
          disabled && styles.disabled,
        ];
      case 'filled':
        return [
          ...baseStyle,
          styles.filled,
          isFocused && styles.filledFocused,
          error && styles.filledError,
          success && styles.filledSuccess,
          disabled && styles.disabled,
        ];
      case 'underlined':
        return [
          ...baseStyle,
          styles.underlined,
          isFocused && styles.underlinedFocused,
          error && styles.underlinedError,
          success && styles.underlinedSuccess,
          disabled && styles.disabled,
        ];
      case 'borderless':
        return [...baseStyle, styles.borderless, disabled && styles.disabled];
      default:
        return baseStyle;
    }
  };

  // Get input style based on size
  const getInputStyle = () => {
    const baseStyle = [styles.textInput];

    switch (size) {
      case 'small':
        return [...baseStyle, styles.smallInput];
      case 'large':
        return [...baseStyle, styles.largeInput];
      default:
        return [...baseStyle, styles.mediumInput];
    }
  };

  // Get label style for floating label
  const getLabelStyle = () => {
    if (!animatedLabel && !floatingLabel) {
      return [
        styles.labelStyle,
        { color: labelColor, fontSize: labelSize },
        labelStyle,
      ];
    }

    return [
      styles.floatingLabel,
      {
        fontSize: animatedValue.interpolate({
          inputRange: [0, 1],
          outputRange: [labelSize, scale(12)],
        }),
        top: animatedValue.interpolate({
          inputRange: [0, 1],
          outputRange: [verticalScale(15), verticalScale(-8)],
        }),
        color: isFocused ? Color.primary : labelColor,
      },
      labelStyle,
    ];
  };

  // Get helper text to display
  const getHelperText = () => {
    // Error text takes priority
    if (error) {
      return error;
    }

    // Custom validation error
    if (!isValid && validationError) {
      return validationError;
    }

    // Success text
    if (success && successText) {
      return successText;
    }

    // Default helper text
    return helperText;
  };

  // Get helper text color
  const getHelperTextColor = () => {
    if (error || (!isValid && validationError)) {
      return Color.error || Color.Red;
    }
    if (success) {
      return Color.success || Color.Green;
    }
    return Color.Grey;
  };

  useEffect(() => {
    if ((animatedLabel || floatingLabel) && value) {
      animatedValue.setValue(1);
    }
  }, [value, animatedLabel, floatingLabel, animatedValue]);

  return (
    <View
      style={[styles.container, containerStyle, { marginBottom, marginTop }]}
    >
      {/* Static Label */}
      {label && !animatedLabel && !floatingLabel && (
        <Text style={getLabelStyle()}>{label}</Text>
      )}

      {/* Input Container */}
      <View style={[getContainerStyle(), inputContainerStyle]}>
        {/* Floating Label */}
        {label && (animatedLabel || floatingLabel) && (
          <Animated.Text style={getLabelStyle()}>{label}</Animated.Text>
        )}

        {/* Prefix */}
        {prefix && <Text style={[styles.prefix, prefixStyle]}>{prefix}</Text>}

        {/* Left Icon */}
        {leftIcon && (
          <View style={styles.leftIconContainer}>
            {React.cloneElement(leftIcon, {
              size: iconSize,
              color: iconColor,
            })}
          </View>
        )}

        {/* Text Input */}
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onSubmitEditing={onSubmitEditing}
          onEndEditing={onEndEditing}
          placeholder={
            (!animatedLabel && !floatingLabel) || isFocused || value
              ? placeholder
              : ''
          }
          placeholderTextColor={placeholderTextColor}
          secureTextEntry={secureTextEntry && !currentPasswordVisibility}
          multiline={multiline}
          numberOfLines={numberOfLines}
          maxLength={maxLength}
          editable={editable && !disabled}
          autoFocus={autoFocus}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          keyboardType={keyboardType}
          returnKeyType={returnKeyType}
          textContentType={textContentType}
          selection={selection}
          selectionColor={selectionColor}
          underlineColorAndroid={underlineColorAndroid}
          style={[
            getInputStyle(),
            inputStyle,
            multiline && styles.textAreaInput,
            leftIcon && styles.inputWithLeftIcon,
            (rightIcon || eyeIcon) && styles.inputWithRightIcon,
            prefix && styles.inputWithPrefix,
            suffix && styles.inputWithSuffix,
          ]}
          accessible={true}
          accessibilityLabel={accessibilityLabel || placeholder || label}
          accessibilityHint={accessibilityHint}
        />

        {/* Suffix */}
        {suffix && <Text style={[styles.suffix, suffixStyle]}>{suffix}</Text>}

        {/* Right Icon */}
        {rightIcon && !eyeIcon && (
          <View style={styles.rightIconContainer}>
            {React.cloneElement(rightIcon, {
              size: iconSize,
              color: iconColor,
            })}
          </View>
        )}

        {/* Eye Icon for Password */}
        {eyeIcon && (
          <Pressable
            onPress={togglePasswordVisibility}
            style={styles.eyeIconContainer}
          >
            <Entypo
              name={currentPasswordVisibility ? 'eye' : 'eye-with-line'}
              size={iconSize}
              color={iconColor}
            />
          </Pressable>
        )}
      </View>
      {errors && touched && (
        <View style={[styles.viewError, errorContainerStyle]}>
          <Text style={[styles.textError, errorTextStyles]}>{errors}</Text>
        </View>
      )}

      {/* Helper Text and Character Count Container */}
      <View style={styles.bottomContainer}>
        {/* Helper Text / Error Display */}
        {getHelperText() && (
          <Text
            style={[
              styles.helperText,
              { color: getHelperTextColor() },
              helperTextStyle,
            ]}
          >
            {getHelperText()}
          </Text>
        )}

        {/* Character Count */}
        {showCharacterCount && maxLength && (
          <Text style={[styles.characterCount, characterCountStyle]}>
            {value ? value.length : 0}/{maxLength}
          </Text>
        )}
      </View>
    </View>
  );
};

export default CustomInputField;

const styles = StyleSheet.create({
  container: {
    marginBottom: margin(20),
  },

  // Label Styles
  labelStyle: {
    fontSize: font(15),
    color: Color.Grey,
    marginBottom: margin(5),
    fontFamily: Font.semiBold,
  },
  floatingLabel: {
    position: 'absolute',
    left: scale(12),
    backgroundColor: Color.White,
    paddingHorizontal: padding(4),
    zIndex: 1,
  },

  // Input Wrapper Styles
  inputWrapper: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },

  // Variant Styles
  outlined: {
    borderWidth: scale(1),
    borderColor: Color.Grey,
    borderRadius: radius(8),
    paddingHorizontal: padding(12),
  },
  outlinedFocused: {
    borderColor: Color.theme1,
    borderWidth: scale(2),
  },
  outlinedError: {
    borderColor: Color.error || Color.Red,
  },
  outlinedSuccess: {
    borderColor: Color.success || Color.Green,
  },

  filled: {
    backgroundColor: Color.LightGray,
    borderRadius: radius(8),
    paddingHorizontal: padding(12),
    borderBottomWidth: scale(2),
    borderBottomColor: Color.Grey,
  },
  filledFocused: {
    borderBottomColor: Color.primary,
  },
  filledError: {
    borderBottomColor: Color.error || Color.Red,
  },
  filledSuccess: {
    borderBottomColor: Color.success || Color.Green,
  },

  underlined: {
    borderBottomWidth: scale(1),
    borderBottomColor: Color.Grey,
    paddingHorizontal: padding(4),
  },
  underlinedFocused: {
    borderBottomColor: Color.primary,
    borderBottomWidth: scale(2),
  },
  underlinedError: {
    borderBottomColor: Color.error || Color.Red,
  },
  underlinedSuccess: {
    borderBottomColor: Color.success || Color.Green,
  },

  borderless: {
    paddingHorizontal: padding(4),
  },

  disabled: {
    opacity: 0.6,
  },

  // Input Styles
  textInput: {
    flex: 1,
    color: Color.Black,
    fontSize: font(16),
    fontFamily: Font.regular,
    ...Platform.select({
      ios: {
        paddingVertical: padding(12),
      },
      android: {
        paddingVertical: padding(8),
      },
    }),
  },

  // Size Styles
  smallInput: {
    fontSize: font(14),
    paddingVertical: padding(8),
  },
  mediumInput: {
    fontSize: font(16),
    paddingVertical: padding(12),
  },
  largeInput: {
    fontSize: font(18),
    paddingVertical: padding(16),
  },

  textAreaInput: {
    textAlignVertical: 'top',
    minHeight: height(100),
  },

  // Icon Styles
  leftIconContainer: {
    marginRight: margin(8),
  },
  rightIconContainer: {
    marginLeft: margin(8),
  },
  eyeIconContainer: {
    padding: padding(4),
    marginLeft: margin(8),
  },

  inputWithLeftIcon: {
    paddingLeft: 0,
  },
  inputWithRightIcon: {
    paddingRight: 0,
  },

  // Prefix/Suffix Styles
  prefix: {
    fontSize: font(16),
    color: Color.Grey,
    marginRight: margin(4),
  },
  suffix: {
    fontSize: font(16),
    color: Color.Grey,
    marginLeft: margin(4),
  },
  inputWithPrefix: {
    paddingLeft: 0,
  },
  inputWithSuffix: {
    paddingRight: 0,
  },

  // Bottom Container
  bottomContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: margin(4),
  },

  // Helper Text
  helperText: {
    fontSize: font(12),
    flex: 1,
  },

  // Character Count
  characterCount: {
    fontSize: font(12),
    color: Color.Grey,
    marginLeft: margin(8),
  },

  //error
  viewError: {
    alignSelf: 'flex-start',
  },
  textError: {
    fontSize: font(12),
    color: Color.Red,
    fontFamily: Font.regular,
    paddingLeft: padding(5),
    paddingTop: padding(3),
  },
});
