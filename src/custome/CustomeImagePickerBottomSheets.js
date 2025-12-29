import {
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import ActionSheet from 'react-native-actions-sheet';
import Color from '../color/Color';
import { moderateScale, scale } from '../responsiveDesign/Responsive';
import AntDesign from 'react-native-vector-icons/AntDesign';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Font from '../component/Font';
import showMessageonTheScreen from '../component/ShowMessageonTheScreen';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

const CustomeImagePickerBottomSheets = ({
  ImagePickerSheetRef,
  setFile,
  selectionLimit,
  isMultiple,
}) => {
  const options = {
    mediaType: 'photo',
    quality: 1,
    selectionLimit: selectionLimit ? selectionLimit : 0,
  };

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.CAMERA,
      );

      if (!granted) {
        const requestResult = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'This app needs access to your camera to take photos.',
            buttonPositive: 'OK',
            buttonNegative: 'Cancel',
          },
        );

        if (requestResult !== PermissionsAndroid.RESULTS.GRANTED) {
          showMessageonTheScreen('Camera permission denied');
          return false;
        }
      }
    }
    return true;
  };

  const handleCamera = async () => {
    try {
      const permissionGranted = await requestCameraPermission();
      if (!permissionGranted) {
        return;
      }

      const result = await launchCamera(options);
      if (result?.assets?.length > 0) {
        const data = result.assets[0];
        if (isMultiple) {
          const files = result.assets.map(asset => ({
            uri: asset.uri,
            type: asset.type,
            name: asset.fileName,
          }));
          setFile(files);
          return;
        } else {
          const file = {
            uri: data.uri,
            type: data.type,
            name: data.fileName,
          };
          setFile(file);
        }
      }
    } catch (error) {
      console.error('Error opening camera:', error);
      showMessageonTheScreen(
        'An error occurred while trying to open the camera.',
      );
    }
  };

  const handleGallery = async () => {
    try {
      const result = await launchImageLibrary(options);
      if (result?.assets?.length > 0) {
        const data = result.assets[0];
        if (isMultiple) {
          const files = result.assets.map(asset => ({
            uri: asset.uri,
            type: asset.type,
            name: asset.fileName,
          }));
          setFile(files);
          return;
        } else {
          const file = {
            uri: data.uri,
            type: data.type,
            name: data.fileName,
          };
          setFile(file);
        }
      }
    } catch (error) {
      console.error('Error opening gallery:', error);
      showMessageonTheScreen(
        'An error occurred while trying to open the gallery.',
      );
    }
  };

  return (
    <ActionSheet
      ref={ImagePickerSheetRef}
      gestureEnabled={true}
      indicatorStyle={styles.indicatorStyle}
      containerStyle={[
        styles.actionSheetContainer,
        { backgroundColor: Color.White },
      ]}
    >
      <View style={styles.optionContainer}>
        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => {
            ImagePickerSheetRef.current?.hide();
            handleCamera();
          }}
        >
          <AntDesign name="camera" size={scale(25)} color={Color.Black} />
          <Text style={styles.optionText}>Select From Camera</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => {
            ImagePickerSheetRef.current?.hide();
            handleGallery();
          }}
        >
          <FontAwesome name="image" size={scale(25)} color={Color.Black} />
          <Text style={styles.optionText}>Select From Gallery</Text>
        </TouchableOpacity>
      </View>
    </ActionSheet>
  );
};

export default CustomeImagePickerBottomSheets;

const styles = StyleSheet.create({
  actionSheetContainer: {
    padding: moderateScale(15),
    borderTopLeftRadius: moderateScale(20),
    borderTopRightRadius: moderateScale(20),
  },
  indicatorStyle: { backgroundColor: 'transparent', height: 0 },
  optionContainer: {
    gap: scale(20),
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
  },
  optionText: {
    fontSize: scale(15),
    color: Color.Black,
    fontFamily: Font.bold,
  },
});
