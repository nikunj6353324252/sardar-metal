// import messaging from '@react-native-firebase/messaging';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Alert } from 'react-native';

// export const requestUserPermission = async () => {
//   const authStatus = await messaging().requestPermission();
//   const enabled =
//     authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
//     authStatus === messaging.AuthorizationStatus.PROVISIONAL;

//   if (enabled) {
//     console.log('Authorization status:', authStatus);
//     GetFCMToken();
//   }
// };

// const GetFCMToken = async () => {
//   let fcmToken = await AsyncStorage.getItem('fcmToken');
//   global.fcmToken = fcmToken;
//   if (!fcmToken) {
//     try {
//       const fcmToken = await messaging().getToken();
//       if (fcmToken) {
//         console.log('new generated token', fcmToken);
//         global.fcmToken = fcmToken;
//         await AsyncStorage.setItem('fcmToken', fcmToken);
//       } else {
//       }
//     } catch (error) {
//       console.log('error in fcm token', error);
//     }
//   }
// };

// export const NotificationListner = () => {
//   messaging().onNotificationOpenedApp(remoteMessage => {
//     console.log(
//       'Notification caused app to open from background state:',
//       remoteMessage.notification,
//     );
//   });

//   messaging()
//     .getInitialNotification()
//     .then(remoteMessage => {
//       if (remoteMessage) {
//         console.log(
//           'Notification caused app to open from quit state:',
//           remoteMessage.notification,
//         );
//       }
//     });

//   messaging().onMessage(async remoteMessage => {
//     console.log(
//       'notification on froground state......',
//       remoteMessage.notification.body,
//     );
//     Alert.alert(JSON.stringify(remoteMessage.notification.body));
//   });
// };

import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, Platform, PermissionsAndroid } from 'react-native';

/* ================= PERMISSIONS ================= */

export const requestUserPermission = async () => {
  try {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      if (result !== PermissionsAndroid.RESULTS.GRANTED) {
        console.log('🔕 Android 13+: Notification permission denied');
        return false;
      }
      console.log('✅ Android 13+: Notification permission granted');
    }

    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      console.log('✅ FCM permission:', authStatus);
      await getFCMToken();
      return true;
    }

    console.log('🔕 Notification permission not granted');
    return false;
  } catch (error) {
    console.log('❌ Error requesting notification permission:', error);
    return false;
  }
};

/* ================= FCM TOKEN ================= */

export const getFCMToken = async () => {
  try {
    let fcmToken = await AsyncStorage.getItem('fcmToken');
    global.fcmToken = fcmToken;

    if (!fcmToken) {
      if (Platform.OS === 'ios') {
        await messaging().registerDeviceForRemoteMessages();
      }

      const newToken = await messaging().getToken();
      if (newToken) {
        console.log('🎯 New FCM Token:', newToken);
        global.fcmToken = newToken;
        await AsyncStorage.setItem('fcmToken', newToken);
      }
    } else {
      console.log('✅ Using cached FCM Token:', fcmToken);
    }
  } catch (error) {
    console.log('❌ Error getting FCM token:', error);
  }
};

/* ================= ALERT HELPER ================= */

let isAlertVisible = false;

const showSingleAlert = (title, message) => {
  if (isAlertVisible) return;

  isAlertVisible = true;
  Alert.alert(
    title,
    message,
    [{ text: 'OK', onPress: () => (isAlertVisible = false) }],
    {
      cancelable: true,
      onDismiss: () => (isAlertVisible = false),
    },
  );
};

/* ================= FORCE TOKEN WAIT ================= */

const waitForToken = async (tries = 30, delayMs = 150) => {
  for (let i = 0; i < tries; i++) {
    const token = await AsyncStorage.getItem('TOKEN');
    if (token) return token;
    await new Promise(r => setTimeout(r, delayMs));
  }
  return null;
};

/* ================= HANDLE NAVIGATION ================= */

const handleOpenFromNotification = async remoteMessage => {
  try {
    if (!remoteMessage) return;
    await waitForToken(); // ensure token is ready
    console.log('remoteMessage.data', remoteMessage.data);

    // setOpenedFromNotification(remoteMessage.data);
  } catch (e) {
    console.log('❌ handleOpenFromNotification error:', e);
  }
};

/* ================= LISTENERS ================= */

/**
 * Call ONCE in App.js
 */
export const NotificationListener = () => {
  // background -> open by tap
  const unsubscribeOnNotificationOpenedApp =
    messaging().onNotificationOpenedApp(async remoteMessage => {
      console.log(
        '📩 Open from background:',
        remoteMessage?.notification,
        remoteMessage?.data,
      );
      await handleOpenFromNotification(remoteMessage);
    });

  // quit -> open by tap
  messaging()
    .getInitialNotification()
    .then(async remoteMessage => {
      if (!remoteMessage) return;

      console.log(
        '📩 Open from quit state:',
        remoteMessage?.notification,
        remoteMessage?.data,
      );
      await handleOpenFromNotification(remoteMessage);
    })
    .catch(err => console.log('❌ getInitialNotification error:', err));

  // foreground
  const unsubscribeOnMessage = messaging().onMessage(async remoteMessage => {
    if (remoteMessage?.notification) {
      console.log('🔔 Foreground:', remoteMessage.notification.body);
      showSingleAlert('📢 New Notification', remoteMessage.notification.body);
    }
  });

  return () => {
    unsubscribeOnMessage();
    unsubscribeOnNotificationOpenedApp();
  };
};
