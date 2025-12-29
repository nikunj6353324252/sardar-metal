import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import TabNavigator from './TabNavigator';
import Color from '../component/Color';
import CustomDrawer from '../custome/CustomeDrawer';
import { screen, screenName } from '../component/NavigationKey';

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

const StackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={screenName.splashScreen}
    >
      <Stack.Screen name={screenName.splash} component={screen.SplashScreen} />
      <Stack.Screen name={screenName.login} component={screen.LoginScreen} />
      <Stack.Screen name={screenName.signUp} component={screen.SignUpScreen} />
      <Stack.Screen name={screenName.pdfScreen} component={screen.PdfScreen} />
      <Stack.Screen
        name={screenName.tabBar}
        component={TabNavigator}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

const AppStack = () => {
  return (
    <Drawer.Navigator
      initialRouteName={screenName.stack}
      drawerContent={props => <CustomDrawer {...props} />}
      screenOptions={{
        drawerStyle: { backgroundColor: Color.White, width: '75%' },
        drawerActiveTintColor: Color.theme1,
        drawerInactiveTintColor: 'gray',
      }}
    >
      <Drawer.Screen
        name={screenName.stack}
        component={StackNavigator}
        options={{ headerShown: false }}
      />
    </Drawer.Navigator>
  );
};

export default AppStack;
