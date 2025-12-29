import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import CustomInputField from '../../custome/CustomeInputField';
import { strings } from '../../language/strings';
import { font, height, margin, padding, radius, scale } from '../Responsive';
import CustomButton from '../../custome/CustomeButton';
import Color from '../Color';
import Font from '../Font';

const SalesPersonForm = ({
  name,
  setName,
  phone,
  setPhone,
  address,
  setAddress,
  whatsAppNumber,
  hidePrice,
  total,
  addOrder,
}) => {
  return (
    <View style={styles.form}>
      <CustomInputField
        label={`${strings.name} *`}
        placeholder={strings.name_placeholder || strings.name}
        value={name}
        onChangeText={setName}
        // keyboardType="phone-pad"
        variant="outlined"
      />

      <CustomInputField
        label={`${strings.phone} *`}
        placeholder={strings.phone_placeholder || strings.phone}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        maxLength={10}
        variant="outlined"
      />

      <CustomInputField
        label={`${strings.address} *`}
        placeholder={strings.address_placeholder || strings.address}
        value={address}
        onChangeText={setAddress}
        variant="outlined"
        multiline={true}
        numberOfLines={3}
      />

      {whatsAppNumber && (
        <View style={styles.totalContainer}>
          <View style={styles.totalInnerContainer}>
            <Text style={styles.totalText}>{strings.placeOrder}</Text>
            <CustomButton
              buttonColor={Color.White}
              buttonWidth={'50%'}
              buttonHeight={height(45)}
              borderRadius={radius(10)}
              title={hidePrice === 1 ? strings.placeOrder : `₹${total}`}
              fontColor={Color.Black}
              fontSize={font(17)}
              fontFamily={Font.semiBold}
              elevation={scale(10)}
              alignSelf={'center'}
              onPress={() => {
                addOrder();
              }}
            />
          </View>
        </View>
      )}
    </View>
  );
};

export default SalesPersonForm;

const styles = StyleSheet.create({
  form: { marginTop: margin(15) },
  totalContainer: {
    padding: padding(10),
    backgroundColor: Color.extraLightWhite,
  },
  totalInnerContainer: {
    backgroundColor: Color.Black,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: padding(10),
    borderRadius: radius(10),
  },
  totalText: {
    fontSize: font(20),
    color: Color.White,
    fontFamily: Font.semiBold,
    marginLeft: margin(5),
  },
});
