import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import Color from './Color';
import {
  font,
  height,
  margin,
  padding,
  radius,
  verticalScale,
  width,
} from './Responsive';
import Font from './Font';
import CustomButton from '../custome/CustomeButton';

const NoDataFound = ({
  message = '',
  style,
  textStyle,
  visible,
  button,
  buttonTitle,
  buttonAction,
}) => {
  return (
    <View style={[styles.container, style]}>
      <Image
        source={require('../assets/images/noData.png')}
        style={styles.image}
        resizeMode="contain"
      />
      <Text style={[styles.text, textStyle]}>
        {visible ? 'loading...' : message}
      </Text>

      {button && (
        <CustomButton
          title={buttonTitle}
          buttonWidth={'50%'}
          buttonHeight={height(50)}
          buttonColor={Color.WhiteDefault}
          fontSize={font(17)}
          fontFamily={Font.semiBold}
          fontColor={Color.Black}
          borderRadius={radius(12)}
          marginTop={margin(20)}
          onPress={buttonAction}
        />
      )}
    </View>
  );
};

export default NoDataFound;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: padding(20),
    flex: 1,
  },
  image: {
    width: width(200),
    height: height(200),
    marginTop: verticalScale(-40),
    // marginBottom: margin(10),
  },
  text: {
    fontSize: font(18),
    color: Color.Gray, // Replace with your color value
    textAlign: 'center',
    width: '100%',
    lineHeight: verticalScale(22),
  },
});
