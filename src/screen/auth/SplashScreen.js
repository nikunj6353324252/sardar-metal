// // import {
// //   ImageBackground,
// //   NativeModules,
// //   Platform,
// //   StyleSheet,
// // } from 'react-native';
// // import React, { useCallback, useEffect, useState } from 'react';
// // import { screenName } from '../../component/NavigationKey';
// // import { useNavigation } from '@react-navigation/native';
// // import Api from '../../api/EndPoint';
// // import { apiGet } from '../../api/ApiService';
// // import AsyncStorage from '@react-native-async-storage/async-storage';
// // import { useUserDetail } from '../../context/UserContext';

// // const SplashScreen = () => {
// //   const navigation = useNavigation();
// //   const [splashImage, setSplashImage] = useState('');
// //   const { token, userType } = useUserDetail();

// //   useEffect(() => {
// //     if (token) {
// //       //   if (userType) {
// //       //     saveSalesPersonPrefs(userType, token);
// //       //   }
// //       getMobileSetting(token);
// //     } else {
// //       getMobileSetting('');
// //     }
// //   }, [navigation, getMobileSetting, token, userType]);

// //   // ========================================= Api ======================================== //

// //   const getMobileSetting = useCallback(
// //     async token => {
// //       try {
// //         const response = await apiGet(Api.mobileSettings, token);
// //         setSplashImage(response?.data?.splash_background);
// //         if (response) {
// //           checkLogin();
// //         }
// //       } catch (error) {
// //         console.log('error in get mobile setting api', error);
// //       }
// //     },
// //     [checkLogin],
// //   );

// //   const checkLogin = useCallback(async () => {
// //     const token = await AsyncStorage.getItem('TOKEN');
// //     setTimeout(() => {
// //       navigation.reset({
// //         index: 0,
// //         routes: [{ name: token ? screenName.tabBar : screenName.login }],
// //       });
// //     }, 2000);
// //   }, [navigation]);

// //   return (
// //     <ImageBackground source={{ uri: splashImage }} style={styles.splash} />
// //   );
// // };

// // export default SplashScreen;

// // const styles = StyleSheet.create({ splash: { flex: 1 } });

// // SplashScreen.js
// import React, { useCallback, useEffect, useRef, useState } from 'react';
// import { ImageBackground, StyleSheet, Animated, Easing } from 'react-native';
// import { useNavigation } from '@react-navigation/native';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// import { screenName } from '../../component/NavigationKey';
// import Api from '../../api/EndPoint';
// import { apiGet } from '../../api/ApiService';
// import { useUserDetail } from '../../context/UserContext';

// const AnimatedImageBackground =
//   Animated.createAnimatedComponent(ImageBackground);

// const SplashScreen = () => {
//   const navigation = useNavigation();
//   const { token } = useUserDetail();

//   const [splashImage, setSplashImage] = useState('');
//   const [imgLoaded, setImgLoaded] = useState(false);

//   // animation values
//   const opacity = useRef(new Animated.Value(0)).current;
//   const scale = useRef(new Animated.Value(1.04)).current; // slight zoom-in start

//   useEffect(() => {
//     let isActive = true;

//     (async () => {
//       try {
//         const localToken = await AsyncStorage.getItem('TOKEN');
//         const authToken = token ?? localToken ?? '';
//         if (!isActive) return;
//         await getMobileSetting(authToken);
//       } catch (e) {
//         checkLogin();
//       }
//     })();

//     return () => {
//       isActive = false;
//     };
//   }, []);

//   // ========================================= Api ======================================== //

//   const checkLogin = useCallback(async () => {
//     const localToken = await AsyncStorage.getItem('TOKEN');
//     setTimeout(() => {
//       navigation.reset({
//         index: 0,
//         routes: [{ name: localToken ? screenName.tabBar : screenName.login }],
//       });
//     }, 2000);
//   }, [navigation]);

//   const getMobileSetting = useCallback(
//     async authToken => {
//       try {
//         const response = await apiGet(Api.mobileSettings, authToken);
//         const url = response?.data?.splash_background || '';
//         setSplashImage(url);
//         if (response) {
//           checkLogin();
//         }
//       } catch (error) {
//         // console.log('error in get mobile setting api', error);
//         checkLogin();
//       }
//     },
//     [checkLogin],
//   );

//   // run animation once the image is loaded (or instantly if empty)
//   useEffect(() => {
//     if (!splashImage || imgLoaded) {
//       Animated.parallel([
//         Animated.timing(opacity, {
//           toValue: 1,
//           duration: 500,
//           easing: Easing.out(Easing.cubic),
//           useNativeDriver: true,
//         }),
//         Animated.timing(scale, {
//           toValue: 1.3, // gentle Ken-Burns zoom
//           duration: 1000,
//           easing: Easing.inOut(Easing.quad),
//           useNativeDriver: true,
//         }),
//       ]).start();
//     }
//   }, [splashImage, imgLoaded, opacity, scale]);

//   return (
//     <AnimatedImageBackground
//       source={splashImage ? { uri: splashImage } : null}
//       style={[
//         styles.splash,
//         {
//           opacity,
//           transform: [{ scale }],
//         },
//       ]}
//       resizeMode="cover"
//       onLoadEnd={() => setImgLoaded(true)}
//     />
//   );
// };

// export default SplashScreen;

// const styles = StyleSheet.create({
//   splash: {
//     flex: 1,
//     backgroundColor: '#000',
//   },
// });

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  StyleSheet,
  Animated,
  Easing,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

import { useUserDetail } from '../../context/UserContext';
import { screenName } from '../../component/NavigationKey';
import Api from '../../api/EndPoint';
import { apiGet } from '../../api/ApiService';
import Color from '../../component/Color';
import Font from '../../component/Font';
import { width, height, verticalScale, font } from '../../component/Responsive';
import { useSettingsDetail } from '../../context/MobileSettingContext';

const AnimatedImageBackground =
  Animated.createAnimatedComponent(ImageBackground);

const MIN_SPLASH_TIME = 2000; // ensures the splash doesn't insta-skip

const SplashScreen = () => {
  const navigation = useNavigation();
  const { token } = useUserDetail();
  const { logo } = useSettingsDetail() || {};

  // UI state
  const [splashImage, setSplashImage] = useState('');
  const [imgLoaded, setImgLoaded] = useState(false);

  // animations
  const bgOpacity = useRef(new Animated.Value(0)).current;
  const bgScale = useRef(new Animated.Value(1.06)).current; // ken-burns start
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoTranslate = useRef(new Animated.Value(12)).current; // slide up
  const bar = useRef(new Animated.Value(0)).current;

  // kickoff: fetch settings, then route
  useEffect(() => {
    let isActive = true;
    const startedAt = Date.now();

    (async () => {
      try {
        const localToken = await AsyncStorage.getItem('TOKEN');
        const authToken = token ?? localToken ?? '';
        if (!isActive) return;

        await getMobileSetting(authToken);
      } catch (e) {
        // ignore and proceed
      } finally {
        // honor minimum splash time
        const elapsed = Date.now() - startedAt;
        const wait = Math.max(0, MIN_SPLASH_TIME - elapsed);
        setTimeout(() => {
          routeNext();
        }, wait);
      }
    })();

    return () => {
      isActive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const routeNext = useCallback(async () => {
    const localToken = await AsyncStorage.getItem('TOKEN');
    navigation.reset({
      index: 0,
      routes: [{ name: localToken ? screenName.tabBar : screenName.login }],
    });
  }, [navigation]);

  const getMobileSetting = useCallback(async authToken => {
    try {
      const res = await apiGet(Api.mobileSettings, authToken);
      const url = res?.data?.splash_background || '';
      setSplashImage(url);
    } catch (e) {
      // keep fallback bg
    }
  }, []);

  // animate background (image or fallback) + logo + progress
  useEffect(() => {
    // background reveal + ken burns
    Animated.parallel([
      Animated.timing(bgOpacity, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(bgScale, {
        toValue: 1.16,
        duration: 1200,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();

    // logo/title entrance
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 600,
        delay: 150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(logoTranslate, {
        toValue: 0,
        duration: 600,
        delay: 150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      // progress bar fill once
      Animated.timing(bar, {
        toValue: 1,
        duration: 900,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  }, [bgOpacity, bgScale, logoOpacity, logoTranslate, bar]);

  // progress bar width style
  const barWidth = bar.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const BackgroundLayer = (
    <>
      {/* Fallback pastel blobs (show even if image is present for depth) */}
      <View style={styles.blobContainer} pointerEvents="none">
        <View style={[styles.blob, styles.blobPurple]} />
        <View style={[styles.blob, styles.blobPink]} />
        <View style={[styles.blob, styles.blobBlue]} />
      </View>

      {/* Remote splash image if available */}
      {/* <AnimatedImageBackground
        source={splashImage ? { uri: splashImage } : undefined}
        style={[
          styles.bgImage,
          { opacity: bgOpacity, transform: [{ scale: bgScale }] },
        ]}
        resizeMode="cover"
        onLoadEnd={() => setImgLoaded(true)}
      >
        <View style={styles.scrim} />
      </AnimatedImageBackground> */}
    </>
  );

  return (
    <View style={styles.root}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />

      {/* BACKGROUND */}
      {BackgroundLayer}

      {/* FOREGROUND CONTENT */}
      <View style={styles.center}>
        <Animated.View
          style={{
            alignItems: 'center',
            opacity: logoOpacity,
            transform: [{ translateY: logoTranslate }],
          }}
        >
          {!!logo && <Image source={{ uri: logo }} style={styles.logo} />}
          <Text style={styles.title}>Welcome</Text>
          <Text style={styles.subtitle}>We’re getting things ready…</Text>

          {/* progress */}
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: barWidth }]} />
          </View>
        </Animated.View>
      </View>

      {/* bottom watermark / brand line (optional) */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          © {new Date().getFullYear()} Sardar Metal
        </Text>
      </View>
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFF' },

  // Pastel blobs (light + soft so text stays readable)
  blobContainer: { ...StyleSheet.absoluteFillObject },
  blob: {
    position: 'absolute',
    borderRadius: 9999,
    opacity: 0.28,
  },
  blobPurple: {
    width: width(240),
    height: width(240),
    top: -width(60),
    left: -width(40),
    backgroundColor: 'rgb(123, 97, 255)',
  },
  blobPink: {
    width: width(200),
    height: width(200),
    top: height(160),
    left: -width(60),
    backgroundColor: 'rgb(255, 120, 160)',
  },
  blobBlue: {
    width: width(300),
    height: width(300),
    bottom: -width(120),
    right: -width(90),
    backgroundColor: 'rgb(95, 165, 255)',
  },

  // Image layer + scrim
  bgImage: {
    ...StyleSheet.absoluteFillObject,
  },
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.55)', // keeps content readable on any image
  },

  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: height(40),
  },

  logo: {
    width: width(125),
    height: width(125),
    resizeMode: 'contain',
    marginBottom: verticalScale(10),
  },

  title: {
    fontSize: font(26),
    fontFamily: Font?.bold || 'System',
    color: '#0F172A',
    letterSpacing: 0.2,
  },
  subtitle: {
    marginTop: verticalScale(6),
    fontSize: font(14),
    color: 'rgba(2, 6, 23, 0.6)',
  },

  progressTrack: {
    marginTop: verticalScale(18),
    width: width(220),
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(2,6,23,0.08)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 999,
  },

  footer: {
    position: 'absolute',
    bottom: verticalScale(18),
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  footerText: {
    fontSize: font(12),
    color: 'rgba(2,6,23,0.45)',
  },
});
