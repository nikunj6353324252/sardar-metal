import React from 'react';
import {
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  ActivityIndicator,
} from 'react-native';

const { width, height } = Dimensions.get('window');

const CustomButton = ({
  // Basic props
  title = 'Button',
  onPress,
  disabled = false,
  loading = false,

  // Button styling
  buttonWidth = width * 0.8,
  buttonHeight = height * 0.06,
  buttonColor,
  backgroundColor = '#007AFF',

  // Text styling
  fontSize = 16,
  fontColor,
  textColor = '#FFFFFF',
  fontFamily,
  fontWeight = '600',
  textTransform = 'none',
  textAlign = 'center',

  // Spacing props
  margin,
  marginTop,
  marginBottom,
  marginLeft,
  marginRight,
  marginHorizontal,
  marginVertical,
  padding,
  paddingTop,
  paddingBottom,
  paddingLeft,
  paddingRight,
  paddingHorizontal = 0,
  paddingVertical = 0,

  // Border props
  borderRadius = 8,
  borderTopLeftRadius,
  borderTopRightRadius,
  borderBottomLeftRadius,
  borderBottomRightRadius,
  borderWidth,
  borderColor,
  borderStyle = 'solid',

  // Shadow and elevation
  elevation,
  shadowColor = '#000',
  shadowOffset = { width: 0, height: 2 },
  shadowOpacity = 0.25,
  shadowRadius = 3.84,

  // Position props
  alignSelf,
  position,
  top,
  bottom,
  left,
  right,

  // Icon props
  iconLeft = false,
  iconRight = false,
  IconComponent,
  iconName,
  iconSize = 20,
  iconColor,
  iconPaddingLeft = 8,
  iconPaddingRight = 8,
  iconStyle,
  iconRightStyle,

  // Advanced styling
  opacity = 1,
  activeOpacity = 0.7,

  // Layout props
  flex,
  flexDirection = 'row',
  justifyContent = 'center',
  alignItems = 'center',

  // Custom styles
  buttonStyle,
  textStyle,
  disabledStyle,
  disabledTextStyle,

  // Accessibility
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole = 'button',

  // Loading props
  loadingColor,
  loadingSize = 'small',
  hideTextOnLoading = false,
}) => {
  const finalBackgroundColor = buttonColor || backgroundColor;
  const finalTextColor = fontColor || textColor || iconColor;
  const finalLoadingColor = loadingColor || finalTextColor;

  const buttonStyles = {
    backgroundColor: finalBackgroundColor,
    width: buttonWidth,
    height: buttonHeight,
    borderRadius,
    borderTopLeftRadius,
    borderTopRightRadius,
    borderBottomLeftRadius,
    borderBottomRightRadius,
    borderWidth,
    borderColor,
    borderStyle,
    margin,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    marginHorizontal,
    marginVertical,
    padding,
    paddingTop,
    paddingBottom,
    paddingLeft,
    paddingRight,
    paddingHorizontal,
    paddingVertical,
    elevation,
    shadowColor,
    shadowOffset,
    shadowOpacity,
    shadowRadius,
    alignSelf,
    position,
    top,
    bottom,
    left,
    right,
    opacity: disabled ? 0.5 : opacity,
    flex,
    flexDirection,
    justifyContent,
    alignItems,
  };

  const textStyles = {
    fontSize,
    color: finalTextColor,
    fontFamily,
    fontWeight,
    textTransform,
    textAlign,
  };

  return (
    <Pressable
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btnStyle,
        buttonStyles,
        pressed && { opacity: activeOpacity },
        disabled && disabledStyle,
        buttonStyle,
      ]}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityRole={accessibilityRole}
    >
      {loading && (
        <ActivityIndicator
          size={loadingSize}
          color={finalLoadingColor}
          style={{ marginRight: hideTextOnLoading ? 0 : 8 }}
        />
      )}

      {iconLeft && IconComponent && !loading && (
        <IconComponent
          name={iconName}
          size={iconSize}
          color={iconColor || finalTextColor}
          style={[{ marginRight: iconPaddingRight }, iconStyle]}
        />
      )}

      {(!loading || !hideTextOnLoading) && (
        <Text
          style={[
            styles.btnText,
            textStyles,
            disabled && disabledTextStyle,
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}

      {iconRight && IconComponent && !loading && (
        <IconComponent
          name={iconName}
          size={iconSize}
          color={iconColor || finalTextColor}
          style={[{ marginLeft: iconPaddingLeft }, iconRightStyle]}
        />
      )}
    </Pressable>
  );
};

export default CustomButton;

const styles = StyleSheet.create({
  btnStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    textAlign: 'center',
  },
});

// ====>  button example

// import React, { useState } from "react"
// import { View, StyleSheet, ScrollView, Text, SafeAreaView, Dimensions } from "react-native"
// import CustomButton from "../components/CustomButton"

// // Mock Icon Component (replace with your actual icon library)
// const MockIcon = ({ name, size, color, style }) => (
//   <View
//     style={[
//       {
//         width: size,
//         height: size,
//         backgroundColor: color,
//         borderRadius: size / 2,
//       },
//       style,
//     ]}
//   />
// )

// const { width } = Dimensions.get("window")

// const ButtonExamples = () => {
//   const [loading, setLoading] = useState(false)

//   const handlePress = () => {
//     console.log("Button pressed!")
//   }

//   const handleLoadingPress = () => {
//     setLoading(true)
//     setTimeout(() => setLoading(false), 3000)
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollContainer}>
//         <Text style={styles.sectionTitle}>Basic Buttons</Text>

//         {/* Primary Button */}
//         <CustomButton
//           title="Primary Button"
//           onPress={handlePress}
//           backgroundColor="#007AFF"
//           textColor="#FFFFFF"
//           marginVertical={8}
//         />

//         {/* Secondary Button */}
//         <CustomButton
//           title="Secondary Button"
//           onPress={handlePress}
//           backgroundColor="#FFFFFF"
//           textColor="#007AFF"
//           borderWidth={2}
//           borderColor="#007AFF"
//           marginVertical={8}
//         />

//         {/* Danger Button */}
//         <CustomButton
//           title="Danger Button"
//           onPress={handlePress}
//           backgroundColor="#FF3B30"
//           textColor="#FFFFFF"
//           marginVertical={8}
//         />

//         {/* Success Button */}
//         <CustomButton
//           title="Success Button"
//           onPress={handlePress}
//           backgroundColor="#34C759"
//           textColor="#FFFFFF"
//           marginVertical={8}
//         />

//         <Text style={styles.sectionTitle}>Size Variations</Text>

//         {/* Small Button */}
//         <CustomButton
//           title="Small"
//           onPress={handlePress}
//           buttonWidth={width * 0.3}
//           buttonHeight={35}
//           fontSize={14}
//           backgroundColor="#007AFF"
//           marginVertical={8}
//         />

//         {/* Medium Button */}
//         <CustomButton
//           title="Medium"
//           onPress={handlePress}
//           buttonWidth={width * 0.5}
//           buttonHeight={45}
//           fontSize={16}
//           backgroundColor="#007AFF"
//           marginVertical={8}
//         />

//         {/* Large Button */}
//         <CustomButton
//           title="Large"
//           onPress={handlePress}
//           buttonWidth={width * 0.8}
//           buttonHeight={55}
//           fontSize={18}
//           backgroundColor="#007AFF"
//           marginVertical={8}
//         />

//         <Text style={styles.sectionTitle}>Shape Variations</Text>

//         {/* Rounded Button */}
//         <CustomButton
//           title="Rounded"
//           onPress={handlePress}
//           backgroundColor="#FF9500"
//           borderRadius={25}
//           buttonHeight={50}
//           marginVertical={8}
//         />

//         {/* Square Button */}
//         <CustomButton
//           title="Square"
//           onPress={handlePress}
//           backgroundColor="#5856D6"
//           borderRadius={0}
//           marginVertical={8}
//         />

//         {/* Custom Border Radius */}
//         <CustomButton
//           title="Custom Corners"
//           onPress={handlePress}
//           backgroundColor="#AF52DE"
//           borderTopLeftRadius={20}
//           borderTopRightRadius={5}
//           borderBottomLeftRadius={5}
//           borderBottomRightRadius={20}
//           marginVertical={8}
//         />

//         <Text style={styles.sectionTitle}>Icon Buttons</Text>

//         {/* Left Icon Button */}
//         <CustomButton
//           title="Left Icon"
//           onPress={handlePress}
//           backgroundColor="#007AFF"
//           iconLeft={true}
//           IconComponent={MockIcon}
//           iconName="star"
//           iconSize={20}
//           iconColor="#FFFFFF"
//           marginVertical={8}
//         />

//         {/* Right Icon Button */}
//         <CustomButton
//           title="Right Icon"
//           onPress={handlePress}
//           backgroundColor="#34C759"
//           iconRight={true}
//           IconComponent={MockIcon}
//           iconName="arrow-right"
//           iconSize={20}
//           iconColor="#FFFFFF"
//           marginVertical={8}
//         />

//         {/* Both Icons Button */}
//         <CustomButton
//           title="Both Icons"
//           onPress={handlePress}
//           backgroundColor="#FF9500"
//           iconLeft={true}
//           iconRight={true}
//           IconComponent={MockIcon}
//           iconName="star"
//           iconSize={18}
//           iconColor="#FFFFFF"
//           marginVertical={8}
//         />

//         <Text style={styles.sectionTitle}>State Variations</Text>

//         {/* Disabled Button */}
//         <CustomButton
//           title="Disabled Button"
//           onPress={handlePress}
//           backgroundColor="#007AFF"
//           disabled={true}
//           marginVertical={8}
//         />

//         {/* Loading Button */}
//         <CustomButton
//           title={loading ? "Loading..." : "Click to Load"}
//           onPress={handleLoadingPress}
//           backgroundColor="#5856D6"
//           loading={loading}
//           loadingColor="#FFFFFF"
//           marginVertical={8}
//         />

//         {/* Loading with Hidden Text */}
//         <CustomButton
//           title="Loading Hidden Text"
//           onPress={handleLoadingPress}
//           backgroundColor="#AF52DE"
//           loading={loading}
//           hideTextOnLoading={true}
//           loadingColor="#FFFFFF"
//           marginVertical={8}
//         />

//         <Text style={styles.sectionTitle}>Advanced Styling</Text>

//         {/* Shadow Button */}
//         <CustomButton
//           title="Shadow Button"
//           onPress={handlePress}
//           backgroundColor="#FFFFFF"
//           textColor="#000000"
//           elevation={8}
//           shadowColor="#000000"
//           shadowOffset={{ width: 0, height: 4 }}
//           shadowOpacity={0.3}
//           shadowRadius={6}
//           marginVertical={8}
//         />

//         {/* Gradient-like Button (using border) */}
//         <CustomButton
//           title="Bordered Button"
//           onPress={handlePress}
//           backgroundColor="transparent"
//           textColor="#FF3B30"
//           borderWidth={3}
//           borderColor="#FF3B30"
//           borderRadius={15}
//           marginVertical={8}
//         />

//         {/* Custom Padding Button */}
//         <CustomButton
//           title="Custom Padding"
//           onPress={handlePress}
//           backgroundColor="#34C759"
//           paddingHorizontal={40}
//           paddingVertical={20}
//           buttonWidth="auto"
//           marginVertical={8}
//         />

//         <Text style={styles.sectionTitle}>Layout Variations</Text>

//         {/* Full Width Button */}
//         <CustomButton
//           title="Full Width"
//           onPress={handlePress}
//           backgroundColor="#007AFF"
//           buttonWidth="100%"
//           marginVertical={8}
//         />

//         {/* Positioned Button */}
//         <View style={styles.positionContainer}>
//           <CustomButton
//             title="Positioned"
//             onPress={handlePress}
//             backgroundColor="#FF9500"
//             position="absolute"
//             top={10}
//             right={10}
//             buttonWidth={100}
//             buttonHeight={40}
//             fontSize={12}
//           />
//         </View>

//         <Text style={styles.sectionTitle}>Text Variations</Text>

//         {/* Uppercase Button */}
//         <CustomButton
//           title="uppercase text"
//           onPress={handlePress}
//           backgroundColor="#5856D6"
//           textTransform="uppercase"
//           fontWeight="bold"
//           marginVertical={8}
//         />

//         {/* Custom Font Button */}
//         <CustomButton
//           title="Custom Font"
//           onPress={handlePress}
//           backgroundColor="#AF52DE"
//           fontSize={20}
//           fontWeight="300"
//           marginVertical={8}
//         />

//         <View style={{ height: 50 }} />
//       </ScrollView>
//     </SafeAreaView>
//   )
// }

// export default ButtonExamples

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#F2F2F7",
//   },
//   scrollContainer: {
//     padding: 20,
//   },
//   sectionTitle: {
//     fontSize: 20,
//     fontWeight: "bold",
//     marginTop: 20,
//     marginBottom: 10,
//     color: "#000000",
//   },
//   positionContainer: {
//     height: 80,
//     backgroundColor: "#E5E5EA",
//     borderRadius: 8,
//     marginVertical: 8,
//     position: "relative",
//   },
// })

//  ====> advanced button example

// "use client"

// import { useState } from "react"
// import { View, StyleSheet, ScrollView, Text, SafeAreaView, Alert } from "react-native"
// import CustomButton from "../components/CustomButton"

// const AdvancedButtonExamples = () => {
//   const [selectedButton, setSelectedButton] = useState(null)
//   const [counter, setCounter] = useState(0)

//   const showAlert = (message) => {
//     Alert.alert("Button Pressed", message)
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollContainer}>
//         <Text style={styles.title}>Advanced Button Examples</Text>

//         <Text style={styles.sectionTitle}>Interactive Buttons</Text>

//         {/* Toggle Button */}
//         <CustomButton
//           title={selectedButton === "toggle" ? "Selected" : "Select Me"}
//           onPress={() => setSelectedButton(selectedButton === "toggle" ? null : "toggle")}
//           backgroundColor={selectedButton === "toggle" ? "#34C759" : "#007AFF"}
//           textColor="#FFFFFF"
//           marginVertical={8}
//         />

//         {/* Counter Button */}
//         <CustomButton
//           title={`Clicked ${counter} times`}
//           onPress={() => setCounter(counter + 1)}
//           backgroundColor="#FF9500"
//           textColor="#FFFFFF"
//           marginVertical={8}
//         />

//         <Text style={styles.sectionTitle}>Form Buttons</Text>

//         {/* Submit Button */}
//         <CustomButton
//           title="Submit Form"
//           onPress={() => showAlert("Form submitted!")}
//           backgroundColor="#34C759"
//           textColor="#FFFFFF"
//           buttonWidth="100%"
//           buttonHeight={50}
//           fontSize={16}
//           fontWeight="600"
//           marginVertical={8}
//         />

//         {/* Cancel Button */}
//         <CustomButton
//           title="Cancel"
//           onPress={() => showAlert("Action cancelled")}
//           backgroundColor="transparent"
//           textColor="#FF3B30"
//           borderWidth={1}
//           borderColor="#FF3B30"
//           buttonWidth="100%"
//           buttonHeight={50}
//           fontSize={16}
//           marginVertical={8}
//         />

//         <Text style={styles.sectionTitle}>Social Media Buttons</Text>

//         {/* Facebook Style */}
//         <CustomButton
//           title="Continue with Facebook"
//           onPress={() => showAlert("Facebook login")}
//           backgroundColor="#1877F2"
//           textColor="#FFFFFF"
//           buttonWidth="100%"
//           buttonHeight={50}
//           borderRadius={8}
//           marginVertical={8}
//         />

//         {/* Google Style */}
//         <CustomButton
//           title="Sign in with Google"
//           onPress={() => showAlert("Google login")}
//           backgroundColor="#FFFFFF"
//           textColor="#000000"
//           borderWidth={1}
//           borderColor="#DADCE0"
//           buttonWidth="100%"
//           buttonHeight={50}
//           borderRadius={8}
//           marginVertical={8}
//         />

//         {/* Apple Style */}
//         <CustomButton
//           title="Sign in with Apple"
//           onPress={() => showAlert("Apple login")}
//           backgroundColor="#000000"
//           textColor="#FFFFFF"
//           buttonWidth="100%"
//           buttonHeight={50}
//           borderRadius={8}
//           marginVertical={8}
//         />

//         <Text style={styles.sectionTitle}>E-commerce Buttons</Text>

//         {/* Add to Cart */}
//         <CustomButton
//           title="Add to Cart"
//           onPress={() => showAlert("Added to cart!")}
//           backgroundColor="#FF9500"
//           textColor="#FFFFFF"
//           buttonWidth="48%"
//           buttonHeight={45}
//           borderRadius={8}
//           marginVertical={8}
//           alignSelf="flex-start"
//         />

//         {/* Buy Now */}
//         <CustomButton
//           title="Buy Now"
//           onPress={() => showAlert("Proceeding to checkout")}
//           backgroundColor="#007AFF"
//           textColor="#FFFFFF"
//           buttonWidth="48%"
//           buttonHeight={45}
//           borderRadius={8}
//           marginVertical={8}
//           alignSelf="flex-end"
//           position="absolute"
//           right={20}
//         />

//         <View style={{ height: 60 }} />

//         <Text style={styles.sectionTitle}>Floating Action Buttons</Text>

//         {/* Circular FAB */}
//         <View style={styles.fabContainer}>
//           <CustomButton
//             title="+"
//             onPress={() => showAlert("FAB pressed")}
//             backgroundColor="#007AFF"
//             textColor="#FFFFFF"
//             buttonWidth={56}
//             buttonHeight={56}
//             borderRadius={28}
//             fontSize={24}
//             fontWeight="300"
//             position="absolute"
//             bottom={20}
//             right={20}
//             elevation={8}
//             shadowColor="#000000"
//             shadowOffset={{ width: 0, height: 4 }}
//             shadowOpacity={0.3}
//             shadowRadius={6}
//           />
//         </View>

//         <Text style={styles.sectionTitle}>Custom Styled Buttons</Text>

//         {/* Neon Style */}
//         <CustomButton
//           title="Neon Button"
//           onPress={() => showAlert("Neon effect!")}
//           backgroundColor="#000000"
//           textColor="#00FF00"
//           borderWidth={2}
//           borderColor="#00FF00"
//           buttonWidth="100%"
//           buttonHeight={50}
//           borderRadius={25}
//           elevation={10}
//           shadowColor="#00FF00"
//           shadowOffset={{ width: 0, height: 0 }}
//           shadowOpacity={0.8}
//           shadowRadius={10}
//           marginVertical={8}
//         />

//         {/* Retro Style */}
//         <CustomButton
//           title="RETRO BUTTON"
//           onPress={() => showAlert("Going retro!")}
//           backgroundColor="#FF6B35"
//           textColor="#FFFFFF"
//           buttonWidth="100%"
//           buttonHeight={60}
//           borderRadius={0}
//           fontSize={18}
//           fontWeight="bold"
//           textTransform="uppercase"
//           borderWidth={4}
//           borderColor="#000000"
//           marginVertical={8}
//         />

//         {/* Minimal Style */}
//         <CustomButton
//           title="minimal"
//           onPress={() => showAlert("Less is more")}
//           backgroundColor="transparent"
//           textColor="#000000"
//           buttonWidth="100%"
//           buttonHeight={40}
//           borderRadius={0}
//           fontSize={14}
//           fontWeight="300"
//           textTransform="lowercase"
//           borderBottomWidth={1}
//           borderBottomColor="#000000"
//           marginVertical={8}
//         />

//         <View style={{ height: 100 }} />
//       </ScrollView>
//     </SafeAreaView>
//   )
// }

// export default AdvancedButtonExamples

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#F2F2F7",
//   },
//   scrollContainer: {
//     padding: 20,
//   },
//   title: {
//     fontSize: 28,
//     fontWeight: "bold",
//     textAlign: "center",
//     marginBottom: 20,
//     color: "#000000",
//   },
//   sectionTitle: {
//     fontSize: 20,
//     fontWeight: "bold",
//     marginTop: 20,
//     marginBottom: 10,
//     color: "#000000",
//   },
//   fabContainer: {
//     height: 100,
//     backgroundColor: "#E5E5EA",
//     borderRadius: 8,
//     marginVertical: 8,
//     position: "relative",
//   },
// })

// ===> simple button example

// import { View, StyleSheet, ScrollView, Text, SafeAreaView, Alert } from "react-native"
// import CustomButton from "../components/CustomButton"
// import { COMMON_BUTTONS, getButtonPreset } from "../utils/ButtonPresets"

// const SimpleUsageExamples = () => {
//   const handlePress = (message) => {
//     Alert.alert("Button Pressed", message)
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollContainer}>
//         <Text style={styles.title}>Simple Usage Examples</Text>

//         <Text style={styles.sectionTitle}>Using Presets</Text>

//         {/* Using preset configurations */}
//         <CustomButton
//           {...getButtonPreset("primary", "large", "rounded")}
//           title="Primary Large Rounded"
//           onPress={() => handlePress("Primary button pressed")}
//           marginVertical={8}
//         />

//         <CustomButton
//           {...getButtonPreset("danger", "medium", "circle")}
//           title="Danger"
//           onPress={() => handlePress("Danger button pressed")}
//           marginVertical={8}
//         />

//         <CustomButton
//           {...getButtonPreset("outline", "small", "square")}
//           title="Outline Small"
//           onPress={() => handlePress("Outline button pressed")}
//           marginVertical={8}
//         />

//         <Text style={styles.sectionTitle}>Common Button Configurations</Text>

//         {/* Using common button configurations */}
//         <CustomButton
//           {...COMMON_BUTTONS.facebook}
//           onPress={() => handlePress("Facebook login")}
//           buttonWidth="100%"
//           marginVertical={8}
//         />

//         <CustomButton
//           {...COMMON_BUTTONS.google}
//           onPress={() => handlePress("Google login")}
//           buttonWidth="100%"
//           marginVertical={8}
//         />

//         <CustomButton {...COMMON_BUTTONS.submit} onPress={() => handlePress("Form submitted")} marginVertical={8} />

//         <Text style={styles.sectionTitle}>Quick Custom Buttons</Text>

//         {/* Quick custom buttons */}
//         <CustomButton
//           title="Quick Red Button"
//           backgroundColor="#FF0000"
//           textColor="#FFFFFF"
//           onPress={() => handlePress("Red button pressed")}
//           marginVertical={8}
//         />

//         <CustomButton
//           title="Quick Green Button"
//           backgroundColor="#00FF00"
//           textColor="#000000"
//           borderRadius={20}
//           onPress={() => handlePress("Green button pressed")}
//           marginVertical={8}
//         />

//         <CustomButton
//           title="Quick Blue Button"
//           backgroundColor="#0000FF"
//           textColor="#FFFFFF"
//           buttonHeight={60}
//           fontSize={18}
//           onPress={() => handlePress("Blue button pressed")}
//           marginVertical={8}
//         />

//         <View style={{ height: 50 }} />
//       </ScrollView>
//     </SafeAreaView>
//   )
// }

// export default SimpleUsageExamples

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#F2F2F7",
//   },
//   scrollContainer: {
//     padding: 20,
//   },
//   title: {
//     fontSize: 28,
//     fontWeight: "bold",
//     textAlign: "center",
//     marginBottom: 20,
//     color: "#000000",
//   },
//   sectionTitle: {
//     fontSize: 20,
//     fontWeight: "bold",
//     marginTop: 20,
//     marginBottom: 10,
//     color: "#000000",
//   },
// })
