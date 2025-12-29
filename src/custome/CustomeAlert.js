import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {
  moderateScale,
  scale,
  verticalScale,
} from '../responsiveDesign/Responsive';
import Font from '../component/Font';
import Color from '../color/Color';

const CustomeAlert = ({ visible, onClose, onConfirm, message }) => {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalText}>{message}</Text>
          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.noButton}>NO</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onConfirm}>
              <Text style={styles.yesButton}>YES</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default CustomeAlert;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: scale(350),
    backgroundColor: Color.White,
    borderRadius: scale(15),
    paddingVertical: verticalScale(25),
    paddingHorizontal: scale(20),
    alignItems: 'center',
  },
  modalText: {
    fontSize: moderateScale(16),
    fontFamily: Font.semiBold,
    color: '#1A1336',
    textAlign: 'center',
    marginBottom: verticalScale(20),
    lineHeight: verticalScale(30),
    paddingVertical: verticalScale(15),
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    width: '100%',
    paddingHorizontal: moderateScale(25),
    gap: scale(35),
  },
  noButton: {
    fontSize: moderateScale(14),
    fontFamily: Font.bold,
    color: '#1A1336', // Dark navy
  },
  yesButton: {
    fontSize: moderateScale(14),
    fontFamily: Font.bold,
    color: Color.Grey, // Light gray like in the image
  },
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
});
