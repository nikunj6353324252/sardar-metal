import { StyleSheet, View, Image, Text } from 'react-native';
import React from 'react';
import SelectDropdown from 'react-native-select-dropdown';
import AntDesign from 'react-native-vector-icons/AntDesign';
import showMessageonTheScreen from '../component/ShowMessageOnTheScreen';
import {
  font,
  height,
  margin,
  padding,
  radius,
  scale,
  width,
} from '../component/Responsive';
import Color from '../component/Color';
import Font from '../component/Font';

const CustomDropDown = ({
  placeholder,
  data,
  onSelect,
  selected,
  selectedFontSize,
  buttonStyle,
  arrowStyle,
  menuStyle,
  placeholderAndTextStyle,
  itemStyle,
  selectedItemStyle,
  textAlign,
  initialValue,
  labelKey,
  validationMessage,
  leftSpace,
  errors,
  touched,
}) => {
  const renderButton = (selectedItem, isOpened) => {
    return (
      <View style={[styles.dropdownButtonStyle, buttonStyle]}>
        {leftSpace && <View style={styles.leftImageStyle} />}
        <View
          style={[
            styles.textContainer,
            { alignItems: textAlign },
            placeholderAndTextStyle,
          ]}
        >
          <Text
            style={{
              fontSize: selectedFontSize ? selectedFontSize : font(15),
              fontFamily: Font.semiBold,
              color: selected ? Color.Black : Color.LightGray,
              paddingLeft: padding(8),
            }}
          >
            {selected || placeholder}
          </Text>
        </View>
        <AntDesign
          name={isOpened ? 'caretup' : 'caretdown'}
          color={selected ? Color.Black : Color.mediumGray}
          size={scale(16)}
          style={[styles.dropdownButtonArrowStyle, arrowStyle]}
        />
      </View>
    );
  };

  const renderItem = (item, index, isSelected) => {
    return (
      <View
        style={[
          styles.dropdownItemStyle,
          itemStyle,
          isSelected && [styles.selectedItemStyle, selectedItemStyle],
        ]}
      >
        <Text style={styles.renderLabel}>{item?.[labelKey]}</Text>
      </View>
    );
  };

  const handleSelect = (selectedItem, index) => {
    onSelect(selectedItem);
  };

  const handleDropdownPress = () => {
    if (!data || data.length === 0) {
      showMessageonTheScreen(validationMessage);
      return;
    }
  };

  return (
    <View>
      <SelectDropdown
        data={data && data.length > 0 ? data : []}
        onSelect={handleSelect}
        defaultButtonText={initialValue || placeholder}
        renderButton={renderButton}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        dropdownStyle={{ ...styles.dropdownMenuStyle, ...menuStyle }}
        onFocus={handleDropdownPress}
      />
      {errors && touched && (
        <View style={styles.viewError}>
          <Text style={styles.textError}>{errors}</Text>
        </View>
      )}
    </View>
  );
};

export default CustomDropDown;

const styles = StyleSheet.create({
  dropdownButtonStyle: {
    height: height(45),
    borderRadius: radius(5),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: padding(5),
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  leftIconStyle: {
    fontSize: font(20),
  },
  leftImageStyle: {
    width: width(20),
    height: height(20),
  },
  dropdownButtonArrowStyle: {
    fontSize: font(16),
  },
  dropdownMenuStyle: {
    backgroundColor: Color.White,
    borderRadius: radius(8),
    // marginTop: moderateScale(-35),
  },
  dropdownItemStyle: {
    width: '100%',
    flexDirection: 'row',
    paddingHorizontal: padding(15),
    alignItems: 'center',
    paddingVertical: padding(8),
  },
  selectedItemStyle: {
    // backgroundColor: Color.LightGray,
  },
  viewError: {
    marginVertical: margin(2),
    marginLeft: margin(-5),
  },
  textError: {
    fontSize: font(10),
    color: Color.Red,
    paddingLeft: padding(5),
    fontFamily: Font.regular,
  },
  renderLabel: {
    fontSize: scale(12),
    fontFamily: Font.semiBold,
    color: Color.Black,
    marginLeft: scale(-7),
  },
});

// {
//   /* <CustomDropDown
//   placeholder="Please Select Placement Setting"
//   data={placementData}
//   onSelect={setSelectPlacement}
//   selected={selectPlacement}
//   buttonStyle={{backgroundColor: colors.screenColor}}
//   buttonTextStyle={{color: colors.black}}
//   arrowStyle={{color: colors.black}}
//   menuStyle={{backgroundColor: colors.lightBlue}}
//   itemStyle={{paddingVertical: verticalScale(10)}}
//   selectedItemStyle={{backgroundColor: colors.screenColor}}
//   placeholderStyle={{color: colors.grey}}
//   leftIcon="account" // For an icon on the left
//   leftIconStyle={{color: 'white'}}
//   leftImage={require('../../assets/images/crown.png')}
//   leftImageStyle={{tintColor: 'white'}}
// />; */
// }
