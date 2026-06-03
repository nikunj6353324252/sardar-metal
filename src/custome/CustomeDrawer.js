import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import {
  DrawerContentScrollView,
  useDrawerProgress,
} from '@react-navigation/drawer';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useAnimatedStyle,
  interpolate,
  Extrapolate,
  withTiming,
  useSharedValue,
  withDelay,
} from 'react-native-reanimated';

import CustomConfirmationAlert from './ConfirmationAlert';
import ContactActionsModal from './ContactActionsModal';

import { screenName } from '../component/NavigationKey';
import Color from '../component/Color';
import { strings } from '../language/strings';
import {
  scale,
  font,
  padding,
  margin,
  verticalScale,
} from '../component/Responsive';

import { useSettingsDetail } from '../context/MobileSettingContext';
import { useUserDetail } from '../context/UserContext';
import { navigate, reset } from '../navigation/NavigationService';

/* -------------------------------------------------------------------------- */
/*                                 Row Item                                   */
/* -------------------------------------------------------------------------- */

const DrawerRow = ({ item, index, isActive, onPress }) => {
  const scaleVal = useSharedValue(1);
  const appear = useSharedValue(0);

  useEffect(() => {
    appear.value = withDelay(index * 40, withTiming(1, { duration: 220 }));
  }, [index, appear]);

  const aStyle = useAnimatedStyle(() => {
    const tX = interpolate(appear.value, [0, 1], [18, 0], Extrapolate.CLAMP);
    const op = interpolate(appear.value, [0, 1], [0, 1]);
    return {
      transform: [{ translateX: tX }, { scale: scaleVal.value }],
      opacity: op,
    };
  });

  return (
    <Animated.View
      style={[styles.menuCard, isActive && styles.menuCardActive, aStyle]}
    >
      <Pressable
        android_ripple={{ color: '#00000012', borderless: false }}
        style={styles.menuInner}
        onPressIn={() => (scaleVal.value = withTiming(0.97, { duration: 80 }))}
        onPressOut={() => (scaleVal.value = withTiming(1, { duration: 120 }))}
        onPress={onPress}
      >
        <View style={styles.iconWrap}>
          <MaterialIcons
            name={item.icon}
            size={scale(20)}
            color={isActive ? Color.theme1 : Color.Black}
          />
        </View>

        <View style={styles.menuTextWrap}>
          <Text style={[styles.menuText, isActive && styles.menuTextActive]}>
            {item.title}
          </Text>
          {!!item.subtitle && (
            <Text numberOfLines={1} style={styles.menuSubtitle}>
              {item.subtitle}
            </Text>
          )}
        </View>

        <MaterialIcons
          name="chevron-right"
          size={scale(20)}
          color={isActive ? Color.theme1 : '#9CA3AF'}
        />
      </Pressable>
    </Animated.View>
  );
};

/* -------------------------------------------------------------------------- */
/*                                Dev Badge                                   */
/* -------------------------------------------------------------------------- */

const DEV = {
  name: 'Jaitras Infosoft',
  phone: '8000010144',
  whatsapp: '918000010144',
  email: 'info@jaitras.com',
  site: 'https://www.jaitras.com/',
};

const DevBadge = ({ appVersion, onPress }) => {
  return (
    <View style={devStyles.wrap}>
      <Pressable
        android_ripple={{ color: '#ffffff22' }}
        hitSlop={6}
        onPress={onPress}
      >
        <LinearGradient
          colors={['#4C6FFF', '#3AC2FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={devStyles.banner}
        >
          <View style={{ flex: 1 }}>
            <Text style={devStyles.subtitle} numberOfLines={1}>
              Made with ❤️ by
            </Text>
            <Text style={devStyles.title} numberOfLines={1}>
              {DEV.name}
            </Text>
          </View>

          <View style={devStyles.cta}>
            <Text style={devStyles.ctaText} numberOfLines={1}>
              Build Yours
            </Text>
          </View>
        </LinearGradient>
      </Pressable>

      <View style={devStyles.metaRow}>
        <Text style={devStyles.version}>App Version: {appVersion || '--'}</Text>
      </View>
    </View>
  );
};

/* -------------------------------------------------------------------------- */
/*                              Main Drawer UI                                */
/* -------------------------------------------------------------------------- */

const CustomDrawer = props => {
  const { navigation, state } = props;

  const [logoutModal, setLogoutModal] = useState(false);
  const [contactVisible, setContactVisible] = useState(false);

  const { aboutUs, privacyPolicy, termsAndCondition, customerSupport } =
    useSettingsDetail();
  const { user } = useUserDetail();

  const progress = useDrawerProgress();

  // Current active route name from drawer state
  const currentRouteName = state?.routeNames?.[state.index];

  /* ------------------------------- Handlers -------------------------------- */

  const handleLogout = useCallback(async () => {
    try {
      await AsyncStorage.multiRemove(['TOKEN', 'USER']);
      navigation.closeDrawer();
      setLogoutModal(false);
      navigation.reset({
        index: 0,
        routes: [
          {
            name: screenName.stack, // Drawer Screen
            state: {
              index: 0,
              routes: [
                {
                  name: screenName.login, // 👈 Stack screen we want
                },
              ],
            },
          },
        ],
      });
    } catch (error) {
      console.error('Logout Error:', error);
      Alert.alert('Error', 'Something went wrong while logging out.');
    }
  }, [navigation]);

  const handleNavigation = useCallback(
    screen => {
      navigation.closeDrawer();
      navigate(screen);
    },
    [navigation],
  );

  const handleExternalLink = useCallback(async url => {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      Linking.openURL(url);
    } else {
      Alert.alert('Error', 'Cannot open this link on your device.');
    }
  }, []);

  const handleCall = useCallback(() => {
    if (customerSupport) {
      Linking.openURL(`tel:${customerSupport}`);
    }
  }, [customerSupport]);

  const onDevCall = useCallback(() => Linking.openURL(`tel:${DEV.phone}`), []);
  const onDevWhatsApp = useCallback(
    () => Linking.openURL(`whatsapp://send?phone=${DEV.whatsapp}&text=Hi!`),
    [],
  );
  const onDevEmail = useCallback(
    () =>
      Linking.openURL(`mailto:${DEV.email}?subject=New%20Project%20Inquiry`),
    [],
  );
  const onDevWebsite = useCallback(() => Linking.openURL(DEV.site), []);

  /* ----------------------------- Menu Mapping ------------------------------ */

  const menuItems = useMemo(() => {
    const items = [
      {
        id: 1,
        title: strings.profile,
        icon: 'person',
        screen: screenName.profileScreen,
        subtitle: strings?.profileSubtitle || '',
      },
    ];

    if (aboutUs) {
      items.push({
        id: 2,
        title: strings.aboutUs,
        icon: 'info-outline',
        screen: screenName.aboutUsScreen,
      });
    }

    if (privacyPolicy) {
      items.push({
        id: 3,
        title: strings.privacyPolicy,
        icon: 'privacy-tip',
        screen: screenName.privacyPolicyScreen,
      });
    }

    if (termsAndCondition) {
      items.push({
        id: 4,
        title: strings.termsAndConditions,
        icon: 'description',
        screen: screenName.termsAndCondition,
      });
    }

    if (customerSupport) {
      items.push({
        id: 5,
        title: strings.contactSupport,
        icon: 'support-agent',
        action: handleCall,
      });
    }

    items.push({
      id: 6,
      title: strings.rateApp,
      icon: 'star-rate',
      external:
        'https://play.google.com/store/apps/details?id=com.sardar.metal',
    });

    return items;
  }, [aboutUs, privacyPolicy, termsAndCondition, customerSupport, handleCall]);

  /* ---------------------------- Animated Header ---------------------------- */

  const headerAStyle = useAnimatedStyle(() => {
    const p = progress?.value ?? 0;
    const tY = interpolate(p, [0, 1], [-12, 0], Extrapolate.CLAMP);
    const op = interpolate(p, [0, 1], [0.4, 1]);
    return { transform: [{ translateY: tY }], opacity: op };
  });

  const avatarAStyle = useAnimatedStyle(() => {
    const p = progress?.value ?? 0;
    const sc = interpolate(p, [0, 1], [0.85, 1]);
    return { transform: [{ scale: sc }] };
  });

  const sheetAStyle = useAnimatedStyle(() => {
    const p = progress?.value ?? 0;
    const tY = interpolate(p, [0, 1], [16, 0]);
    return { transform: [{ translateY: tY }] };
  });

  /* ------------------------------------------------------------------------ */

  const initials =
    user?.shop_name?.[0]?.toUpperCase() || user?.name?.[0]?.toUpperCase();

  return (
    <View style={styles.container}>
      {/* Gradient Header */}
      <Animated.View style={[styles.headerShadow, headerAStyle]}>
        <LinearGradient
          colors={['#4C6FFF', '#3AC2FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Animated.View style={[styles.avatar, avatarAStyle]}>
            {initials ? (
              <Text style={styles.avatarText}>{initials}</Text>
            ) : (
              <MaterialIcons
                name="person"
                size={scale(32)}
                color={Color.theme1}
              />
            )}
          </Animated.View>

          <View style={styles.headerTextWrap}>
            <Text style={styles.headerGreeting}>{strings.welcome}</Text>
            {!!user?.shop_name && (
              <Text style={styles.headerSubtitle} numberOfLines={1}>
                {user.shop_name}
              </Text>
            )}
            {!!user?.name && (
              <Text style={styles.headerMeta} numberOfLines={1}>
                {user.name}
              </Text>
            )}
          </View>
        </LinearGradient>
      </Animated.View>

      {/* White rounded sheet with menu */}
      <Animated.View style={[styles.sheet, sheetAStyle]}>
        <DrawerContentScrollView
          {...props}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {menuItems.map((item, idx) => {
            const isActive = !!item.screen && currentRouteName === item.screen;

            return (
              <DrawerRow
                key={item.id}
                item={item}
                index={idx}
                isActive={isActive}
                onPress={() =>
                  item.screen
                    ? handleNavigation(item.screen)
                    : item.external
                    ? handleExternalLink(item.external)
                    : item.action?.()
                }
              />
            );
          })}

          {/* Logout row */}
          <DrawerRow
            index={menuItems.length + 1}
            isActive={false}
            item={{ title: strings.logout, icon: 'logout' }}
            onPress={() => setLogoutModal(true)}
          />
        </DrawerContentScrollView>

        {/* Footer badge */}
        <DevBadge appVersion="1.0.0" onPress={() => setContactVisible(true)} />
      </Animated.View>

      {/* Logout confirmation */}
      <CustomConfirmationAlert
        visible={logoutModal}
        title={strings.logout}
        message={'Are you sure you want to Logout?'}
        onConfirm={handleLogout}
        onCancel={() => setLogoutModal(false)}
      />

      {/* Contact actions bottom-sheet */}
      <ContactActionsModal
        visible={contactVisible}
        onClose={() => setContactVisible(false)}
        onCall={() => {
          setContactVisible(false);
          onDevCall();
        }}
        onWhatsapp={() => {
          setContactVisible(false);
          onDevWhatsApp();
        }}
        onEmail={() => {
          setContactVisible(false);
          onDevEmail();
        }}
        onWebsite={() => {
          setContactVisible(false);
          onDevWebsite();
        }}
      />
    </View>
  );
};

export default CustomDrawer;

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CARD_BG = '#FFFFFF';
const BORDER = '#E1E7F5';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A', // behind drawer for contrast
  },

  /* Header */
  headerShadow: {
    // paddingHorizontal: padding(14),
    // paddingTop: Platform.OS === 'ios' ? padding(18) : padding(10),
  },
  header: {
    // borderRadius: 22,
    paddingVertical: padding(18),
    paddingBottom: verticalScale(33),
    paddingHorizontal: padding(16),
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: scale(60),
    height: scale(60),
    borderRadius: 999,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: margin(14),
    borderWidth: 2,
    borderColor: '#ffffff55',
  },
  avatarText: {
    fontSize: font(24),
    fontWeight: '800',
    color: '#3B82F6',
  },
  headerTextWrap: {
    flex: 1,
  },
  headerGreeting: {
    fontSize: font(16),
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: margin(4),
  },
  headerSubtitle: {
    fontSize: font(13),
    color: '#E5E7EB',
    fontWeight: '600',
  },
  headerMeta: {
    marginTop: margin(2),
    fontSize: font(12),
    color: '#BFDBFE',
  },

  /* White sheet */
  sheet: {
    flex: 1,
    marginTop: -verticalScale(14),
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: Color.White || '#FFFFFF',
    overflow: 'hidden',
  },

  /* Scroll / body */
  scroll: {
    paddingHorizontal: padding(14),
    paddingTop: padding(18),
    paddingBottom: padding(80),
  },

  menuCard: {
    backgroundColor: CARD_BG,
    borderRadius: 16,
    marginBottom: margin(10),
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 2,
  },
  menuCardActive: {
    borderColor: '#3B82F6',
    shadowOpacity: 0.09,
    elevation: 3,
  },
  menuInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: padding(12),
    paddingHorizontal: padding(12),
  },
  iconWrap: {
    width: scale(34),
    height: scale(34),
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    marginRight: margin(10),
  },
  menuTextWrap: {
    flex: 1,
  },
  menuText: {
    fontSize: font(14),
    color: Color.Black || '#111827',
    fontWeight: Platform.OS === 'ios' ? '600' : '700',
  },
  menuTextActive: {
    color: '#1D4ED8',
  },
  menuSubtitle: {
    marginTop: margin(2),
    fontSize: font(11),
    color: '#6B7280',
  },
});

const devStyles = StyleSheet.create({
  wrap: {
    paddingHorizontal: scale(14),
    paddingTop: verticalScale(4),
    paddingBottom: verticalScale(10),
    backgroundColor: '#F9FAFB',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(9),
    paddingHorizontal: scale(10),
    borderRadius: scale(14),
    backgroundColor: '#2563EB',
  },
  subtitle: {
    color: '#DBEAFE',
    fontSize: scale(10),
    fontFamily: 'OpenSans-SemiBold',
    marginBottom: verticalScale(1),
  },
  title: {
    color: '#FFFFFF',
    fontSize: scale(13),
    fontFamily: 'OpenSans-Bold',
  },
  cta: {
    borderRadius: 999,
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    backgroundColor: '#1D4ED8',
    marginLeft: scale(8),
  },
  ctaText: {
    color: '#FFFFFF',
    fontFamily: 'OpenSans-Bold',
    fontSize: scale(11),
  },
  metaRow: {
    marginTop: verticalScale(6),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  version: {
    color: '#6B7280',
    fontSize: scale(10),
    fontFamily: 'OpenSans-SemiBold',
  },
});
