import React, { memo } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  TouchableWithoutFeedback,
  Pressable,
  Text,
} from 'react-native';
import { scale, verticalScale } from '../responsiveDesign/Responsive';
import Entypo from 'react-native-vector-icons/Entypo';
import Color from '../color/Color';
import Font from '../component/Font';

const CustomModal = ({
  visible,
  onClose,
  closeModal,
  closeIconColor,
  content,
  title,
  titleColor,
  width = scale(300),
  height,
  justifyContent = 'center',
  borderRadius = scale(10),
  borderTopLeftRadius,
  borderTopRightRadius,
  borderBottomLeftRadius,
  borderBottomRightRadius,
  mainPadding = scale(15),
  backgroundColor = 'rgba(0,0,0,0.9)',
  closeButtonStyle,
  modalContainerStyle,
}) => {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View
          style={[styles.modalContainer, { justifyContent, backgroundColor }]}
        >
          <View
            style={[
              styles.modalContent,
              {
                width,
                height,
                borderRadius,
                borderTopLeftRadius,
                borderTopRightRadius,
                borderBottomLeftRadius,
                borderBottomRightRadius,
                padding: mainPadding,
              },
              modalContainerStyle,
            ]}
          >
            <View style={styles.headerContainer}>
              {title && (
                <Text style={[styles.modalTitle, { color: titleColor }]}>
                  {title}
                </Text>
              )}
              {closeModal && (
                <Pressable
                  onPress={onClose}
                  style={[styles.closeButtonContainer, closeButtonStyle]}
                >
                  <Entypo
                    name="cross"
                    size={scale(35)}
                    color={closeIconColor}
                  />
                </Pressable>
              )}
            </View>
            {content}
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default memo(CustomModal);

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  modalTitle: {
    color: Color.Black,
    fontSize: scale(17),
    fontFamily: Font.semiBold,
    textAlign: 'center',
    flex: 1,
  },
  closeButtonContainer: {
    padding: scale(5),
    position: 'absolute',
    right: scale(-15),
    top: verticalScale(10),
    alignItems: 'flex-end',
    backgroundColor: 'red',
  },
});
