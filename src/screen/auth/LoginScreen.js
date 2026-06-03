import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  Animated,
  Easing,
  Platform,
  NativeModules,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';

import { strings } from '../../language/strings';
import { screenName } from '../../component/NavigationKey';
import { useNavigation } from '@react-navigation/native';
import CustomInputField from '../../custome/CustomeInputField';
import Color from '../../component/Color';
import Font from '../../component/Font';
import {
  font,
  height,
  width,
  verticalScale,
  radius,
} from '../../component/Responsive';
import { useSettingsDetail } from '../../context/MobileSettingContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useUserDetail } from '../../context/UserContext';
import { apiPost } from '../../api/ApiService';
import Api from '../../api/EndPoint';
import showMessageonTheScreen from '../../component/ShowMessageOnTheScreen';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { GestureScrollView } from 'react-native-gesture-handler';

const LoginScreen = () => {
  const navigation = useNavigation();
  const { logo } = useSettingsDetail();
  const { getProfileData } = useUserDetail();

  const [visible, setVisible] = useState(false);

  const deviceType = Platform.OS;
  const { MyNativeModule } = NativeModules;

  // Intro animation
  const intro = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(intro, {
      toValue: 1,
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [intro]);

  const scaleIn = {
    transform: [
      {
        scale: intro.interpolate({
          inputRange: [0, 1],
          outputRange: [0.95, 1],
        }),
      },
    ],
    opacity: intro,
  };

  // Yup validation schema
  const validationSchema = Yup.object().shape({
    mobileNumber: Yup.string()
      .required('Mobile number is required')
      .min(10, 'Must be at least 10 digits'),
    password: Yup.string()
      .required('Password is required')
      .min(6, 'Must be at least 6 characters'),
  });

  const goToNext = useCallback(
    async (token, user, resetForm) => {
      await AsyncStorage.multiSet([
        ['TOKEN', token],
        ['USER', JSON.stringify(user)],
      ]);
      resetForm();
      navigation.reset({
        index: 0,
        routes: [{ name: screenName.tabBar }],
      });
    },
    [navigation],
  );

  // ============================================= Api =============================================== //

  const userLogin = useCallback(
    async (values, resetForm) => {
      setVisible(true);

      const formData = new FormData();
      formData.append('phone', values.mobileNumber);
      formData.append('password', values.password);

      try {
        const response = await apiPost(Api.login, '', formData);
        if (response.status) {
          MyNativeModule.saveUserToken(response?.token);
          addFcmToken(response?.token, response?.user, resetForm);
        } else {
          showMessageonTheScreen(response.message);
        }
      } catch (error) {
        console.log('Login error:', error);
      } finally {
        setVisible(false);
      }
    },
    [addFcmToken],
  );

  const addFcmToken = useCallback(
    async (loginToken, loginUser, resetForm) => {
      if (!global.fcmToken || global.fcmToken.trim() === '') {
        console.log('⚠️ FCM token is null or empty, skipping API call.');
        setVisible(false);
        showMessageonTheScreen(
          'FCM token is not available. Please re open the app.',
        );
        return;
      }

      var formdata = new FormData();
      formdata.append('device_token', global.fcmToken);
      formdata.append(
        'device_type',
        deviceType === 'android' ? 'android' : 'ios',
      );
      console.log('loginToken', loginToken);

      try {
        const response = await apiPost(Api.deviceToken, loginToken, formdata);
        console.log('send fcm token response', response);

        if (response?.status === true) {
          getProfileData(loginToken);
          goToNext(loginToken, loginUser, resetForm);
        } else {
          showMessageonTheScreen(
            response?.message || 'Failed to add FCM token.',
          );
        }
      } catch (error) {
        console.log('Error in add fcm token API:', error);
        showMessageonTheScreen('Network error. Please try again.');
      } finally {
        setVisible(false);
      }
    },
    [goToNext, getProfileData],
  );

  // ============================================= End =============================================== //

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const handleLogin = useCallback((values, { resetForm }) => {
    userLogin(values, resetForm);
  }, []);

  return (
    <TouchableWithoutFeedback onPress={dismissKeyboard}>
      <View style={styles.container}>
        {/* Gradient-like background using blobs */}
        <View style={styles.bg}>
          <View style={[styles.blob, styles.blobPurple]} />
          <View style={[styles.blob, styles.blobBlue]} />
          <View style={[styles.blob, styles.blobPink]} />
        </View>

        {/* <Loader
        visible={visible}
        type="spinner"
        color={Color.White}
        backgroundColor="rgba(0,0,0,0.6)"
      /> */}

        {/* Logo + Title */}
        <Animated.View style={[styles.headerWrap, scaleIn]}>
          <Image source={{ uri: logo }} style={styles.logo} />
          <Text style={styles.brandTitle}>{strings.login}</Text>
          <View style={styles.brandUnderline} />
        </Animated.View>

        {/* Glassy Card */}
        <KeyboardAwareScrollView
          ScrollViewComponent={GestureScrollView}
          keyboardShouldPersistTaps="handled"
          extraKeyboardSpace={0}
        >
          <Animated.View style={[styles.card, scaleIn]}>
            <Formik
              initialValues={{ mobileNumber: '', password: '' }}
              validationSchema={validationSchema}
              onSubmit={handleLogin}
            >
              {({
                handleChange,
                handleSubmit,
                values,
                errors,
                touched,
                handleBlur,
              }) => (
                <>
                  <CustomInputField
                    label={strings.mobileNumber}
                    placeholder={strings.mobileNumber}
                    value={values.mobileNumber}
                    onChangeText={handleChange('mobileNumber')}
                    onBlur={handleBlur('mobileNumber')}
                    keyboardType="number-pad"
                    maxLength={10}
                    touched={touched.mobileNumber}
                    errors={errors.mobileNumber}
                    variant="outlined"
                  />

                  <CustomInputField
                    label={strings.password}
                    placeholder={strings.password}
                    value={values.password}
                    onChangeText={handleChange('password')}
                    onBlur={handleBlur('password')}
                    touched={touched.password}
                    errors={errors.password}
                    secureTextEntry
                    eyeIcon
                    variant="outlined"
                  />

                  {/* Modern Button */}
                  <Pressable
                    onPress={handleSubmit}
                    android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
                    style={styles.prettyButton}
                  >
                    <View style={styles.btnLightA} />
                    <View style={styles.btnLightB} />
                    <Text style={styles.prettyButtonText}>{strings.login}</Text>
                  </Pressable>

                  {/* Sign Up Link */}
                  <View style={styles.signUpRow}>
                    <Text style={styles.muted}>
                      {strings.dont_have_account || "Don't have an account?"}
                    </Text>
                    <Pressable
                      onPress={() => navigation.navigate(screenName.signUp)}
                    >
                      <Text style={styles.linkText}>
                        {strings.sign_up || 'Sign Up'}
                      </Text>
                    </Pressable>
                  </View>
                </>
              )}
            </Formik>
          </Animated.View>
        </KeyboardAwareScrollView>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFF' },

  // background blobs to emulate gradient
  bg: { ...StyleSheet.absoluteFillObject },
  blob: {
    position: 'absolute',
    borderRadius: 9999,
    opacity: 0.6,
  },
  blobPurple: {
    width: width(220),
    height: width(220),
    backgroundColor: 'rgba(123, 97, 255, 0.35)',
    top: -width(60),
    left: -width(40),
  },
  blobBlue: {
    width: width(260),
    height: width(260),
    backgroundColor: 'rgba(54, 162, 235, 0.25)',
    bottom: -width(80),
    right: -width(50),
    opacity: 0.5,
  },
  blobPink: {
    width: width(180),
    height: width(180),
    backgroundColor: 'rgba(255, 99, 132, 0.25)',
    top: height(120),
    left: -width(20),
    opacity: 0.35,
  },

  // header
  headerWrap: {
    alignItems: 'center',
    paddingTop: verticalScale(60),
    paddingBottom: verticalScale(10),
  },
  logo: {
    height: height(90),
    width: width(90),
    resizeMode: 'contain',
    marginBottom: verticalScale(8),
  },
  brandTitle: {
    fontSize: font(26),
    color: Color.Black,
    fontFamily: Font.bold,
    letterSpacing: 0.3,
  },
  brandUnderline: {
    width: width(60),
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginTop: verticalScale(8),
    borderRadius: 2,
  },

  // glassy card
  card: {
    marginTop: verticalScale(14),
    alignSelf: 'center',
    width: '88%',
    borderRadius: radius(18),
    padding: verticalScale(18),
    backgroundColor: Color.White,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
    overflow: 'hidden',
  },

  // button with layered lights
  prettyButton: {
    height: verticalScale(52),
    borderRadius: radius(26),
    backgroundColor: '#2a5bff',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(22),
    overflow: 'hidden',
    shadowColor: '#2a5bff',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  btnLightA: {
    position: 'absolute',
    width: '120%',
    height: '180%',
    top: '-40%',
    left: '-10%',
    backgroundColor: 'rgba(255,255,255,0.20)',
    borderRadius: 9999,
    transform: [{ rotate: '15deg' }],
  },
  btnLightB: {
    position: 'absolute',
    width: '80%',
    height: '160%',
    bottom: '-50%',
    right: '-20%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 9999,
    transform: [{ rotate: '-25deg' }],
  },
  prettyButtonText: {
    color: '#ffffff',
    fontSize: font(17),
    fontFamily: Font.bold,
    letterSpacing: 0.3,
  },

  // sign up row
  signUpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: verticalScale(18),
  },
  muted: { color: Color.Black, fontSize: font(14) },
  linkText: {
    marginLeft: 6,
    color: Color.theme1,
    fontFamily: Font.semiBold,
    fontSize: font(14),
  },
});
