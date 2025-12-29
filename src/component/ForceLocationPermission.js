// import React, { useCallback, useEffect, useRef, useState } from 'react';
// import {
//   AppState,
//   Platform,
//   Modal,
//   Text,
//   View,
//   Button,
//   StyleSheet,
//   NativeModules,
// } from 'react-native';
// import {
//   check,
//   request,
//   openSettings,
//   PERMISSIONS,
//   RESULTS,
// } from 'react-native-permissions';
// import Geolocation from 'react-native-geolocation-service';
// import { font, margin, padding, radius } from './Responsive';
// import Font from './Font';

// const ForceLocationPermission = ({
//   showLocationModal,
//   setShowLocationModal,
//   userType,
// }) => {
//   const [permissionStatus, setPermissionStatus] = useState(null);

//   useEffect(() => {
//     if (userType === 'SALES_PERSON') {
//       checkPermissionStatus();
//     }
//   }, [userType, checkPermissionStatus]);

//   useEffect(() => {
//     if (permissionStatus === RESULTS.GRANTED) {
//       setShowLocationModal(false);
//       Geolocation.getCurrentPosition(
//         pos => console.log('Position:', pos),
//         err => console.log('Geo error:', err),
//       );
//     }
//   }, [permissionStatus, setShowLocationModal]);

//   // 🥇 This listens for app coming to foreground
//   useEffect(() => {
//     const subscription = AppState.addEventListener('change', nextAppState => {
//       if (nextAppState === 'active') {
//         console.log('App is back in foreground, checking permission again...');
//         checkPermissionStatus();
//       }
//     });
//     return () => subscription.remove();
//   }, [checkPermissionStatus]);

//   const checkPermissionStatus = useCallback(async () => {
//     const permission =
//       Platform.OS === 'android'
//         ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
//         : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;

//     const status = await check(permission);
//     if (status === 'granted') {
//       NativeModules.MyNativeModule.startLocationService();
//     }
//     setPermissionStatus(status);
//   }, []);

//   const handleAllowLocation = async () => {
//     const permission =
//       Platform.OS === 'android'
//         ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
//         : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;

//     const result = await request(permission);
//     console.log('Request result:', result);
//     setPermissionStatus(result);
//   };

//   return (
//     <Modal visible={showLocationModal} transparent animationType="slide">
//       <View style={styles.container}>
//         <View style={styles.contentView}>
//           <Text style={styles.text}>
//             This app requires location permission to continue.
//           </Text>

//           {permissionStatus === RESULTS.DENIED && (
//             <Button title="Allow Location" onPress={handleAllowLocation} />
//           )}

//           {permissionStatus === RESULTS.BLOCKED && (
//             <>
//               <Text style={styles.text}>
//                 Permission is blocked. Please open Settings to enable location.
//               </Text>
//               <Button title="Open Settings" onPress={() => openSettings()} />
//             </>
//           )}
//         </View>
//       </View>
//     </Modal>
//   );
// };

// export default ForceLocationPermission;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: 'rgba(0,0,0,0.8)',
//   },
//   contentView: {
//     width: '80%',
//     backgroundColor: 'white',
//     padding: padding(20),
//     borderRadius: radius(10),
//   },
//   text: {
//     fontSize: font(18),
//     marginBottom: margin(15),
//     textAlign: 'center',
//     fontFamily: Font.semiBold,
//   },
// });

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  Platform,
  Modal,
  Text,
  View,
  StyleSheet,
  Pressable,
  Animated,
  Easing,
  NativeModules,
} from 'react-native';
import {
  check,
  request,
  openSettings,
  PERMISSIONS,
  RESULTS,
} from 'react-native-permissions';
import Geolocation from 'react-native-geolocation-service';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient'; // optional but recommended
import { font, margin, padding, radius } from './Responsive';
import Font from './Font';
import Color from './Color';

const ForceLocationPermission = ({
  showLocationModal,
  setShowLocationModal,
  userType,
}) => {
  const [permissionStatus, setPermissionStatus] = useState(null);

  // pulsing for the icon halo
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1100,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1100,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [pulse]);

  // permission check
  const checkPermissionStatus = useCallback(async () => {
    const permission =
      Platform.OS === 'android'
        ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
        : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;

    const status = await check(permission);
    if (status === RESULTS.GRANTED) {
      try {
        NativeModules?.MyNativeModule?.startLocationService?.();
      } catch (_) {}
    }
    setPermissionStatus(status);
  }, []);

  useEffect(() => {
    if (userType === 'SALES_PERSON') {
      checkPermissionStatus();
    }
  }, [userType, checkPermissionStatus]);

  useEffect(() => {
    if (permissionStatus === RESULTS.GRANTED) {
      setShowLocationModal(false);
      Geolocation.getCurrentPosition(
        pos => console.log('Position:', pos),
        err => console.log('Geo error:', err),
      );
    }
  }, [permissionStatus, setShowLocationModal]);

  // re-check when returning from settings
  useEffect(() => {
    const sub = AppState.addEventListener('change', s => {
      if (s === 'active') {
        checkPermissionStatus();
      }
    });
    return () => sub.remove();
  }, [checkPermissionStatus]);

  const handleAllowLocation = async () => {
    const permission =
      Platform.OS === 'android'
        ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
        : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;

    const result = await request(permission);
    setPermissionStatus(result);
  };

  const showAllowBtn =
    permissionStatus === RESULTS.DENIED || permissionStatus === RESULTS.LIMITED;
  const showSettingsBtn = permissionStatus === RESULTS.BLOCKED;

  // animated styles
  const haloScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.25],
  });
  const haloOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.25, 0.05],
  });

  return (
    <Modal
      visible={!!showLocationModal}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* Icon + halo */}
          <View style={styles.iconWrap}>
            <Animated.View
              style={[
                styles.halo,
                {
                  transform: [{ scale: haloScale }],
                  opacity: haloOpacity,
                },
              ]}
            />
            {/* Gradient ring */}
            <LinearGradient
              colors={['#4f46e5', '#06b6d4']}
              angle={135}
              useAngle
              style={styles.iconCircle}
            >
              <Ionicons name="location" size={28} color="#FFFFFF" />
            </LinearGradient>
          </View>

          {/* Title & copy */}
          <Text style={styles.title}>Enable location to continue</Text>
          <Text style={styles.subtitle}>
            We use your location{' '}
            {userType === 'SALES_PERSON'
              ? 'to verify visits and optimize your route'
              : 'to improve recommendations and delivery options'}
            .
          </Text>

          {/* Buttons */}
          <View style={styles.actions}>
            {showAllowBtn && (
              <Pressable
                onPress={handleAllowLocation}
                android_ripple={{ color: 'rgba(255,255,255,0.15)' }}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && { transform: [{ scale: 0.985 }] },
                ]}
              >
                <LinearGradient
                  colors={['#4f46e5', '#06b6d4']}
                  angle={135}
                  useAngle
                  style={styles.primaryBtnInner}
                >
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={18}
                    color="#fff"
                  />
                  <Text style={styles.primaryBtnText}>Allow Location</Text>
                </LinearGradient>
              </Pressable>
            )}
            {showSettingsBtn && (
              <Pressable
                onPress={openSettings}
                android_ripple={{ color: 'rgba(99,102,241,0.12)' }}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  pressed && { opacity: 0.95 },
                ]}
              >
                <Ionicons name="settings-outline" size={18} color="#4f46e5" />
                <Text style={styles.secondaryBtnText}>Open Settings</Text>
              </Pressable>
            )}
            Optional: dismiss/skip (if you want to allow closing)
            {/* <Pressable
              onPress={() => setShowLocationModal(false)}
              hitSlop={8}
              style={({ pressed }) => [
                styles.linkBtn,
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={styles.linkBtnText}>Not now</Text>
            </Pressable> */}
          </View>

          {/* Footnote / trust */}
          <View style={styles.footnoteWrap}>
            <Ionicons name="lock-closed-outline" size={14} color="#6b7280" />
            <Text style={styles.footnoteText}>
              You can change this anytime in Settings.
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ForceLocationPermission;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.72)', // slate-900/70
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
  },
  card: {
    width: '100%',
    borderRadius: radius(18),
    padding: padding(20),
    backgroundColor: '#0b1220', // near-black for modern look (works in both modes)
    // soft inner container
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.08)',
    // shadow
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.35,
        shadowRadius: 24,
        shadowOffset: { width: 0, height: 16 },
      },
      android: {
        elevation: 12,
      },
    }),
  },
  iconWrap: {
    alignSelf: 'center',
    marginBottom: margin(10),
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#22d3ee', // cyan-400
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    // subtle border
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  title: {
    fontSize: font(20),
    lineHeight: font(28),
    textAlign: 'center',
    color: '#FFFFFF',
    fontFamily: Font.bold,
    marginTop: margin(6),
  },
  subtitle: {
    fontSize: font(14),
    lineHeight: font(20),
    textAlign: 'center',
    color: 'rgba(255,255,255,0.7)',
    fontFamily: Font.regular,
    marginTop: margin(6),
  },
  actions: {
    marginTop: margin(16),
    alignItems: 'center',
  },
  primaryBtn: {
    borderRadius: radius(12),
    overflow: 'hidden',
    width: '100%',
  },
  primaryBtnInner: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: radius(12),
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontFamily: Font.semiBold,
    fontSize: font(15),
  },
  secondaryBtn: {
    marginTop: margin(10),
    borderRadius: radius(12),
    borderWidth: 1.5,
    borderColor: 'rgba(99,102,241,0.45)', // indigo-ish
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  secondaryBtnText: {
    color: Color.white,
    fontFamily: Font.semiBold,
    fontSize: font(15),
  },
  linkBtn: {
    paddingVertical: 10,
  },
  linkBtnText: {
    color: 'rgba(255,255,255,0.7)',
    fontFamily: Font.semiBold,
    fontSize: font(13),
    textDecorationLine: 'underline',
  },
  footnoteWrap: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: margin(14),
  },
  footnoteText: {
    color: '#6b7280',
    fontFamily: Font.regular,
    fontSize: font(12),
  },
});
