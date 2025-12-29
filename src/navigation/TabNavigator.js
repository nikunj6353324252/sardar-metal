import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import CustomeBottomTab from '../custome/CustomeBottomTab';
import { screen, screenName, TabName } from '../component/NavigationKey';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  return (
    <Tab.Navigator
      tabBar={props => <CustomeBottomTab {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name={TabName.homeScreen} component={screen.HomeScreen} />
      <Tab.Screen name={TabName.catalog} component={screen.CatalogScreen} />
      <Tab.Screen name={TabName.shopScreen} component={screen.ShopScreen} />
      <Tab.Screen name={TabName.cartScreen} component={screen.CartScreen} />
      <Tab.Screen name={TabName.orderScreen} component={screen.OrderScreen} />
      <Tab.Screen
        name={screenName.productDetail}
        component={screen.ProductDetailScreen}
      />
      <Tab.Screen name={screenName.scanner} component={screen.Scanner} />
      <Tab.Screen
        name={screenName.wishlist}
        component={screen.WishlistScreen}
      />
      <Tab.Screen
        name={screenName.aboutUsScreen}
        component={screen.AboutUsScreen}
      />
      <Tab.Screen
        name={screenName.privacyPolicyScreen}
        component={screen.PrivacyPolicy}
      />
      <Tab.Screen
        name={screenName.termsAndCondition}
        component={screen.TermsAndCondition}
      />
      <Tab.Screen
        name={screenName.orderDetail}
        component={screen.OrderDetailScreen}
      />
      <Tab.Screen
        name={screenName.profileScreen}
        component={screen.ProfileScreen}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;
