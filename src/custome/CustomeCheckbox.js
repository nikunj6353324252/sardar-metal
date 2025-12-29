import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { scale, verticalScale } from '../responsiveDesign/Responsive';
import Color from '../color/Color';
import Icon from 'react-native-vector-icons/Entypo';
import Font from '../component/Font';

const CustomCheckbox = ({
  checked = false,
  onChange,
  label = '',
  labelPosition = 'right',
  size = 22,
  color = Color.primary,
  shape = 'circle', // 'circle' or 'square'
  style,
  labelStyle,
}) => {
  const renderCheckbox = () => (
    <View
      style={[
        styles.checkboxBase,
        {
          width: scale(size),
          height: scale(size),
          borderRadius: shape === 'circle' ? scale(size / 2) : scale(4),
          borderColor: checked ? color : Color.grayScale4,
          backgroundColor: checked ? color : 'transparent',
        },
      ]}
    >
      {checked && (
        <Icon
          name="check"
          size={scale(size * 0.7)}
          color="#fff"
          style={styles.checkIcon}
        />
      )}
    </View>
  );

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onChange}
      activeOpacity={0.8}
    >
      {labelPosition === 'left' && !!label && (
        <Text style={[styles.label, labelStyle]}>{label}</Text>
      )}
      {renderCheckbox()}
      {labelPosition === 'right' && !!label && (
        <Text style={[styles.label, labelStyle]}>{label}</Text>
      )}
    </TouchableOpacity>
  );
};

export default CustomCheckbox;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  checkboxBase: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  checkIcon: {
    alignSelf: 'center',
  },
  label: {
    fontSize: scale(14),
    color: Color.Black,
    fontFamily: Font.semiBold,
  },
});
