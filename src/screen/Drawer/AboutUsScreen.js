// import {
//   Dimensions,
//   Linking,
//   ScrollView,
//   StyleSheet,
//   View,
// } from 'react-native';
// import React from 'react';
// import RenderHtml from 'react-native-render-html';
// import { useSettingsDetail } from '../../context/MobileSettingContext';
// import {
//   font,
//   margin,
//   padding,
//   radius,
//   verticalScale,
//   width,
// } from '../../component/Responsive';
// import Font from '../../component/Font';
// import Color from '../../component/Color';
// import CustomHeader from '../../custome/CustomeHeader';
// import { strings } from '../../language/strings';

// const screenWidth = Dimensions.get('window').width;

// const AboutUsScreen = () => {
//   const { aboutUs } = useSettingsDetail();
//   const htmlContent = aboutUs;

//   return (
//     <View style={styles.container}>
//       <CustomHeader title={strings.aboutUs} showMenu={true} />
//       <ScrollView
//         showsVerticalScrollIndicator={false}
//         style={styles.ScrollView}
//       >
//         <RenderHtml
//           contentWidth={screenWidth - width(40)}
//           source={{ html: htmlContent }}
//           tagsStyles={htmlTagStyles}
//           defaultTextProps={{ selectable: true }}
//           renderersProps={{
//             a: { onPress: (e, href) => Linking.openURL(href) },
//           }}
//         />
//       </ScrollView>
//     </View>
//   );
// };

// export default AboutUsScreen;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: Color.White },
//   ScrollView: {
//     paddingHorizontal: padding(15),
//     paddingTop: padding(10),
//     marginBottom: margin(5),
//   },
// });

// const htmlTagStyles = {
//   h1: {
//     fontSize: font(24),
//     fontFamily: Font.bold,
//     color: '#222',
//     marginBottom: margin(12),
//   },
//   h2: {
//     fontSize: font(20),
//     fontFamily: Font.bold,
//     color: '#222',
//     marginBottom: margin(10),
//   },
//   h3: {
//     fontSize: font(18),
//     fontFamily: Font.bold,
//     color: '#333',
//     marginBottom: margin(8),
//   },
//   h4: {
//     fontSize: font(16),
//     fontFamily: Font.bold,
//     color: '#444',
//     marginBottom: margin(6),
//   },
//   h5: {
//     fontSize: font(15),
//     fontFamily: Font.medium,
//     color: '#555',
//     marginBottom: margin(4),
//   },
//   h6: {
//     fontSize: font(14),
//     fontFamily: Font.medium,
//     color: '#666',
//     marginBottom: margin(3),
//   },
//   p: {
//     fontSize: font(14),
//     color: '#333',
//     lineHeight: verticalScale(22),
//     marginBottom: margin(10),
//   },
//   ul: {
//     paddingLeft: padding(18),
//     marginBottom: verticalScale(10),
//   },
//   ol: {
//     paddingLeft: padding(18),
//     marginBottom: verticalScale(10),
//   },
//   li: {
//     fontSize: font(14),
//     color: '#333',
//     marginBottom: verticalScale(6),
//   },
//   strong: {
//     fontFamily: Font.bold,
//   },
//   em: {
//     fontStyle: 'italic',
//   },
//   u: {
//     textDecorationLine: 'underline',
//   },
//   mark: {
//     backgroundColor: '#FFEB3B',
//   },
//   s: {
//     textDecorationLine: 'line-through',
//   },
//   code: {
//     fontFamily: 'monospace',
//     backgroundColor: '#f1f1f1',
//     paddingHorizontal: padding(5),
//     borderRadius: radius(4),
//     fontSize: font(13),
//   },
//   abbr: {
//     borderBottomWidth: 1,
//     borderBottomColor: '#888',
//     textDecorationLine: 'underline',
//   },
//   blockquote: {
//     fontStyle: 'italic',
//     borderLeftWidth: 4,
//     borderLeftColor: '#ccc',
//     paddingLeft: 10,
//     color: '#666',
//     marginVertical: margin(10),
//   },
//   table: {
//     borderWidth: 1,
//     borderColor: '#ccc',
//     borderRadius: radius(4),
//     marginVertical: margin(10),
//     width: '100%',
//   },
//   th: {
//     backgroundColor: '#f2f2f2',
//     fontFamily: Font.bold,
//     padding: padding(8),
//     borderWidth: 1,
//     borderColor: '#ccc',
//     color: Color.Black,
//   },
//   td: {
//     padding: 8,
//     borderWidth: 1,
//     borderColor: '#ccc',
//     color: Color.Black,
//   },
//   dl: {
//     marginBottom: margin(10),
//     color: Color.Black,
//   },
//   dt: {
//     fontFamily: Font.bold,
//     marginTop: verticalScale(6),
//     color: Color.Black,
//   },
//   dd: {
//     marginLeft: margin(10),
//     marginBottom: verticalScale(6),
//     color: Color.Black,
//   },
//   a: {
//     color: '#007bff',
//     textDecorationLine: 'underline',
//   },
// };

import React, { useRef } from 'react';
import {
  Animated,
  Dimensions,
  Linking,
  StyleSheet,
  View,
  Image,
  StatusBar,
} from 'react-native';
import RenderHtml from 'react-native-render-html';
import { useSettingsDetail } from '../../context/MobileSettingContext';
import {
  font,
  margin,
  padding,
  radius,
  verticalScale,
  width,
  height,
} from '../../component/Responsive';
import Font from '../../component/Font';
import Color from '../../component/Color';
import CustomHeader from '../../custome/CustomeHeader';
import { strings } from '../../language/strings';
import { SafeAreaView } from 'react-native-safe-area-context';

const screenWidth = Dimensions.get('window').width;
const ACCENT = '#2A5BFF'; // change to your brand color

const AboutUsScreen = () => {
  const { aboutUs, logo } = useSettingsDetail();
  const htmlContent = aboutUs;

  const scrollY = useRef(new Animated.Value(0)).current;

  const headerH = scrollY.interpolate({
    inputRange: [0, 120],
    outputRange: [height(160), height(80)],
    extrapolate: 'clamp',
  });

  const titleScale = scrollY.interpolate({
    inputRange: [0, 120],
    outputRange: [1, 0.92],
    extrapolate: 'clamp',
  });

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.blobWrap} pointerEvents="none">
        <View style={[styles.blob, styles.blobPurple]} />
        <View style={[styles.blob, styles.blobPink]} />
        <View style={[styles.blob, styles.blobBlue]} />
      </View>

      <CustomHeader title={strings.aboutUs} showMenu />

      {/* Collapsing Hero */}
      {/* <Animated.View style={[styles.hero, { height: headerH }]}>
        {logo ? <Image source={{ uri: logo }} style={styles.logo} /> : null}
        <Animated.Text
          style={[styles.title, { transform: [{ scale: titleScale }] }]}
        >
          {strings.aboutUs}
        </Animated.Text>
        <View style={styles.titleUnderline} />
      </Animated.View> */}

      {/* Content */}
      <Animated.ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false },
        )}
        scrollEventThrottle={16}
      >
        <View style={styles.card}>
          <RenderHtml
            contentWidth={screenWidth - width(40)}
            source={{ html: htmlContent || '<p></p>' }}
            tagsStyles={htmlTagStyles}
            baseStyle={baseText}
            defaultTextProps={{ selectable: true }}
            renderersProps={{
              a: {
                onPress: (_e, href) => Linking.openURL(href),
              },
              img: { enableExperimentalPercentWidth: true },
            }}
          />
        </View>
        <View style={{ height: verticalScale(24) }} />
      </Animated.ScrollView>
    </SafeAreaView>
  );
};

export default AboutUsScreen;

/* ====== Styles ====== */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFF' },

  blobWrap: { ...StyleSheet.absoluteFillObject },
  blob: { position: 'absolute', borderRadius: 9999, opacity: 0.28 },
  blobPurple: {
    width: width(240),
    height: width(240),
    top: -width(60),
    left: -width(40),
    backgroundColor: 'rgb(123,97,255,0.5)',
  },
  blobPink: {
    width: width(200),
    height: width(200),
    top: height(140),
    left: -width(60),
    backgroundColor: 'rgb(255,120,160,0.5)',
  },
  blobBlue: {
    width: width(300),
    height: width(300),
    bottom: -width(110),
    right: -width(80),
    backgroundColor: 'rgb(95,165,255,0.5)',
  },

  hero: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: verticalScale(8),
  },
  logo: {
    width: width(90),
    height: width(90),
    resizeMode: 'contain',
    marginBottom: verticalScale(6),
  },
  title: {
    fontSize: font(26),
    color: '#0F172A',
    fontFamily: Font.bold,
    letterSpacing: 0.2,
  },
  titleUnderline: {
    width: width(60),
    height: 3,
    backgroundColor: 'rgba(15,23,42,0.15)',
    marginTop: verticalScale(6),
    borderRadius: 2,
  },

  scrollContent: {
    paddingHorizontal: padding(15),
    paddingTop: verticalScale(10),
  },

  // Glassy content card
  card: {
    width: '100%',
    borderRadius: radius(16),
    padding: padding(14),
    backgroundColor: Color.White,
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.06)',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
});

/* ====== Typography for HTML ====== */
const baseText = {
  color: '#0F172A',
  fontSize: font(15),
  lineHeight: verticalScale(22),
  fontFamily: Font.regular,
};

const htmlTagStyles = {
  h1: {
    fontSize: font(24),
    fontFamily: Font.bold,
    color: '#0F172A',
    marginTop: margin(6),
    marginBottom: margin(10),
    lineHeight: verticalScale(30),
  },
  h2: {
    fontSize: font(20),
    fontFamily: Font.bold,
    color: '#111827',
    marginTop: margin(8),
    marginBottom: margin(8),
  },
  h3: {
    fontSize: font(18),
    fontFamily: Font.semiBold,
    color: '#1F2937',
    marginTop: margin(8),
    marginBottom: margin(6),
  },
  p: {
    marginBottom: margin(10),
  },
  a: {
    color: ACCENT,
    textDecorationLine: 'underline',
    fontFamily: Font.semiBold,
  },
  strong: { fontFamily: Font.bold },
  em: { fontStyle: 'italic' },

  ul: { paddingLeft: padding(18), marginBottom: verticalScale(8) },
  ol: { paddingLeft: padding(18), marginBottom: verticalScale(8) },
  li: { marginBottom: verticalScale(6) },

  blockquote: {
    backgroundColor: 'rgba(42,91,255,0.06)',
    borderLeftWidth: 4,
    borderLeftColor: ACCENT,
    paddingVertical: verticalScale(8),
    paddingHorizontal: padding(10),
    borderRadius: radius(8),
    color: '#334155',
    marginVertical: margin(10),
  },

  code: {
    fontFamily: 'monospace',
    backgroundColor: '#0F172A0D',
    paddingHorizontal: padding(6),
    paddingVertical: padding(4),
    borderRadius: radius(6),
    fontSize: font(13),
  },

  table: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: radius(8),
    marginVertical: margin(10),
    overflow: 'hidden',
  },
  th: {
    backgroundColor: '#F3F4F6',
    color: Color.Black,
    fontFamily: Font.semiBold,
    padding: padding(8),
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  td: {
    color: Color.Black,
    padding: padding(8),
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
};
