// import { Dimensions, Platform, PixelRatio } from 'react-native';

// // Device dimensions
// const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// // Design dimensions (update these based on your design mockup)
// const DESIGN_WIDTH = 375; // iPhone X/11/12/13 width
// const DESIGN_HEIGHT = 812; // iPhone X/11/12/13 height

// // Scale ratios
// const WIDTH_SCALE = SCREEN_WIDTH / DESIGN_WIDTH;
// const HEIGHT_SCALE = SCREEN_HEIGHT / DESIGN_HEIGHT;

// // Device info
// export const deviceInfo = {
//   width: SCREEN_WIDTH,
//   height: SCREEN_HEIGHT,
//   isIOS: Platform.OS === 'ios',
//   isAndroid: Platform.OS === 'android',
//   isTablet: SCREEN_HEIGHT / SCREEN_WIDTH < 1.6,
//   pixelRatio: PixelRatio.get(),
//   fontScale: PixelRatio.getFontScale(),
// };

// // Platform check
// export const platform = Platform.OS;

// // Core scaling functions
// export const scale = size => {
//   const scaledSize = size * WIDTH_SCALE;
//   return Math.round(PixelRatio.roundToNearestPixel(scaledSize));
// };

// export const verticalScale = size => {
//   const scaledSize = size * HEIGHT_SCALE;
//   return Math.round(PixelRatio.roundToNearestPixel(scaledSize));
// };

// export const moderateScale = (size, factor = 0.5) => {
//   const scaledSize = size + (scale(size) - size) * factor;
//   return Math.round(PixelRatio.roundToNearestPixel(scaledSize));
// };

// export const fontSize = size => {
//   const scaledSize = moderateScale(size, 0.3);
//   return Math.round(scaledSize / deviceInfo.fontScale);
// };

// // Percentage-based dimensions
// export const wp = percentage => {
//   const value = (percentage * SCREEN_WIDTH) / 100;
//   return Math.round(PixelRatio.roundToNearestPixel(value));
// };

// export const hp = percentage => {
//   const value = (percentage * SCREEN_HEIGHT) / 100;
//   return Math.round(PixelRatio.roundToNearestPixel(value));
// };

// // Width utilities - accepts both predefined sizes and custom values
// export const width = value => {
//   if (typeof value === 'number') {
//     return scale(value); // Custom pixel value
//   }

//   const predefined = {
//     xs: scale(20),
//     sm: scale(40),
//     md: scale(60),
//     lg: scale(80),
//     xl: scale(100),
//     xxl: scale(120),
//     full: SCREEN_WIDTH,
//     half: SCREEN_WIDTH / 2,
//     quarter: SCREEN_WIDTH / 4,
//     third: SCREEN_WIDTH / 3,
//   };

//   return predefined[value] || scale(value);
// };

// // Height utilities - accepts both predefined sizes and custom values
// export const height = value => {
//   if (typeof value === 'number') {
//     return verticalScale(value); // Custom pixel value
//   }

//   const predefined = {
//     xs: verticalScale(20),
//     sm: verticalScale(40),
//     md: verticalScale(60),
//     lg: verticalScale(80),
//     xl: verticalScale(100),
//     xxl: verticalScale(120),
//     full: SCREEN_HEIGHT,
//     half: SCREEN_HEIGHT / 2,
//     quarter: SCREEN_HEIGHT / 4,
//     third: SCREEN_HEIGHT / 3,
//   };

//   return predefined[value] || verticalScale(value);
// };

// // Padding utilities - accepts both predefined sizes and custom values
// export const padding = value => {
//   if (typeof value === 'number') {
//     return scale(value); // Custom pixel value
//   }

//   const predefined = {
//     xs: scale(4),
//     sm: scale(8),
//     md: scale(12),
//     lg: scale(16),
//     xl: scale(20),
//     xxl: scale(24),
//   };

//   return predefined[value] || scale(value);
// };

// // Margin utilities - accepts both predefined sizes and custom values
// export const margin = value => {
//   if (typeof value === 'number') {
//     return scale(value); // Custom pixel value
//   }

//   const predefined = {
//     xs: scale(4),
//     sm: scale(8),
//     md: scale(12),
//     lg: scale(16),
//     xl: scale(20),
//     xxl: scale(24),
//   };

//   return predefined[value] || scale(value);
// };

// // Font size utilities - accepts both predefined sizes and custom values
// export const font = value => {
//   if (typeof value === 'number') {
//     return fontSize(value); // Custom pixel value
//   }

//   const predefined = {
//     xs: fontSize(10),
//     sm: fontSize(12),
//     md: fontSize(14),
//     lg: fontSize(16),
//     xl: fontSize(18),
//     xxl: fontSize(20),
//     title: fontSize(24),
//     heading: fontSize(28),
//     display: fontSize(32),
//   };

//   return predefined[value] || fontSize(value);
// };

// // Border radius utilities - accepts both predefined sizes and custom values
// export const radius = value => {
//   if (typeof value === 'number') {
//     return scale(value); // Custom pixel value
//   }

//   const predefined = {
//     xs: scale(2),
//     sm: scale(4),
//     md: scale(8),
//     lg: scale(12),
//     xl: scale(16),
//     xxl: scale(20),
//     round: scale(50),
//     circle: scale(999),
//   };

//   return predefined[value] || scale(value);
// };

// // Icon size utilities - accepts both predefined sizes and custom values
// export const icon = value => {
//   if (typeof value === 'number') {
//     return scale(value); // Custom pixel value
//   }

//   const predefined = {
//     xs: scale(12),
//     sm: scale(16),
//     md: scale(20),
//     lg: scale(24),
//     xl: scale(28),
//     xxl: scale(32),
//   };

//   return predefined[value] || scale(value);
// };

// // Spacing utilities for gaps, margins, paddings
// export const space = value => {
//   if (typeof value === 'number') {
//     return scale(value); // Custom pixel value
//   }

//   const predefined = {
//     xs: scale(2),
//     sm: scale(4),
//     md: scale(8),
//     lg: scale(12),
//     xl: scale(16),
//     xxl: scale(20),
//     xxxl: scale(24),
//   };

//   return predefined[value] || scale(value);
// };

// // Layout utilities
// export const layout = {
//   // Safe area approximations
//   statusBarHeight: deviceInfo.isIOS ? (SCREEN_HEIGHT >= 812 ? 44 : 20) : 0,
//   bottomSafeArea: deviceInfo.isIOS ? (SCREEN_HEIGHT >= 812 ? 34 : 0) : 0,

//   // Common dimensions
//   headerHeight: verticalScale(60),
//   tabBarHeight:
//     verticalScale(60) +
//     (deviceInfo.isIOS ? (SCREEN_HEIGHT >= 812 ? 34 : 0) : 0),
//   buttonHeight: verticalScale(48),
//   inputHeight: verticalScale(44),

//   // Screen dimensions
//   screenWidth: SCREEN_WIDTH,
//   screenHeight: SCREEN_HEIGHT,
//   contentWidth: SCREEN_WIDTH - scale(32), // With default padding
// };

// // Responsive breakpoints
// export const breakpoints = {
//   isSmallDevice: SCREEN_WIDTH < 350,
//   isMediumDevice: SCREEN_WIDTH >= 350 && SCREEN_WIDTH < 414,
//   isLargeDevice: SCREEN_WIDTH >= 414,
//   isTablet: deviceInfo.isTablet,
// };

// // Utility functions for conditional styling
// export const responsive = {
//   // Choose value based on device size
//   byDevice: (small, medium, large) => {
//     if (breakpoints.isSmallDevice) return small;
//     if (breakpoints.isMediumDevice) return medium;
//     return large;
//   },

//   // Choose value based on platform
//   byPlatform: (ios, android) => {
//     return deviceInfo.isIOS ? ios : android;
//   },

//   // Choose value based on tablet/phone
//   byDeviceType: (phone, tablet) => {
//     return deviceInfo.isTablet ? tablet : phone;
//   },
// };

// // Hit slop utilities
// export const hitSlop = value => {
//   const size = typeof value === 'number' ? scale(value) : scale(8);
//   return { top: size, bottom: size, left: size, right: size };
// };

// // Shadow utilities
// export const shadow = value => {
//   if (typeof value === 'number') {
//     return {
//       shadowColor: '#000',
//       shadowOffset: { width: 0, height: scale(value / 2) },
//       shadowOpacity: 0.25,
//       shadowRadius: scale(value),
//       elevation: value,
//     };
//   }

//   const predefined = {
//     sm: {
//       shadowColor: '#000',
//       shadowOffset: { width: 0, height: scale(1) },
//       shadowOpacity: 0.18,
//       shadowRadius: scale(1),
//       elevation: 1,
//     },
//     md: {
//       shadowColor: '#000',
//       shadowOffset: { width: 0, height: scale(2) },
//       shadowOpacity: 0.25,
//       shadowRadius: scale(3.84),
//       elevation: 5,
//     },
//     lg: {
//       shadowColor: '#000',
//       shadowOffset: { width: 0, height: scale(4) },
//       shadowOpacity: 0.3,
//       shadowRadius: scale(4.65),
//       elevation: 8,
//     },
//   };

//   return predefined[value] || predefined.md;
// };

// export default {
//   // Core scaling functions
//   scale,
//   verticalScale,
//   moderateScale,
//   wp,
//   hp,
//   fontSize,

//   // Utility functions
//   width,
//   height,
//   padding,
//   margin,
//   font,
//   radius,
//   icon,
//   space,
//   hitSlop,
//   shadow,

//   // Utility objects
//   layout,
//   breakpoints,
//   responsive,
//   deviceInfo,
//   platform,
// };

// responsive.js (no TypeScript)

import { Dimensions, Platform, PixelRatio } from 'react-native';

/* ----------------------------- Config & Helpers ---------------------------- */

// Default guideline (can be changed at runtime via setDesignSize)
let GUIDELINE = { width: 375, height: 812 };

// Clamp helper
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

// Round once (prevents tiny jitter)
const rpx = v => Math.round(PixelRatio.roundToNearestPixel(v));

// Min-dp threshold commonly used to flag tablets
const TABLET_MIN_SHORT_DP = 600;

// Global, updated on rotate / resize
let { width: SW, height: SH } = Dimensions.get('window');

const recalc = () => {
  const { width, height } = Dimensions.get('window');
  SW = width;
  SH = height;
};

// Listen for orientation/size changes (RN >= 0.65 uses addEventListener)
Dimensions.addEventListener?.('change', recalc);

/* --------------------------------- Metrics -------------------------------- */

const deviceInfo = {
  get width() {
    return SW;
  },
  get height() {
    return SH;
  },
  get isIOS() {
    return Platform.OS === 'ios';
  },
  get isAndroid() {
    return Platform.OS === 'android';
  },
  // Tablet: shortest dp >= 600 is a safer heuristic than aspect ratio
  get isTablet() {
    return Math.min(SW, SH) >= TABLET_MIN_SHORT_DP;
  },
  get pixelRatio() {
    return PixelRatio.get();
  },
  get fontScale() {
    return PixelRatio.getFontScale();
  },
  get aspectRatio() {
    return SW / SH;
  },
  // Portrait/Landscape flags
  get isPortrait() {
    return SH >= SW;
  },
  get isLandscape() {
    return SW > SH;
  },
};

// Optional: switch guideline per screen/design without editing the file
export const setDesignSize = (w, h) => {
  if (typeof w === 'number' && typeof h === 'number' && w > 0 && h > 0) {
    GUIDELINE = { width: w, height: h };
  }
};

/* ------------------------------- Core Scales ------------------------------- */
/**
 * We compute 4 scales:
 * - scaleW: width-based
 * - scaleH: height-based
 * - scaleMin: conservative (useful for font sizes)
 * - scaleMax: expansive (rarely needed, but available)
 *
 * Then we expose ergonomic helpers that:
 * - clamp for tiny devices (e.g., 320w) and huge tablets/TVs
 * - slightly boost phone vertical spacing vs. tablet
 * - respect accessibility fontScale while letting you cap it
 */

const baseScaleW = () => SW / GUIDELINE.width;
const baseScaleH = () => SH / GUIDELINE.height;
const scaleMinRaw = () => Math.min(baseScaleW(), baseScaleH());
const scaleMaxRaw = () => Math.max(baseScaleW(), baseScaleH());

// Reasonable clamps to avoid extremes (tweak to taste)
const CLAMPS = {
  width: { min: 0.85, max: 1.35 },
  height: { min: 0.85, max: 1.4 },
  min: { min: 0.85, max: 1.25 },
  max: { min: 0.9, max: 1.6 },
};

const scaleWFactor = () =>
  clamp(baseScaleW(), CLAMPS.width.min, CLAMPS.width.max);
const scaleHFactor = () =>
  clamp(baseScaleH(), CLAMPS.height.min, CLAMPS.height.max);
const scaleMinFactor = () =>
  clamp(scaleMinRaw(), CLAMPS.min.min, CLAMPS.min.max);
const scaleMaxFactor = () =>
  clamp(scaleMaxRaw(), CLAMPS.max.min, CLAMPS.max.max);

// Primary APIs (numbers in dp)
export const scale = size => rpx(size * scaleWFactor());
export const verticalScale = size => {
  // Slightly different vertical feel for phones vs tablets
  const f = deviceInfo.isTablet ? scaleMinFactor() : scaleHFactor();
  return rpx(size * f);
};

/**
 * moderateScale:
 * - Similar to your previous API but driven by width scale baseline
 * - factor: 0..1 (0: no scaling, 1: full width scale)
 * - On tablets we default to a bit lower factor to avoid comically large UI
 */
export const moderateScale = (size, factor) => {
  const defaultFactor = deviceInfo.isTablet ? 0.35 : 0.5;
  const f = typeof factor === 'number' ? factor : defaultFactor;
  const sw = scaleWFactor();
  return rpx(size + (size * sw - size) * f);
};

/**
 * fontSize:
 * - Uses a conservative scale (scaleMin) to avoid overly big/small text
 * - Respects accessibility fontScale but lets you cap the max bump
 * - caps: limit how much accessibility can increase/decrease
 */
export const fontSize = (
  size,
  { maxAccessibilityBump = 1.3, minAccessibilityBump = 0.9 } = {},
) => {
  const base = rpx(size * scaleMinFactor());
  const fs = deviceInfo.fontScale || 1;
  // Clamp the final accessibility impact
  const acc = clamp(fs, minAccessibilityBump, maxAccessibilityBump);
  return rpx(base / acc);
};

/* ---------------------------- Percentage helpers --------------------------- */

const parsePercent = (value, total) => {
  if (typeof value === 'string' && value.trim().endsWith('%')) {
    const n = parseFloat(value);
    if (!isNaN(n)) return (n / 100) * total;
  }
  if (typeof value === 'number') return value; // raw px -> scale later
  return 0;
};

export const wp = v => rpx(parsePercent(v, SW));
export const hp = v => rpx(parsePercent(v, SH));

/* ----------------------------- Predefined helpers -------------------------- */

const predefinedFactory = (scaleFunc, map) => value => {
  if (typeof value === 'number') return scaleFunc(value);
  return map[value] ?? scaleFunc(value);
};

// Width / Height (support numbers or named keys)
export const width = predefinedFactory(scale, {
  xs: scale(20),
  sm: scale(40),
  md: scale(60),
  lg: scale(80),
  xl: scale(100),
  xxl: scale(120),
  full: () => SW,
  half: () => SW / 2,
  quarter: () => SW / 4,
  third: () => SW / 3,
});

export const height = predefinedFactory(verticalScale, {
  xs: verticalScale(20),
  sm: verticalScale(40),
  md: verticalScale(60),
  lg: verticalScale(80),
  xl: verticalScale(100),
  xxl: verticalScale(120),
  full: () => SH,
  half: () => SH / 2,
  quarter: () => SH / 4,
  third: () => SH / 3,
});

export const padding = predefinedFactory(moderateScale, {
  xs: moderateScale(4),
  sm: moderateScale(8),
  md: moderateScale(12),
  lg: moderateScale(16),
  xl: moderateScale(20),
  xxl: moderateScale(24),
});

export const margin = predefinedFactory(moderateScale, {
  xs: moderateScale(4),
  sm: moderateScale(8),
  md: moderateScale(12),
  lg: moderateScale(16),
  xl: moderateScale(20),
  xxl: moderateScale(24),
});

export const font = value => {
  if (typeof value === 'number') return fontSize(value);
  const map = {
    xs: fontSize(10),
    sm: fontSize(12),
    md: fontSize(14),
    lg: fontSize(16),
    xl: fontSize(18),
    xxl: fontSize(20),
    title: fontSize(24),
    heading: fontSize(28),
    display: fontSize(32),
  };
  return map[value] ?? fontSize(value);
};

export const radius = predefinedFactory(scale, {
  xs: scale(2),
  sm: scale(4),
  md: scale(8),
  lg: scale(12),
  xl: scale(16),
  xxl: scale(20),
  round: scale(50),
  circle: scale(999),
});

export const icon = predefinedFactory(scale, {
  xs: scale(12),
  sm: scale(16),
  md: scale(20),
  lg: scale(24),
  xl: scale(28),
  xxl: scale(32),
});

export const space = predefinedFactory(moderateScale, {
  xs: moderateScale(2),
  sm: moderateScale(4),
  md: moderateScale(8),
  lg: moderateScale(12),
  xl: moderateScale(16),
  xxl: moderateScale(20),
  xxxl: moderateScale(24),
});

/* --------------------------------- Layout ---------------------------------- */

export const layout = {
  // These recompute live via getters so they’re always fresh after rotation
  get statusBarHeight() {
    // Approx only; prefer react-native-safe-area-context if available
    if (deviceInfo.isIOS) return SH >= 812 ? 44 : 20;
    return 0;
  },
  get bottomSafeArea() {
    if (deviceInfo.isIOS) return SH >= 812 ? 34 : 0;
    return 0;
  },
  get headerHeight() {
    return verticalScale(60);
  },
  get tabBarHeight() {
    return verticalScale(60) + this.bottomSafeArea;
  },
  get buttonHeight() {
    return verticalScale(48);
  },
  get inputHeight() {
    return verticalScale(44);
  },
  get screenWidth() {
    return SW;
  },
  get screenHeight() {
    return SH;
  },
  get contentWidth() {
    return SW - scale(32);
  },
};

/* ------------------------------- Breakpoints -------------------------------- */

export const breakpoints = {
  get isSmallDevice() {
    return SW < 350;
  },
  get isMediumDevice() {
    return SW >= 350 && SW < 414;
  },
  get isLargeDevice() {
    return SW >= 414;
  },
  get isTablet() {
    return deviceInfo.isTablet;
  },
};

/* ---------------------- Conditional helpers (responsive) -------------------- */

export const responsive = {
  byDevice: (small, medium, large) => {
    if (breakpoints.isSmallDevice) return small;
    if (breakpoints.isMediumDevice) return medium;
    return large;
  },
  byPlatform: (ios, android) => (deviceInfo.isIOS ? ios : android),
  byDeviceType: (phone, tablet) => (deviceInfo.isTablet ? tablet : phone),
  byOrientation: (portrait, landscape) =>
    deviceInfo.isLandscape ? landscape : portrait,
};

/* ------------------------------ Touch helpers -------------------------------- */

export const hitSlop = value => {
  const size =
    typeof value === 'number' ? moderateScale(value) : moderateScale(8);
  return { top: size, bottom: size, left: size, right: size };
};

/* --------------------------------- Shadow ---------------------------------- */

export const shadow = value => {
  // iOS shadow + Android elevation
  if (typeof value === 'number') {
    const y = scale(Math.max(1, value / 2));
    return {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: y },
      shadowOpacity: 0.25,
      shadowRadius: scale(value),
      elevation: Math.max(1, Math.floor(value)),
    };
  }
  const sm = {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: scale(1) },
    shadowOpacity: 0.18,
    shadowRadius: scale(1),
    elevation: 1,
  };
  const md = {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: scale(2) },
    shadowOpacity: 0.25,
    shadowRadius: scale(3.84),
    elevation: 5,
  };
  const lg = {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: scale(4) },
    shadowOpacity: 0.3,
    shadowRadius: scale(4.65),
    elevation: 8,
  };
  return { sm, md, lg }[value] ?? md;
};

/* ----------------------------- Optional React Hook -------------------------- */
/**
 * If you want live values inside components without manually wiring listeners:
 * const { w, h, isTablet } = useResponsive();
 */
export const useResponsive = () => {
  // Use the built-in hook for automatic updates in components
  // (We keep listeners at module level for non-React callers)
  const { width, height } = require('react-native').useWindowDimensions();
  // Derived flags recompute on every render
  const shortest = Math.min(width, height);
  const isTablet = shortest >= TABLET_MIN_SHORT_DP;
  return {
    w: width,
    h: height,
    isTablet,
    isPortrait: height >= width,
    isLandscape: width > height,
    aspectRatio: width / height,
  };
};

/* --------------------------------- Exports ---------------------------------- */

export const platform = Platform.OS;

export default {
  // scales
  scale,
  verticalScale,
  moderateScale,
  fontSize,
  wp,
  hp,

  // utils
  width,
  height,
  padding,
  margin,
  font,
  radius,
  icon,
  space,
  hitSlop,
  shadow,

  // state
  layout,
  breakpoints,
  responsive,
  deviceInfo,
  platform,

  // config & hook
  setDesignSize,
  useResponsive,
};
