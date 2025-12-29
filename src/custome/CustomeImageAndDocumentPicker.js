import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import ActionSheet from 'react-native-actions-sheet';
import { launchCamera } from 'react-native-image-picker';
import DocumentPicker from 'react-native-document-picker';
import showMessageonTheScreen from '../component/ShowMessageonTheScreen';
import {
  moderateScale,
  scale,
  verticalScale,
} from '../responsiveDesign/Responsive';
import Color from '../color/Color';
import Font from '../component/Font';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import AntDesign from 'react-native-vector-icons/AntDesign';

const CustomeImageAndDocumentPicker = ({ PickerSheetRef, onFileSelected }) => {
  const handleCamera = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.warn('Camera permission denied');
          return;
        }
      }

      const options = {
        mediaType: 'photo',
        includeBase64: false,
        maxHeight: 800,
        maxWidth: 800,
        quality: 0.8,
      };

      const result = await launchCamera(options);

      if (!result.didCancel && result.assets?.length > 0) {
        const selectedAsset = result.assets[0];

        const file = {
          uri: selectedAsset.uri,
          type: selectedAsset.type,
          name: selectedAsset.fileName,
        };
        onFileSelected(file);
      }
    } catch (error) {
      console.log('Camera Error:', error);
    } finally {
      PickerSheetRef.current?.hide();
    }
  };

  const handleGallery = async () => {
    try {
      const result = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.allFiles], // You can restrict if needed
      });
      onFileSelected(result);
    } catch (error) {
      if (DocumentPicker.isCancel(error)) {
        console.log('Gallery picker cancelled');
      } else {
        console.error('Gallery Picker Error:', error);
      }
    } finally {
      PickerSheetRef.current?.hide();
    }
  };

  return (
    <ActionSheet
      ref={PickerSheetRef}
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
            PickerSheetRef.current?.hide();
            handleCamera();
          }}
        >
          <AntDesign name="camera" size={scale(25)} color={Color.Black} />
          <Text style={styles.optionText}>Select From Camera</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => {
            PickerSheetRef.current?.hide();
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

const styles = StyleSheet.create({
  actionSheetContainer: {
    padding: moderateScale(15),
    borderTopLeftRadius: moderateScale(20),
    borderTopRightRadius: moderateScale(20),
  },
  indicatorStyle: { backgroundColor: 'transparent', height: 0 },
  sheetContent: {
    padding: moderateScale,
  },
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

export default CustomeImageAndDocumentPicker;
