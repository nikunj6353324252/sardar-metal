// import React, { useEffect, useState } from 'react';
// import {
//   Alert,
//   Linking,
//   Pressable,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import {
//   Camera,
//   useCameraDevice,
//   useCameraPermission,
//   useCodeScanner,
// } from 'react-native-vision-camera';
// import Ionicons from 'react-native-vector-icons/Ionicons';
// import { useIsFocused } from '@react-navigation/native';

// import { strings } from '../../language/strings';
// import {
//   moderateScale,
//   scale,
//   verticalScale,
// } from '../../component/Responsive';
// import Font from '../../component/Font';
// import Color from '../../component/Color';

// const Scanner = props => {
//   const isFocused = useIsFocused();
//   const device = useCameraDevice('back');

//   // VisionCamera hook – much simpler permission handling
//   const { hasPermission, requestPermission } = useCameraPermission();

//   const [showPermissionMessage, setShowPermissionMessage] = useState(false);
//   const [cameraKey, setCameraKey] = useState(0);
//   const [isScanning, setIsScanning] = useState(true);

//   // Ask for permission on mount / when screen focused
//   useEffect(() => {
//     if (isFocused && !hasPermission) {
//       requestPermission();
//     }
//   }, [isFocused, hasPermission, requestPermission]);

//   // Small delay before showing permission message
//   useEffect(() => {
//     if (isFocused) {
//       setCameraKey(prev => prev + 1);
//       const t = setTimeout(() => setShowPermissionMessage(true), 1500);
//       return () => clearTimeout(t);
//     }
//   }, [isFocused]);

//   const openAppSettings = () => {
//     Linking.openSettings().catch(() => {
//       Alert.alert(
//         'Error',
//         'Unable to open settings. Please open them manually.',
//       );
//     });
//   };

//   const showPermissionDeniedAlert = () => {
//     Alert.alert(
//       'Camera Permission Required',
//       'Camera access is required to scan codes. Please enable it in your device settings.',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         { text: 'Open Settings', onPress: openAppSettings },
//       ],
//     );
//   };

//   const handleSetPermission = async () => {
//     const granted = await requestPermission();
//     // In newer versions, requestPermission() returns a boolean
//     if (!granted) {
//       showPermissionDeniedAlert();
//     }
//   };

//   // QR + Barcodes
//   const codeScanner = useCodeScanner({
//     codeTypes: ['qr', 'ean-13', 'ean-8', 'code-128', 'code-39', 'upc-e'],
//     onCodeScanned: codes => {
//       if (!isScanning || !codes?.length) return;

//       const value = codes[0]?.value;
//       if (!value) return;

//       setIsScanning(false); // stop rapid re-scans

//       console.log('Scanned code:', value);

//       // If you want to bubble this up:
//       if (props.onRead) {
//         props.onRead(value);
//       } else {
//         console.log('value', value);
//         Alert.alert('Scanned', value, [
//           {
//             text: 'OK',
//             onPress: () => setIsScanning(true),
//           },
//         ]);
//       }
//     },
//   });

//   // Show permission UI if needed
//   if (showPermissionMessage && (!hasPermission || device == null)) {
//     return (
//       <View style={[styles.page2, { backgroundColor: Color.White }]}>
//         <Text style={{ marginHorizontal: scale(30), padding: scale(10) }}>
//           Camera permission is not given, please click below to allow camera
//           access.
//         </Text>

//         <Pressable
//           onPress={handleSetPermission}
//           android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
//           style={styles.prettyButton}
//         >
//           <View style={styles.btnLightA} />
//           <View style={styles.btnLightB} />
//           <Text style={styles.prettyButtonText}>{strings.setPermission}</Text>
//         </Pressable>
//       </View>
//     );
//   }

//   // Don’t render Camera until we have a device & permission
//   if (!hasPermission || device == null) {
//     return null;
//   }

//   return (
//     <View style={styles.page2}>
//       <Camera
//         key={cameraKey}
//         style={StyleSheet.absoluteFill}
//         device={device}
//         isActive={isFocused} // pause when screen is not focused
//         codeScanner={codeScanner}
//         frameProcessorFps={5}
//       />

//       <View style={styles.backHeader}>
//         <TouchableOpacity
//           style={{ padding: 10 }}
//           onPress={() => {
//             // Better: actually go back instead of just alert
//             if (props.navigation?.goBack) {
//               props.navigation.goBack();
//             } else {
//               Alert.alert(
//                 'Warning',
//                 'Camera will remain active. Close the app to stop it.',
//                 [{ text: 'OK' }],
//               );
//             }
//           }}
//         >
//           <Ionicons name={'arrow-back-outline'} size={25} color={'snow'} />
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// };

// export default Scanner;

// const styles = StyleSheet.create({
//   page2: {
//     flex: 1,
//     position: 'absolute',
//     top: 0,
//     height: '100%',
//     width: '100%',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   backHeader: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     padding: '2%',
//     height: '5%',
//     width: '100%',
//     alignItems: 'flex-start',
//     justifyContent: 'center',
//   },
//   footer: {
//     backgroundColor: '#00000090',
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0,
//     padding: '10%',
//     height: '20%',
//     width: '100%',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   permissionBtn: {
//     width: scale(150),
//   },
//   prettyButton: {
//     height: verticalScale(52),
//     width: scale(250),
//     borderRadius: scale(26),
//     backgroundColor: '#2a5bff',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginTop: verticalScale(22),
//     overflow: 'hidden',
//     shadowColor: '#2a5bff',
//     shadowOpacity: 0.5,
//     shadowRadius: 10,
//     shadowOffset: { width: 0, height: 6 },
//     elevation: 6,
//   },
//   btnLightA: {
//     position: 'absolute',
//     width: '120%',
//     height: '180%',
//     top: '-40%',
//     left: '-10%',
//     backgroundColor: 'rgba(255,255,255,0.20)',
//     borderRadius: 9999,
//     transform: [{ rotate: '15deg' }],
//   },
//   btnLightB: {
//     position: 'absolute',
//     width: '80%',
//     height: '160%',
//     bottom: '-50%',
//     right: '-20%',
//     backgroundColor: 'rgba(255,255,255,0.08)',
//     borderRadius: 9999,
//     transform: [{ rotate: '-25deg' }],
//   },
//   prettyButtonText: {
//     color: '#ffffff',
//     fontSize: moderateScale(17),
//     fontFamily: Font.bold,
//     letterSpacing: 0.3,
//   },
// });

import React, { useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useIsFocused, useNavigation } from '@react-navigation/native';

import { strings } from '../../language/strings';
import {
  moderateScale,
  scale,
  verticalScale,
} from '../../component/Responsive';
import Font from '../../component/Font';
import Color from '../../component/Color';
import { screenName } from '../../component/NavigationKey';
import { useSettingsDetail } from '../../context/MobileSettingContext';

const Scanner = props => {
  const isFocused = useIsFocused();
  const navigation = useNavigation(); // 👈 get navigation
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();

  const [showPermissionMessage, setShowPermissionMessage] = useState(false);
  const [cameraKey, setCameraKey] = useState(0);
  const [isScanning, setIsScanning] = useState(true);
  const { setScannerActive, setProductDetailActive, setOrderDetailActive } =
    useSettingsDetail();

  useEffect(() => {
    if (isFocused && !hasPermission) {
      requestPermission();
    }
    setProductDetailActive(false);
    setScannerActive(true);
    setOrderDetailActive(false);
  }, [
    isFocused,
    hasPermission,
    requestPermission,
    setScannerActive,
    setOrderDetailActive,
    setProductDetailActive,
  ]);

  useEffect(() => {
    if (isFocused) {
      setCameraKey(prev => prev + 1);
      const t = setTimeout(() => setShowPermissionMessage(true), 1500);
      return () => clearTimeout(t);
    }
  }, [isFocused]);

  const openAppSettings = () => {
    Linking.openSettings().catch(() => {
      Alert.alert(
        'Error',
        'Unable to open settings. Please open them manually.',
      );
    });
  };

  const showPermissionDeniedAlert = () => {
    Alert.alert(
      'Camera Permission Required',
      'Camera access is required to scan codes. Please enable it in your device settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: openAppSettings },
      ],
    );
  };

  const handleSetPermission = async () => {
    const granted = await requestPermission();
    if (!granted) showPermissionDeniedAlert();
  };

  const handleScannedValue = value => {
    const match = value.match(/product\/(\d+)/i);
    const productId = match ? match[1] : value;

    navigation.navigate(screenName.tabBar, {
      screen: screenName.productDetail,
      params: { productId: productId, screen: 'Scanner' },
    });
  };

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13', 'ean-8', 'code-128', 'code-39', 'upc-e'],
    onCodeScanned: codes => {
      if (!isScanning || !codes?.length) return;

      const value = codes[0]?.value;
      if (!value) return;

      setIsScanning(false);
      handleScannedValue(value);
    },
  });

  if (showPermissionMessage && (!hasPermission || device == null)) {
    return (
      <View style={[styles.page2, { backgroundColor: Color.White }]}>
        <Text style={{ marginHorizontal: scale(30), padding: scale(10) }}>
          Camera permission is not given, please click below to allow camera
          access.
        </Text>

        <Pressable
          onPress={handleSetPermission}
          android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
          style={styles.prettyButton}
        >
          <View style={styles.btnLightA} />
          <View style={styles.btnLightB} />
          <Text style={styles.prettyButtonText}>{strings.setPermission}</Text>
        </Pressable>
      </View>
    );
  }

  if (!hasPermission || device == null) {
    return null;
  }

  return (
    <View style={styles.page2}>
      <Camera
        key={cameraKey}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isFocused}
        codeScanner={codeScanner}
        frameProcessorFps={5}
      />

      <View style={styles.backHeader}>
        <TouchableOpacity
          style={{ padding: 10 }}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name={'arrow-back-outline'} size={25} color={'snow'} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Scanner;

const styles = StyleSheet.create({
  page2: {
    flex: 1,
    position: 'absolute',
    top: 0,
    height: '100%',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: '2%',
    height: '5%',
    width: '100%',
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  footer: {
    backgroundColor: '#00000090',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: '10%',
    height: '20%',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionBtn: {
    width: scale(150),
  },
  prettyButton: {
    height: verticalScale(52),
    width: scale(250),
    borderRadius: scale(26),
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
    fontSize: moderateScale(17),
    fontFamily: Font.bold,
    letterSpacing: 0.3,
  },
});
