import React, { useCallback, useEffect, useRef } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Animated,
  Easing,
  Text,
} from 'react-native';
import { scale } from './Responsive';
import Color from './Color';

const { width, height } = Dimensions.get('window');

const Loader = ({
  visible = false,
  type = 'spinner', // spinner, dots, pulse, bounce, fade, rotate, scale, wave, bars, circle
  size = 'medium', // small, medium, large
  color = Color.theme1,
  backgroundColor = 'rgba(0,0,0,0.6)',
  text = '',
  textColor = '#333',
  containerStyle = {},
  animationDuration = 1000,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const animatedValue2 = useRef(new Animated.Value(0)).current;
  const animatedValue3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      startAnimation();
    }
  }, [visible, type, startAnimation]);

  const startAnimation = useCallback(() => {
    const createLoopAnimation = (
      animValue,
      duration = animationDuration,
      delay = 0,
    ) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(animValue, {
            toValue: 1,
            duration,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ]),
      );
    };

    switch (type) {
      case 'dots':
        Animated.parallel([
          createLoopAnimation(animatedValue, 600, 0),
          createLoopAnimation(animatedValue2, 600, 200),
          createLoopAnimation(animatedValue3, 600, 400),
        ]).start();
        break;
      case 'pulse':
      case 'bounce':
      case 'fade':
      case 'rotate':
      case 'scale':
        createLoopAnimation(animatedValue).start();
        break;
      case 'wave':
        Animated.parallel([
          createLoopAnimation(animatedValue, 800, 0),
          createLoopAnimation(animatedValue2, 800, 100),
          createLoopAnimation(animatedValue3, 800, 200),
        ]).start();
        break;
      case 'bars':
        Animated.parallel([
          createLoopAnimation(animatedValue, 500, 0),
          createLoopAnimation(animatedValue2, 500, 150),
          createLoopAnimation(animatedValue3, 500, 300),
        ]).start();
        break;
    }
  }, [animatedValue, animatedValue2, animatedValue3, animationDuration, type]);

  const getSizeValue = () => {
    switch (size) {
      case 'small':
        return scale(60);
      case 'large':
        return scale(120);
      default:
        return scale(80);
    }
  };

  const getSpinnerSize = () => {
    switch (size) {
      case 'small':
        return 'small';
      case 'large':
        return 'large';
      default:
        return 'large';
    }
  };

  const renderSpinner = () => (
    <ActivityIndicator size={getSpinnerSize()} color={color} />
  );

  const renderDots = () => {
    const dotSize = size === 'small' ? 8 : size === 'large' ? 16 : 12;

    const getDotScale = animValue =>
      animValue.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [0.8, 1.3, 0.8],
      });

    return (
      <View style={styles.dotsContainer}>
        <Animated.View
          style={[
            styles.dot,
            {
              width: dotSize,
              height: dotSize,
              backgroundColor: color,
              transform: [{ scale: getDotScale(animatedValue) }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.dot,
            {
              width: dotSize,
              height: dotSize,
              backgroundColor: color,
              transform: [{ scale: getDotScale(animatedValue2) }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.dot,
            {
              width: dotSize,
              height: dotSize,
              backgroundColor: color,
              transform: [{ scale: getDotScale(animatedValue3) }],
            },
          ]}
        />
      </View>
    );
  };

  const renderPulse = () => {
    const pulseScale = animatedValue.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [1, 1.3, 1],
    });

    const pulseOpacity = animatedValue.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [1, 0.7, 1],
    });

    return (
      <Animated.View
        style={[
          styles.pulseCircle,
          {
            width: getSizeValue() * 0.6,
            height: getSizeValue() * 0.6,
            backgroundColor: color,
            transform: [{ scale: pulseScale }],
            opacity: pulseOpacity,
          },
        ]}
      />
    );
  };

  const renderBounce = () => {
    const bounceY = animatedValue.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0, -20, 0],
    });

    return (
      <Animated.View
        style={[
          styles.bounceCircle,
          {
            width: getSizeValue() * 0.4,
            height: getSizeValue() * 0.4,
            backgroundColor: color,
            transform: [{ translateY: bounceY }],
          },
        ]}
      />
    );
  };

  const renderFade = () => {
    const fadeOpacity = animatedValue.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0.3, 1, 0.3],
    });

    return (
      <Animated.View
        style={[
          styles.fadeCircle,
          {
            width: getSizeValue() * 0.5,
            height: getSizeValue() * 0.5,
            backgroundColor: color,
            opacity: fadeOpacity,
          },
        ]}
      />
    );
  };

  const renderRotate = () => {
    const rotation = animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });

    return (
      <Animated.View
        style={[styles.rotateContainer, { transform: [{ rotate: rotation }] }]}
      >
        <View style={[styles.rotateDot, { backgroundColor: color }]} />
        <View
          style={[styles.rotateDot, { backgroundColor: color, opacity: 0.7 }]}
        />
        <View
          style={[styles.rotateDot, { backgroundColor: color, opacity: 0.4 }]}
        />
      </Animated.View>
    );
  };

  const renderScale = () => {
    const scaleValue = animatedValue.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0.5, 1.2, 0.5],
    });

    return (
      <Animated.View
        style={[
          styles.scaleSquare,
          {
            width: getSizeValue() * 0.4,
            height: getSizeValue() * 0.4,
            backgroundColor: color,
            transform: [{ scale: scaleValue }],
          },
        ]}
      />
    );
  };

  const renderWave = () => {
    const getWaveHeight = animValue =>
      animValue.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [10, 30, 10],
      });

    const barWidth = size === 'small' ? 4 : size === 'large' ? 8 : 6;

    return (
      <View style={styles.waveContainer}>
        <Animated.View
          style={[
            styles.waveBar,
            {
              width: barWidth,
              height: getWaveHeight(animatedValue),
              backgroundColor: color,
            },
          ]}
        />
        <Animated.View
          style={[
            styles.waveBar,
            {
              width: barWidth,
              height: getWaveHeight(animatedValue2),
              backgroundColor: color,
            },
          ]}
        />
        <Animated.View
          style={[
            styles.waveBar,
            {
              width: barWidth,
              height: getWaveHeight(animatedValue3),
              backgroundColor: color,
            },
          ]}
        />
      </View>
    );
  };

  const renderBars = () => {
    const getBarScale = animValue =>
      animValue.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [0.4, 1, 0.4],
      });

    const barWidth = size === 'small' ? 3 : size === 'large' ? 6 : 4;
    const barHeight = size === 'small' ? 20 : size === 'large' ? 40 : 30;

    return (
      <View style={styles.barsContainer}>
        <Animated.View
          style={[
            styles.bar,
            {
              width: barWidth,
              height: barHeight,
              backgroundColor: color,
              transform: [{ scaleY: getBarScale(animatedValue) }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.bar,
            {
              width: barWidth,
              height: barHeight,
              backgroundColor: color,
              transform: [{ scaleY: getBarScale(animatedValue2) }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.bar,
            {
              width: barWidth,
              height: barHeight,
              backgroundColor: color,
              transform: [{ scaleY: getBarScale(animatedValue3) }],
            },
          ]}
        />
      </View>
    );
  };

  const renderCircle = () => {
    const rotation = animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });

    const circleSize = getSizeValue() * 0.6;

    return (
      <Animated.View
        style={[
          styles.circleLoader,
          {
            width: circleSize,
            height: circleSize,
            borderColor: color,
            transform: [{ rotate: rotation }],
          },
        ]}
      />
    );
  };

  const renderLoader = () => {
    switch (type) {
      case 'spinner':
        return renderSpinner();
      case 'dots':
        return renderDots();
      case 'pulse':
        return renderPulse();
      case 'bounce':
        return renderBounce();
      case 'fade':
        return renderFade();
      case 'rotate':
        return renderRotate();
      case 'scale':
        return renderScale();
      case 'wave':
        return renderWave();
      case 'bars':
        return renderBars();
      case 'circle':
        return renderCircle();
      default:
        return renderSpinner();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={[styles.modalView, { backgroundColor }]}>
        <View
          style={[
            styles.mainView,
            containerStyle,
            { minHeight: getSizeValue() },
          ]}
        >
          {renderLoader()}
          {text ? (
            <Text style={[styles.loadingText, { color: textColor }]}>
              {text}
            </Text>
          ) : null}
        </View>
      </View>
    </Modal>
  );
};

export default Loader;

const styles = StyleSheet.create({
  modalView: {
    width,
    height,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainView: {
    minHeight: scale(100),
    minWidth: scale(100),
    borderRadius: scale(10),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    elevation: scale(5),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    paddingHorizontal: scale(20),
    paddingVertical: scale(15),
  },
  loadingText: {
    marginTop: scale(10),
    fontSize: scale(14),
    fontWeight: '500',
    textAlign: 'center',
  },
  // Dots loader styles
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: scale(50),
  },
  dot: {
    borderRadius: 50,
  },
  // Pulse loader styles
  pulseCircle: {
    borderRadius: 50,
  },
  // Bounce loader styles
  bounceCircle: {
    borderRadius: 50,
  },
  // Fade loader styles
  fadeCircle: {
    borderRadius: 50,
  },
  // Rotate loader styles
  rotateContainer: {
    width: scale(40),
    height: scale(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  rotateDot: {
    position: 'absolute',
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    top: 0,
  },
  // Scale loader styles
  scaleSquare: {
    borderRadius: scale(4),
  },
  // Wave loader styles
  waveContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    width: scale(40),
    height: scale(35),
  },
  waveBar: {
    borderRadius: scale(2),
  },
  // Bars loader styles
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: scale(30),
  },
  bar: {
    borderRadius: scale(1),
  },
  // Circle loader styles
  circleLoader: {
    borderWidth: scale(3),
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRadius: 50,
  },
});

// import React, { useCallback, useEffect, useRef } from 'react';
// import {
//   View,
//   Modal,
//   StyleSheet,
//   Dimensions,
//   ActivityIndicator,
//   Animated,
//   Easing,
//   Text,
// } from 'react-native';
// import { scale } from './Responsive';
// import Color from './Color';

// const { width, height } = Dimensions.get('window');

// const Loader = ({
//   visible = false,
//   type = 'spinner', // spinner, dots, pulse, bounce, fade, rotate, scale, wave, bars, circle, orbit, dualring
//   size = 'medium', // small, medium, large
//   color = Color.theme1,
//   backgroundColor = 'rgba(0,0,0,0.6)',
//   text = '',
//   textColor = '#333',
//   containerStyle = {},
//   animationDuration = 1000,
// }) => {
//   // Core animated values (for patterns)
//   const animatedValue = useRef(new Animated.Value(0)).current;
//   const animatedValue2 = useRef(new Animated.Value(0)).current;
//   const animatedValue3 = useRef(new Animated.Value(0)).current;

//   // Entry animations (overlay + card)
//   const overlayOpacity = useRef(new Animated.Value(0)).current;
//   const cardScale = useRef(new Animated.Value(0)).current;

//   // Track active loops to stop them on hide
//   const loopsRef = useRef([]);

//   useEffect(() => {
//     if (visible) {
//       // reset
//       animatedValue.setValue(0);
//       animatedValue2.setValue(0);
//       animatedValue3.setValue(0);
//       overlayOpacity.setValue(0);
//       cardScale.setValue(0);
//       // start entry
//       Animated.parallel([
//         Animated.timing(overlayOpacity, {
//           toValue: 1,
//           duration: 220,
//           easing: Easing.out(Easing.cubic),
//           useNativeDriver: true,
//         }),
//         Animated.spring(cardScale, {
//           toValue: 1,
//           stiffness: 210,
//           damping: 22,
//           mass: 0.9,
//           useNativeDriver: true,
//         }),
//       ]).start();
//       // start pattern loops
//       startAnimation();
//     } else {
//       // stop loops + reset
//       stopLoops();
//       animatedValue.stopAnimation();
//       animatedValue2.stopAnimation();
//       animatedValue3.stopAnimation();
//       overlayOpacity.setValue(0);
//       cardScale.setValue(0);
//     }
//     // cleanup if unmounted while animating
//     return () => {
//       stopLoops();
//     };
//   }, [visible, type, animationDuration]);

//   const stopLoops = () => {
//     loopsRef.current.forEach(a => a && a.stop && a.stop());
//     loopsRef.current = [];
//   };

//   const startAnimation = useCallback(() => {
//     stopLoops(); // safety

//     const createLoop = (animValue, duration = animationDuration, delay = 0, easing = Easing.linear) => {
//       const anim = Animated.loop(
//         Animated.sequence([
//           Animated.delay(delay),
//           Animated.timing(animValue, {
//             toValue: 1,
//             duration,
//             easing,
//             useNativeDriver: true,
//           }),
//           Animated.timing(animValue, {
//             toValue: 0,
//             duration: 0, // snap back
//             useNativeDriver: true,
//           }),
//         ])
//       );
//       loopsRef.current.push(anim);
//       return anim;
//     };

//     switch (type) {
//       case 'dots':
//         createLoop(animatedValue, 700, 0, Easing.inOut(Easing.quad)).start();
//         createLoop(animatedValue2, 700, 180, Easing.inOut(Easing.quad)).start();
//         createLoop(animatedValue3, 700, 360, Easing.inOut(Easing.quad)).start();
//         break;

//       case 'pulse':
//       case 'bounce':
//       case 'fade':
//       case 'rotate':
//       case 'scale':
//       case 'circle':
//         createLoop(animatedValue).start();
//         break;

//       case 'wave':
//         createLoop(animatedValue, 800, 0, Easing.inOut(Easing.quad)).start();
//         createLoop(animatedValue2, 800, 120, Easing.inOut(Easing.quad)).start();
//         createLoop(animatedValue3, 800, 240, Easing.inOut(Easing.quad)).start();
//         break;

//       case 'bars':
//         createLoop(animatedValue, 520, 0, Easing.inOut(Easing.cubic)).start();
//         createLoop(animatedValue2, 520, 120, Easing.inOut(Easing.cubic)).start();
//         createLoop(animatedValue3, 520, 240, Easing.inOut(Easing.cubic)).start();
//         break;

//       // NEW: orbit (three dots orbiting the center)
//       case 'orbit':
//         createLoop(animatedValue, 1400, 0, Easing.linear).start();
//         break;

//       // NEW: dual counter-rotating rings
//       case 'dualring':
//         createLoop(animatedValue, 900, 0, Easing.linear).start();  // outer
//         createLoop(animatedValue2, 1200, 0, Easing.linear).start(); // inner
//         break;

//       default:
//         // spinner uses native ActivityIndicator (no loop needed)
//         break;
//     }
//   }, [type, animationDuration]);

//   // Sizes
//   const getSizeValue = () => {
//     switch (size) {
//       case 'small':
//         return scale(60);
//       case 'large':
//         return scale(120);
//       default:
//         return scale(80);
//     }
//   };
//   const getSpinnerSize = () => (size === 'small' ? 'small' : 'large');

//   // ================== RENDERERS ==================

//   const renderSpinner = () => <ActivityIndicator size={getSpinnerSize()} color={color} />;

//   const renderDots = () => {
//     const dotSize = size === 'small' ? 8 : size === 'large' ? 16 : 12;
//     const scaleA = animatedValue.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.8, 1.3, 0.8] });
//     const scaleB = animatedValue2.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.8, 1.3, 0.8] });
//     const scaleC = animatedValue3.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.8, 1.3, 0.8] });
//     return (
//       <View style={styles.dotsContainer}>
//         <Animated.View style={[styles.dot, { width: dotSize, height: dotSize, backgroundColor: color, transform: [{ scale: scaleA }] }]} />
//         <Animated.View style={[styles.dot, { width: dotSize, height: dotSize, backgroundColor: color, transform: [{ scale: scaleB }] }]} />
//         <Animated.View style={[styles.dot, { width: dotSize, height: dotSize, backgroundColor: color, transform: [{ scale: scaleC }] }]} />
//       </View>
//     );
//   };

//   const renderPulse = () => {
//     const pulseScale = animatedValue.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.28, 1] });
//     const pulseOpacity = animatedValue.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.75, 1] });
//     return (
//       <Animated.View
//         style={[
//           styles.pulseCircle,
//           {
//             width: getSizeValue() * 0.6,
//             height: getSizeValue() * 0.6,
//             backgroundColor: color,
//             transform: [{ scale: pulseScale }],
//             opacity: pulseOpacity,
//           },
//         ]}
//       />
//     );
//   };

//   const renderBounce = () => {
//     const bounceY = animatedValue.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -16, 0] });
//     return (
//       <Animated.View
//         style={[
//           styles.bounceCircle,
//           {
//             width: getSizeValue() * 0.4,
//             height: getSizeValue() * 0.4,
//             backgroundColor: color,
//             transform: [{ translateY: bounceY }],
//           },
//         ]}
//       />
//     );
//   };

//   const renderFade = () => {
//     const fadeOpacity = animatedValue.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.35, 1, 0.35] });
//     return (
//       <Animated.View
//         style={[
//           styles.fadeCircle,
//           {
//             width: getSizeValue() * 0.5,
//             height: getSizeValue() * 0.5,
//             backgroundColor: color,
//             opacity: fadeOpacity,
//           },
//         ]}
//       />
//     );
//   };

//   const renderRotate = () => {
//     const rotation = animatedValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
//     return (
//       <Animated.View style={[styles.rotateContainer, { transform: [{ rotate: rotation }] }]}>
//         <View style={[styles.rotateDot, { backgroundColor: color }]} />
//         <View style={[styles.rotateDot, { backgroundColor: color, opacity: 0.7 }]} />
//         <View style={[styles.rotateDot, { backgroundColor: color, opacity: 0.4 }]} />
//       </Animated.View>
//     );
//   };

//   const renderScale = () => {
//     const scaleValue = animatedValue.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.6, 1.2, 0.6] });
//     return (
//       <Animated.View
//         style={[
//           styles.scaleSquare,
//           {
//             width: getSizeValue() * 0.4,
//             height: getSizeValue() * 0.4,
//             backgroundColor: color,
//             transform: [{ scale: scaleValue }],
//           },
//         ]}
//       />
//     );
//   };

//   const renderWave = () => {
//     const getWaveHeight = v => v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [10, 30, 10] });
//     const barWidth = size === 'small' ? 4 : size === 'large' ? 8 : 6;
//     return (
//       <View style={styles.waveContainer}>
//         <Animated.View style={[styles.waveBar, { width: barWidth, height: getWaveHeight(animatedValue), backgroundColor: color }]} />
//         <Animated.View style={[styles.waveBar, { width: barWidth, height: getWaveHeight(animatedValue2), backgroundColor: color }]} />
//         <Animated.View style={[styles.waveBar, { width: barWidth, height: getWaveHeight(animatedValue3), backgroundColor: color }]} />
//       </View>
//     );
//   };

//   const renderBars = () => {
//     const getBarScale = v => v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.5, 1, 0.5] });
//     const barWidth = size === 'small' ? 3 : size === 'large' ? 6 : 4;
//     const barHeight = size === 'small' ? 20 : size === 'large' ? 40 : 30;
//     return (
//       <View style={styles.barsContainer}>
//         <Animated.View style={[styles.bar, { width: barWidth, height: barHeight, backgroundColor: color, transform: [{ scaleY: getBarScale(animatedValue) }] }]} />
//         <Animated.View style={[styles.bar, { width: barWidth, height: barHeight, backgroundColor: color, transform: [{ scaleY: getBarScale(animatedValue2) }] }]} />
//         <Animated.View style={[styles.bar, { width: barWidth, height: barHeight, backgroundColor: color, transform: [{ scaleY: getBarScale(animatedValue3) }] }]} />
//       </View>
//     );
//   };

//   const renderCircle = () => {
//     const rotation = animatedValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
//     const circleSize = getSizeValue() * 0.6;
//     return (
//       <Animated.View
//         style={[
//           styles.circleLoader,
//           {
//             width: circleSize,
//             height: circleSize,
//             borderColor: color,
//             transform: [{ rotate: rotation }],
//           },
//         ]}
//       />
//     );
//   };

//   // NEW: Orbiting dots (modern)
//   const renderOrbit = () => {
//     const s = getSizeValue();
//     const rotation = animatedValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
//     const radius = s * 0.32;
//     const dot = (opacity = 1) => ({
//       width: s * 0.12,
//       height: s * 0.12,
//       borderRadius: s * 0.06,
//       backgroundColor: color,
//       opacity,
//     });

//     const Orb = ({ angle = 0, opacity = 1 }) => (
//       <View
//         style={{
//           position: 'absolute',
//           width: s,
//           height: s,
//           alignItems: 'center',
//           justifyContent: 'flex-start',
//           transform: [{ rotate: `${angle}deg` }],
//         }}
//       >
//         <View style={[{ transform: [{ translateY: -radius }] }, dot(opacity)]} />
//       </View>
//     );

//     return (
//       <Animated.View style={{ width: s, height: s, transform: [{ rotate: rotation }] }}>
//         <View
//           style={{
//             position: 'absolute',
//             width: s * 0.08,
//             height: s * 0.08,
//             borderRadius: s * 0.04,
//             backgroundColor: color,
//             top: s * 0.46,
//             left: s * 0.46,
//           }}
//         />
//         <Orb angle={0} opacity={1} />
//         <Orb angle={120} opacity={0.7} />
//         <Orb angle={240} opacity={0.45} />
//       </Animated.View>
//     );
//   };

//   // NEW: Dual counter-rotating rings (clean, modern)
//   const renderDualRing = () => {
//     const s = getSizeValue();
//     const rotationA = animatedValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
//     const rotationB = animatedValue2.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-360deg'] });
//     const ringW = Math.max(2, Math.round(s * 0.06));

//     const Ring = ({ sizeMul, sides = ['top', 'right'] as any, rotate }) => {
//       const dim = s * sizeMul;
//       const base = {
//         width: dim,
//         height: dim,
//         borderRadius: dim / 2,
//         borderWidth: ringW,
//         borderColor: 'transparent',
//       };
//       const style = {
//         ...base,
//         borderLeftColor: color,
//         borderBottomColor: color,
//       };
//       return (
//         <Animated.View style={{ transform: [{ rotate }], alignItems: 'center', justifyContent: 'center' }}>
//           <View style={style} />
//         </Animated.View>
//       );
//     };

//     return (
//       <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
//         <Animated.View style={{ transform: [{ rotate: rotationA }] }}>
//           <View
//             style={{
//               width: s,
//               height: s,
//               borderRadius: s / 2,
//               borderWidth: ringW,
//               borderColor: 'transparent',
//               borderLeftColor: color,
//               borderBottomColor: color,
//               opacity: 0.9,
//             }}
//           />
//         </Animated.View>

//         <Animated.View style={{ position: 'absolute', transform: [{ rotate: rotationB }] }}>
//           <View
//             style={{
//               width: s * 0.7,
//               height: s * 0.7,
//               borderRadius: (s * 0.7) / 2,
//               borderWidth: ringW,
//               borderColor: 'transparent',
//               borderRightColor: color,
//               borderTopColor: color,
//               opacity: 0.6,
//             }}
//           />
//         </Animated.View>
//       </View>
//     );
//   };

//   const renderLoader = () => {
//     switch (type) {
//       case 'spinner':
//         return renderSpinner();
//       case 'dots':
//         return renderDots();
//       case 'pulse':
//         return renderPulse();
//       case 'bounce':
//         return renderBounce();
//       case 'fade':
//         return renderFade();
//       case 'rotate':
//         return renderRotate();
//       case 'scale':
//         return renderScale();
//       case 'wave':
//         return renderWave();
//       case 'bars':
//         return renderBars();
//       case 'circle':
//         return renderCircle();
//       case 'orbit':
//         return renderOrbit();
//       case 'dualring':
//         return renderDualRing();
//       default:
//         return renderSpinner();
//     }
//   };

//   const sCard = cardScale.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] });

//   return (
//     <Modal visible={visible} transparent animationType="none">
//       <Animated.View style={[styles.modalView, { backgroundColor, opacity: overlayOpacity }]}>
//         <Animated.View
//           style={[
//             styles.mainView,
//             containerStyle,
//             {
//               transform: [{ scale: sCard }],
//               // iOS shadow gets a tiny breathe as it scales (Android uses elevation)
//               shadowOpacity: overlayOpacity.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.25] }),
//             },
//           ]}
//         >
//           {renderLoader()}
//           {text ? <Text style={[styles.loadingText, { color: textColor }]}>{text}</Text> : null}
//         </Animated.View>
//       </Animated.View>
//     </Modal>
//   );
// };

// export default Loader;

// const styles = StyleSheet.create({
//   modalView: {
//     width,
//     height,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   mainView: {
//     minHeight: scale(100),
//     minWidth: scale(100),
//     borderRadius: scale(14),
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#FFFFFF',
//     elevation: scale(6),
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 0.22,
//     shadowRadius: 10,
//     paddingHorizontal: scale(22),
//     paddingVertical: scale(18),
//   },
//   loadingText: {
//     marginTop: scale(10),
//     fontSize: scale(14),
//     fontWeight: '600',
//     textAlign: 'center',
//     letterSpacing: 0.2,
//   },

//   // Dots
//   dotsContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     width: scale(50),
//   },
//   dot: { borderRadius: 50 },

//   // Pulse
//   pulseCircle: { borderRadius: 50 },

//   // Bounce
//   bounceCircle: { borderRadius: 50 },

//   // Fade
//   fadeCircle: { borderRadius: 50 },

//   // Rotate cluster
//   rotateContainer: {
//     width: scale(40),
//     height: scale(40),
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   rotateDot: {
//     position: 'absolute',
//     width: scale(8),
//     height: scale(8),
//     borderRadius: scale(4),
//     top: 0,
//   },

//   // Scale
//   scaleSquare: { borderRadius: scale(4) },

//   // Wave
//   waveContainer: {
//     flexDirection: 'row',
//     alignItems: 'flex-end',
//     justifyContent: 'space-between',
//     width: scale(40),
//     height: scale(35),
//   },
//   waveBar: { borderRadius: scale(2) },

//   // Bars
//   barsContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     width: scale(30),
//   },
//   bar: { borderRadius: scale(1) },

//   // Circle (single arc)
//   circleLoader: {
//     borderWidth: scale(3),
//     borderTopColor: 'transparent',
//     borderRightColor: 'transparent',
//     borderBottomColor: 'transparent',
//     borderRadius: 50,
//   },
// });

// {/* <Loader visible={true} type="orbit" color="#4F46E5" text="Loading..." />
// <Loader visible={true} type="dualring" color="#16A34A" size="large" /> */}
