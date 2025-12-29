import HomeScreen from '../screen/bottomTab/HomeScreen';
import LoginScreen from '../screen/auth/LoginScreen';
import SignUpScreen from '../screen/auth/SignUpScreen';
import SplashScreen from '../screen/auth/SplashScreen';
import OrderScreen from '../screen/bottomTab/OrderScreen';
import CartScreen from '../screen/bottomTab/CartScreen';
import ProfileScreen from '../screen/bottomTab/ProfileScreen';
import AboutUsScreen from '../screen/Drawer/AboutUsScreen';
import PrivacyPolicy from '../screen/Drawer/PrivacyPolicy';
import TermsAndCondition from '../screen/Drawer/TermsAndCondition';
import ShopScreen from '../screen/bottomTab/ShopScreen';
import WishlistScreen from '../screen/app/WishlistScreen';
import ProductDetailScreen from '../screen/app/ProductDetailScreen';
import OrderDetailScreen from '../screen/app/OrderDetailScreen';
import CatalogScreen from '../screen/bottomTab/CatalogScreen';
import PdfScreen from '../screen/app/PdfScreen';
import Scanner from '../screen/app/Scanner';

export const screenName = {
  stack: 'Stack',
  tabBar: 'Tabbar',
  splash: 'Splash',
  login: 'Login',
  signUp: 'SignUp',
  wishlist: 'Wishlist',
  aboutUsScreen: 'About Us',
  privacyPolicyScreen: 'Privacy Policy',
  termsAndCondition: 'Terms And Condition',
  productDetail: 'Product Detail',
  orderDetail: 'Order Detail',
  profileScreen: 'Profile',
  pdfScreen: 'PdfScreen',
  scanner: 'Scanner',
};

export const screen = {
  SplashScreen,
  LoginScreen,
  SignUpScreen,
  HomeScreen,
  ShopScreen,
  OrderScreen,
  CartScreen,
  ProfileScreen,
  AboutUsScreen,
  PrivacyPolicy,
  TermsAndCondition,
  WishlistScreen,
  ProductDetailScreen,
  OrderDetailScreen,
  CatalogScreen,
  PdfScreen,
  Scanner,
};

export const TabName = {
  homeScreen: 'Home',
  shopScreen: 'Shop',
  orderScreen: 'Order',
  cartScreen: 'Cart',
  tabDrawerStack: 'TabDrawerStack',
  catalog: 'Catelog',
};
