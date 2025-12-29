import { StyleSheet } from 'react-native';
import React, { useEffect } from 'react';
import AppNav from './src/navigation/AppNav';
import { NavigationContainer } from '@react-navigation/native';
import AppProviders from './src/context/AppProviders';
import {
  NotificationListener,
  requestUserPermission,
} from './src/screen/PushNotification';
import { screenName, TabName } from './src/component/NavigationKey';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import {
  flushPendingNavigation,
  navigationRef,
} from './src/navigation/NavigationService';

const App = () => {
  useEffect(() => {
    requestUserPermission();
    NotificationListener();
  }, []);

  const linking = {
    prefixes: ['https://kedar-app.jaitras.com'],
    config: {
      screens: {
        [TabName.homeScreen]: 'home', // normal home route
        [screenName.productDetail]: {
          path: 'product/:productId',
          parse: {
            productId: Number, // parse id as number
          },
        },
      },
    },
  };

  //   const linking = {
  //     prefixes: ['https://kedar-app.jaitras.com'],
  //     config: {
  //       screens: {
  //         // Example: open Home (or ProductDetail) for /product/:id
  //         [TabName.homeScreen]: {
  //           path: 'product/:productId',
  //           parse: {
  //             id: id => `${id}`, // or Number(id) if you want it numeric
  //           },
  //         },
  //       },
  //     },
  //   };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardProvider>
        <NavigationContainer
          linking={linking}
          ref={navigationRef}
          onReady={() => {
            flushPendingNavigation(); // 🔥 this makes quit-state navigation work
          }}
        >
          <AppProviders>
            <AppNav />
          </AppProviders>
        </NavigationContainer>
      </KeyboardProvider>
    </SafeAreaView>
  );
};

export default App;

const styles = StyleSheet.create({ container: { flex: 1 } });
