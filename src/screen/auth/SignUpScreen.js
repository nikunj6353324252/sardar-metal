// import {
//   Image,
//   Pressable,
//   ScrollView,
//   StyleSheet,
//   Text,
//   View,
// } from 'react-native';
// import React, { useCallback, useState } from 'react';
// import Font from '../../component/Font';
// import Color from '../../component/Color';
// import {
//   font,
//   height,
//   margin,
//   radius,
//   verticalScale,
//   width,
// } from '../../component/Responsive';
// import CustomInputField from '../../custome/CustomeInputField';
// import CustomeButton from '../../custome/CustomeButton';
// import { strings } from '../../language/strings';
// import { Formik } from 'formik';
// import * as Yup from 'yup';
// import { screenName } from '../../component/NavigationKey';
// import { useNavigation } from '@react-navigation/native';
// import { useSettingsDetail } from '../../context/MobileSettingContext';
// import Loader from '../../component/DynemicLoader';
// import Api from '../../api/EndPoint';
// import showMessageonTheScreen from '../../component/ShowMessageOnTheScreen';
// import { apiPost } from '../../api/ApiService';

// const SignUpScreen = () => {
//   const navigation = useNavigation();

//   const [visible, setVisible] = useState(false);

//   const { logo } = useSettingsDetail();

//   const validationSchema = Yup.object().shape({
//     phone: Yup.string()
//       .required(strings.phone_required || 'Phone number is required')
//       .min(10, strings.phone_min_length || 'Must be at least 10 digits')
//       .matches(
//         /^[0-9]+$/,
//         strings.phone_invalid || 'Phone number must contain only digits',
//       ),

//     shopName: Yup.string()
//       .required(strings.shop_name_required || 'Shop name is required')
//       .min(
//         2,
//         strings.shop_name_min_length ||
//           'Shop name must be at least 2 characters',
//       ),

//     password: Yup.string()
//       .required('Password is required')
//       .min(6, 'Must be at least 6 characters'),
//   });

//   // ============================================= Api =============================================== //

//   const userSignUp = useCallback(
//     async values => {
//       setVisible(true);

//       const formData = new FormData();
//       formData.append('shop_name', values.shopName);
//       formData.append('phone', values.phone);
//       formData.append('password', values.password);

//       try {
//         const response = await apiPost(Api.signUp, '', formData);

//         if (response.status) {
//           navigation.navigate(screenName.login);
//         } else {
//           showMessageonTheScreen(response?.message);
//         }
//       } catch (error) {
//         console.log('error in signUp api', error);
//       } finally {
//         setVisible(false);
//       }
//     },
//     [navigation],
//   );

//   // ============================================= End =============================================== //

//   const handleSignUp = values => {
//     console.log('Signing up with:', values);
//     userSignUp(values);
//   };

//   return (
//     <View style={styles.container}>
//       <Loader
//         visible={visible}
//         type="spinner"
//         color={Color.Black}
//         backgroundColor="rgba(0,0,0,0.8)"
//       />
//       <Image source={{ uri: logo }} style={styles.logo} />
//       <Text style={styles.title}>{strings.sign_up}</Text>

//       <Formik
//         initialValues={{
//           phone: '',
//           shopName: '',
//           password: '',
//         }}
//         validationSchema={validationSchema}
//         onSubmit={handleSignUp}
//       >
//         {({
//           handleChange,
//           handleSubmit,
//           values,
//           errors,
//           touched,
//           handleBlur,
//         }) => (
//           <View
//             style={styles.formContainer}
//             showsVerticalScrollIndicator={false}
//           >
//             <CustomInputField
//               label={`${strings.shop_name} *`}
//               placeholder={strings.shop_name_placeholder || strings.shop_name}
//               value={values.shopName}
//               onChangeText={handleChange('shopName')}
//               onBlur={handleBlur('shopName')}
//               touched={touched.shopName}
//               errors={errors.shopName}
//               variant="outlined"
//               autoCapitalize="words"
//             />

//             <CustomInputField
//               label={`${strings.phone} *`}
//               placeholder={strings.phone_placeholder || strings.phone}
//               value={values.phone}
//               onChangeText={handleChange('phone')}
//               onBlur={handleBlur('phone')}
//               keyboardType="phone-pad"
//               maxLength={10}
//               touched={touched.phone}
//               errors={errors.phone}
//               variant="outlined"
//             />

//             <CustomInputField
//               label={`${strings.password} *`}
//               placeholder={strings.password_placeholder || strings.password}
//               value={values.password}
//               onChangeText={handleChange('password')}
//               onBlur={handleBlur('password')}
//               touched={touched.password}
//               errors={errors.password}
//               secureTextEntry
//               eyeIcon
//               variant="outlined"
//             />

//             <CustomeButton
//               title={strings.sign_up}
//               buttonWidth={'100%'}
//               buttonHeight={height(50)}
//               buttonColor={Color.theme1}
//               fontSize={font(20)}
//               fontFamily={Font.bold}
//               fontColor={Color.White}
//               borderRadius={radius(10)}
//               marginTop={verticalScale(20)}
//               onPress={handleSubmit}
//             />

//             <View style={styles.signUpView}>
//               <Text style={styles.text}>{strings.already_have_account}</Text>
//               <Pressable onPress={() => navigation.navigate(screenName.login)}>
//                 <Text style={styles.linkText}>{strings.login}</Text>
//               </Pressable>
//             </View>
//           </View>
//         )}
//       </Formik>
//     </View>
//   );
// };

// export default SignUpScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     margin: margin(15),
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   logo: {
//     height: height(150),
//     width: width(150),
//     resizeMode: 'contain',
//     alignSelf: 'center',
//   },
//   title: {
//     fontSize: font(25),
//     color: Color.Black,
//     fontFamily: Font.bold,
//     textAlign: 'center',
//     marginBottom: margin(20),
//   },
//   subTitle: {
//     fontSize: font(20),
//     color: Color.Black,
//     fontFamily: Font.bold,
//     marginVertical: margin(15),
//     marginTop: margin(20),
//   },
//   formContainer: {
//     width: '100%',
//   },
//   signUpView: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     marginTop: margin(25),
//     marginBottom: margin(10),
//   },
//   text: {
//     fontSize: font(15),
//     color: Color.Grey,
//   },
//   linkText: {
//     fontSize: font(15),
//     color: Color.theme1,
//     marginLeft: margin(5),
//   },
// });

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  Animated,
  Easing,
  TouchableWithoutFeedback,
  Keyboard,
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
import Api from '../../api/EndPoint';
import showMessageonTheScreen from '../../component/ShowMessageOnTheScreen';
import { apiPost } from '../../api/ApiService';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { GestureScrollView } from 'react-native-gesture-handler';

const SignUpScreen = () => {
  const navigation = useNavigation();
  const { logo } = useSettingsDetail();

  const [visible, setVisible] = useState(false);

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

  const validationSchema = Yup.object().shape({
    phone: Yup.string()
      .required(strings.phone_required || 'Phone number is required')
      .min(10, strings.phone_min_length || 'Must be at least 10 digits')
      .matches(/^[0-9]+$/, strings.phone_invalid || 'Only digits allowed'),
    shopName: Yup.string()
      .required(strings.shop_name_required || 'Shop name is required')
      .min(
        2,
        strings.shop_name_min_length ||
          'Shop name must be at least 2 characters',
      ),
    password: Yup.string()
      .required('Password is required')
      .min(6, 'Must be at least 6 characters'),
  });

  const userSignUp = useCallback(
    async values => {
      setVisible(true);
      const formData = new FormData();
      formData.append('shop_name', values.shopName);
      formData.append('phone', values.phone);
      formData.append('password', values.password);

      console.log('formData', formData);
      console.log('api url', Api.signUp);

      try {
        const response = await apiPost(Api.signUp, '', formData);
        console.log('response', response);
        if (response.status) {
          navigation.navigate(screenName.login);
        } else {
          showMessageonTheScreen(response?.message);
        }
      } catch (error) {
        console.log('error in signUp api', error);
      } finally {
        setVisible(false);
      }
    },
    [navigation],
  );

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  return (
    <TouchableWithoutFeedback onPress={dismissKeyboard}>
      <View style={styles.container}>
        {/* gradient-like background with blobs */}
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

        {/* logo + title */}
        <Animated.View style={[styles.headerWrap, scaleIn]}>
          <Image source={{ uri: logo }} style={styles.logo} />
          <Text style={styles.brandTitle}>{strings.sign_up}</Text>
          <View style={styles.brandUnderline} />
        </Animated.View>

        {/* form card */}
        <KeyboardAwareScrollView
          ScrollViewComponent={GestureScrollView}
          keyboardShouldPersistTaps="handled"
          extraKeyboardSpace={0}
        >
          <Animated.View style={[styles.card, scaleIn]}>
            <Formik
              initialValues={{ phone: '', shopName: '', password: '' }}
              validationSchema={validationSchema}
              onSubmit={userSignUp}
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
                    label={`${strings.shop_name} *`}
                    // labelColor={Color.White}
                    placeholder={
                      strings.shop_name_placeholder || strings.shop_name
                    }
                    value={values.shopName}
                    onChangeText={handleChange('shopName')}
                    onBlur={handleBlur('shopName')}
                    touched={touched.shopName}
                    errors={errors.shopName}
                    variant="outlined"
                    autoCapitalize="words"
                  />

                  <CustomInputField
                    label={`${strings.phone} *`}
                    // labelColor={Color.White}
                    placeholder={strings.phone_placeholder || strings.phone}
                    value={values.phone}
                    onChangeText={handleChange('phone')}
                    onBlur={handleBlur('phone')}
                    keyboardType="phone-pad"
                    maxLength={10}
                    touched={touched.phone}
                    errors={errors.phone}
                    variant="outlined"
                  />

                  <CustomInputField
                    label={`${strings.password} *`}
                    // labelColor={Color.White}
                    placeholder={
                      strings.password_placeholder || strings.password
                    }
                    value={values.password}
                    onChangeText={handleChange('password')}
                    onBlur={handleBlur('password')}
                    touched={touched.password}
                    errors={errors.password}
                    secureTextEntry
                    eyeIcon
                    // iconColor={Color.White}
                    variant="outlined"
                  />

                  {/* modern button */}
                  <Pressable
                    onPress={handleSubmit}
                    android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
                    style={styles.prettyButton}
                  >
                    <View style={styles.btnLightA} />
                    <View style={styles.btnLightB} />
                    <Text style={styles.prettyButtonText}>
                      {strings.sign_up}
                    </Text>
                  </Pressable>

                  {/* footer link */}
                  <View style={styles.signUpRow}>
                    <Text style={styles.muted}>
                      {strings.already_have_account}
                    </Text>
                    <Pressable
                      onPress={() => navigation.navigate(screenName.login)}
                    >
                      <Text style={styles.linkText}>{strings.login}</Text>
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

export default SignUpScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFF' },

  // blobs for gradient feel
  bg: { ...StyleSheet.absoluteFillObject },
  blob: { position: 'absolute', borderRadius: 9999, opacity: 0.6 },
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

  // card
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

  // button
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

  // footer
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
