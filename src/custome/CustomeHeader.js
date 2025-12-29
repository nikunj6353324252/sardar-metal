import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Pressable,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Color from '../component/Color';
import Font from '../component/Font';
import { font, height, padding, scale, width } from '../component/Responsive';
import { Images } from '../component/Images';
import AntDesign from 'react-native-vector-icons/AntDesign';

const CustomHeader = ({
  title,
  headerTitleStyle,
  showBack = false,
  showMenu = false,
  onBackPress,
  onMenuPress,
  rightIcons = [],
  backgroundColor,
}) => {
  const navigation = useNavigation();

  const handleBack = () => {
    if (onBackPress) onBackPress();
    else navigation.goBack();
  };

  const handleMenu = () => {
    if (onMenuPress) onMenuPress();
    else navigation.openDrawer();
  };

  return (
    <View
      style={[styles.headerContainer, { backgroundColor: backgroundColor }]}
    >
      <View style={styles.leftContainer}>
        {showBack && (
          <Pressable onPress={handleBack}>
            <Image
              source={Images.backIcon}
              style={styles.icon}
              resizeMode="contain"
            />
          </Pressable>
        )}
        {showMenu && (
          <Pressable onPress={handleMenu}>
            <Image
              source={Images.menuIcon}
              style={styles.icon}
              resizeMode="contain"
            />
          </Pressable>
        )}
      </View>

      <View style={[styles.centerContainer, headerTitleStyle]}>
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
      </View>

      <View style={styles.rightContainer}>
        {rightIcons.map((item, index) => (
          <TouchableOpacity
            key={index}
            onPress={item.onPress}
            style={styles.rightIconWrapper}
          >
            <Image
              source={item.icon}
              style={styles.icon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default CustomHeader;

const styles = StyleSheet.create({
  headerContainer: {
    height: height(80),
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: padding(15),
  },
  leftContainer: {
    width: width(40),
    alignItems: 'flex-start',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
  },
  rightContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: scale(10),
  },
  rightIconWrapper: {
    marginLeft: scale(10),
  },
  icon: {
    width: width(35),
    height: height(35),
    tintColor: Color.Black,
  },
  title: {
    fontSize: font(23),
    fontFamily: Font.bold,
    color: Color.Black,
  },
});
