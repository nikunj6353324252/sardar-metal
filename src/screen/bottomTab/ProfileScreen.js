import { ScrollView, StyleSheet, Text, View } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import CustomHeader from '../../custome/CustomeHeader';
import { strings } from '../../language/strings';
import { Images } from '../../component/Images';
import { screenName } from '../../component/NavigationKey';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Color from '../../component/Color';
import CustomInputField from '../../custome/CustomeInputField';
import {
  font,
  height,
  margin,
  padding,
  radius,
  scale,
  verticalScale,
} from '../../component/Responsive';
import Font from '../../component/Font';
import CustomButton from '../../custome/CustomeButton';
import { apiGet, apiPost } from '../../api/ApiService';
import Api from '../../api/EndPoint';
import { useUserDetail } from '../../context/UserContext';
import Loader from '../../component/DynemicLoader';
import showMessageonTheScreen from '../../component/ShowMessageOnTheScreen';
import CustomDropDown from '../../custome/CustomeDropdown';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { GestureScrollView } from 'react-native-gesture-handler';
import { Shadow } from 'react-native-shadow-2';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();

  const [visible, setVisible] = useState(false);
  const [profileData, setProfileData] = useState({});
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [shopName, setShopName] = useState('');
  const [address, setAddress] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [gstNo, setGstNo] = useState('');
  const [transportName, setTransportName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [name, setName] = useState('');

  const { token, userType } = useUserDetail();
  console.log('userType', userType);

  const stateData = [
    { label: 'Andhra Pradesh', value: 'Andhra Pradesh' },
    { label: 'Arunachal Pradesh', value: 'Arunachal Pradesh' },
    { label: 'Assam', value: 'Assam' },
    { label: 'Bihar', value: 'Bihar' },
    { label: 'Chhattisgarh', value: 'Chhattisgarh' },
    { label: 'Gujarat', value: 'Gujarat' },
    { label: 'Haryana', value: 'Haryana' },
    { label: 'Himachal Pradesh', value: 'Himachal Pradesh' },
    { label: 'Jammu and Kashmir', value: 'Jammu and Kashmir' },
    { label: 'Goa', value: 'Goa' },
    { label: 'Jharkhand', value: 'Jharkhand' },
    { label: 'Karnataka', value: 'Karnataka' },
    { label: 'Kerala', value: 'Kerala' },
    { label: 'Madhya Pradesh', value: 'Madhya Pradesh' },
    { label: 'Maharashtra', value: 'Maharashtra' },
    { label: 'Manipur', value: 'Manipur' },
    { label: 'Meghalaya', value: 'Meghalaya' },
    { label: 'Mizoram', value: 'Mizoram' },
    { label: 'Nagaland', value: 'Nagaland' },
    { label: 'Odisha', value: 'Odisha' },
    { label: 'Punjab', value: 'Punjab' },
    { label: 'Rajasthan', value: 'Rajasthan' },
    { label: 'Sikkim', value: 'Sikkim' },
    { label: 'Tamil Nadu', value: 'Tamil Nadu' },
    { label: 'Telangana', value: 'Telangana' },
    { label: 'Tripura', value: 'Tripura' },
    { label: 'Uttarakhand', value: 'Uttarakhand' },
    { label: 'Uttar Pradesh', value: 'Uttar Pradesh' },
    { label: 'West Bengal', value: 'West Bengal' },
    {
      label: 'Andaman and Nicobar Islands',
      value: 'Andaman and Nicobar Islands',
    },
    { label: 'Chandigarh', value: 'Chandigarh' },
    { label: 'Dadra and Nagar Haveli', value: 'Dadra and Nagar Haveli' },
    { label: 'Daman and Diu', value: 'Daman and Diu' },
    { label: 'Delhi', value: 'Delhi' },
    { label: 'Lakshadweep', value: 'Lakshadweep' },
    { label: 'Puducherry', value: 'Puducherry' },
  ];

  useEffect(() => {
    getProfileData();
  }, [getProfileData, isFocused]);

  // =================================== Api ================================= //
  const getProfileData = useCallback(async () => {
    try {
      setVisible(true);
      const response = await apiGet(Api.profile, token);
      if (response.status) {
        const data = response?.profile;
        setProfileData(data);
        setPhone(data?.phone || '');
        setEmail(data?.email || '');
        setShopName(data?.shop_name || '');
        setAddress(data?.address || '');
        setState(data?.state || '');
        setCity(data?.city || '');
        setGstNo(data?.gst_no || '');
        setTransportName(data?.transport_name || '');
      }
    } catch (error) {
      console.log('error in get profile api', error);
    } finally {
      setVisible(false);
    }
  }, [token]);

  const updateProfileData = useCallback(async () => {
    const formData = new FormData();
    formData.append('phone', phone);
    formData.append('email', email);
    if (userType === 'CUSTOMER') {
      formData.append('shop_name', shopName);
    } else {
      formData.append('sales_person_name', name);
    }
    formData.append('state', state);
    formData.append('city', city);
    if (userType === 'CUSTOMER') {
      formData.append('address', address);
      formData.append('transport_name', transportName);
      formData.append('gst_no', gstNo);
    }
    formData.append('password', newPassword);

    try {
      setVisible(true);
      const response = await apiPost(Api.profileUpdate, token, formData);
      if (response.status) {
        showMessageonTheScreen(response.message);
      } else {
        showMessageonTheScreen(response.message);
      }
    } catch (error) {
      console.log('error in update profile api', error);
    } finally {
      setVisible(false);
    }
  }, [
    token,
    address,
    city,
    email,
    gstNo,
    newPassword,
    phone,
    shopName,
    state,
    transportName,
    userType,
    name,
  ]);

  // =================================== End ================================= //

  const sectionTitle = (icon, title, chipText) => (
    <View style={styles.sectionHeader}>
      <View style={styles.iconWrap}>
        <Icon name={icon} size={font(18)} color={Color.White} />
      </View>
      <Text style={styles.sectionTitleText}>{title}</Text>
      {!!chipText && <Text style={styles.sectionChip}>{chipText}</Text>}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* <Loader visible={visible} type="spinner" color={Color.Black} backgroundColor="rgba(0,0,0,0.8)" /> */}

      <CustomHeader
        title={strings.profile}
        showMenu={true}
        rightIcons={[
          {
            icon: Images.wishlistIcon,
            onPress: () => navigation.navigate(screenName.wishlist),
          },
        ]}
      />

      {/* Top subtle hero */}
      <View style={styles.hero} />

      <KeyboardAwareScrollView
        ScrollViewComponent={GestureScrollView}
        keyboardShouldPersistTaps="handled"
        extraKeyboardSpace={0}
      >
        <View
          style={styles.formContainer}
          contentContainerStyle={{ paddingBottom: height(30) }}
        >
          {/* CONTACT INFO */}
          <Shadow
            distance={7}
            startColor={Color.shadowColor1}
            finalColor={Color.shadowColor1}
            style={styles.sectionCard}
          >
            <View>
              {sectionTitle('account', strings.contact_info)}

              <CustomInputField
                label={`${strings.phone} *`}
                placeholder={strings.phone_placeholder || strings.phone}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                maxLength={10}
                variant="outlined"
                containerStyle={styles.inputContainer}
              />

              <CustomInputField
                label={strings.email}
                placeholder={strings.email_placeholder || strings.email}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                variant="outlined"
                autoCapitalize="none"
                containerStyle={styles.inputContainer}
              />
            </View>
          </Shadow>

          {/* BUSINESS / PERSONAL */}
          <Shadow
            distance={7}
            startColor={Color.shadowColor1}
            finalColor={Color.shadowColor1}
            style={styles.sectionCard}
          >
            <View>
              {sectionTitle(
                userType === 'CUSTOMER' ? 'store' : 'card-account-details',
                userType === 'CUSTOMER'
                  ? strings.business_details
                  : strings.personal_details,
                userType === 'CUSTOMER' ? 'Customer' : 'Sales',
              )}

              {userType === 'CUSTOMER' ? (
                <CustomInputField
                  label={`${strings.shop_name} *`}
                  placeholder={
                    strings.shop_name_placeholder || strings.shop_name
                  }
                  value={shopName}
                  onChangeText={setShopName}
                  variant="outlined"
                  autoCapitalize="words"
                  containerStyle={styles.inputContainer}
                />
              ) : (
                <CustomInputField
                  label={`${strings.name} *`}
                  placeholder={strings.name_placeholder || strings.name}
                  value={name}
                  onChangeText={setName}
                  variant="outlined"
                  autoCapitalize="words"
                  containerStyle={styles.inputContainer}
                />
              )}

              {userType === 'CUSTOMER' && (
                <CustomInputField
                  label={strings.address}
                  placeholder={strings.address_placeholder || strings.address}
                  value={address}
                  onChangeText={setAddress}
                  variant="outlined"
                  multiline
                  numberOfLines={3}
                  containerStyle={styles.inputContainer}
                />
              )}

              <View style={styles.row}>
                <View style={[styles.col, { marginRight: scale(8) }]}>
                  <Text style={styles.stateText}>{strings.state}</Text>
                  <CustomDropDown
                    placeholder={strings.selectState}
                    data={stateData}
                    onSelect={item => setState(item.value)}
                    selected={stateData.find(opt => opt.value === state)?.label}
                    labelKey="label"
                    selectedFontSize={font(16)}
                    menuStyle={styles.menuStyle}
                    buttonStyle={styles.dropdown}
                  />
                </View>

                <View style={[styles.col, { marginLeft: scale(8) }]}>
                  <CustomInputField
                    label={strings.city}
                    placeholder={strings.city_placeholder || strings.city}
                    value={city}
                    onChangeText={setCity}
                    variant="outlined"
                    autoCapitalize="words"
                    containerStyle={styles.inputContainer}
                    // marginTop={margin(7)}
                  />
                </View>
              </View>

              {userType === 'CUSTOMER' && (
                <>
                  <CustomInputField
                    label={strings.gst_no}
                    placeholder={strings.gst_no_placeholder || strings.gst_no}
                    value={gstNo}
                    onChangeText={setGstNo}
                    variant="outlined"
                    autoCapitalize="characters"
                    maxLength={15}
                    containerStyle={styles.inputContainer}
                  />

                  <CustomInputField
                    label={strings.transport_name}
                    placeholder={
                      strings.transport_name_placeholder ||
                      strings.transport_name
                    }
                    value={transportName}
                    onChangeText={setTransportName}
                    variant="outlined"
                    autoCapitalize="words"
                    containerStyle={styles.inputContainer}
                  />
                </>
              )}
            </View>
          </Shadow>

          {/* SECURITY */}
          <Shadow
            distance={10}
            startColor={Color.shadowColor1}
            finalColor={Color.shadowColor1}
            style={styles.sectionCard}
          >
            <View>
              {sectionTitle('shield-lock', strings.account_security)}

              <CustomInputField
                label={strings.newPassword}
                placeholder={strings.password_placeholder || strings.password}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                eyeIcon
                variant="outlined"
                containerStyle={styles.inputContainer}
              />

              <CustomInputField
                label={strings.confirmNewPassword}
                placeholder={strings.password_placeholder || strings.password}
                value={confirmNewPassword}
                onChangeText={setConfirmNewPassword}
                secureTextEntry
                eyeIcon
                variant="outlined"
                containerStyle={styles.inputContainer}
              />
            </View>
          </Shadow>

          <CustomButton
            title={strings.updateProfile}
            buttonWidth={'100%'}
            buttonHeight={height(50)}
            buttonColor={Color.theme1}
            fontSize={font(20)}
            fontFamily={Font.bold}
            fontColor={Color.White}
            borderRadius={radius(12)}
            marginTop={margin(10)}
            // marginBottom={margin(20)}
            onPress={updateProfileData}
            style={styles.ctaShadow}
          />
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Color.White },
  formContainer: {
    width: '100%',
    paddingHorizontal: padding(15),
    marginTop: verticalScale(10),
  },

  sectionCard: {
    width: '100%',
    backgroundColor: Color.White,
    borderRadius: radius(14),
    padding: padding(14),
    marginBottom: margin(14),
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: margin(8),
  },

  iconWrap: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    backgroundColor: Color.theme1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(8),
  },

  sectionTitleText: {
    fontSize: font(18),
    color: Color.Black,
    fontFamily: Font.bold,
    flex: 0,
    marginRight: scale(8),
  },

  sectionChip: {
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: scale(20),
    fontSize: font(12),
    color: Color.theme1,
    backgroundColor: 'rgba(0,158,230,0.08)',
    overflow: 'hidden',
  },

  inputContainer: {
    marginTop: margin(8),
  },

  // Two column row for state/city (keeps single column feel but tighter)
  row: {
    flexDirection: 'row',
    marginTop: margin(6),
  },
  col: {
    flex: 1,
  },

  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: scale(12),
    backgroundColor: '#F9FAFB',
    paddingHorizontal: scale(12),
    height: verticalScale(50),
    borderWidth: 0,
    // subtle inner border look
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  menuStyle: {
    borderRadius: scale(12),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E7EB',
    backgroundColor: Color.White,
  },

  stateText: {
    fontSize: font(15),
    color: Color.Black,
    marginBottom: margin(6),
    fontFamily: Font.semiBold,
  },

  ctaShadow: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
});
