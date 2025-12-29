// ContactActionsModal.js
import React from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  TouchableWithoutFeedback,
  Platform,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
  scale,
  verticalScale,
  font,
  padding,
  radius,
} from '../component/Responsive';
import Color from '../component/Color';

const RowBtn = ({ icon, label, onPress }) => (
  <Pressable
    style={styles.row}
    android_ripple={{ color: '#00000010' }}
    onPress={onPress}
  >
    <MaterialIcons name={icon} size={scale(22)} color={Color.Black} />
    <Text style={styles.rowText}>{label}</Text>
    <MaterialIcons name="chevron-right" size={scale(22)} color="#9CA3AF" />
  </Pressable>
);

const ContactActionsModal = ({
  visible,
  onClose,
  onCall,
  onWhatsapp,
  onEmail,
  onWebsite,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      {/* Backdrop */}
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>

      {/* Sheet */}
      <View style={styles.sheet}>
        <View style={styles.grabber} />

        <Text style={styles.title}>Get in touch</Text>
        <Text style={styles.subTitle}>How would you like to connect?</Text>

        <View style={styles.list}>
          <RowBtn icon="call" label="Call" onPress={onCall} />
          <RowBtn icon="chat" label="WhatsApp" onPress={onWhatsapp} />
          <RowBtn icon="email" label="Email" onPress={onEmail} />
          <RowBtn icon="language" label="Website" onPress={onWebsite} />
        </View>

        <Pressable style={styles.closeBtn} onPress={onClose}>
          <Text style={styles.closeText}>Close</Text>
        </Pressable>
      </View>
    </Modal>
  );
};

export default ContactActionsModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#00000066',
  },
  sheet: {
    backgroundColor: '#fff',
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(24),
    paddingHorizontal: scale(14),
    borderTopLeftRadius: radius(16),
    borderTopRightRadius: radius(16),
    // shadow / elevation
    ...Platform.select({
      android: { elevation: 16 },
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.15,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: -6 },
      },
    }),
  },
  grabber: {
    alignSelf: 'center',
    width: scale(44),
    height: verticalScale(4),
    borderRadius: 999,
    backgroundColor: '#E5E7EB',
    marginBottom: verticalScale(8),
  },
  title: {
    fontSize: font(16),
    fontWeight: '700',
    color: Color.Black,
    textAlign: 'center',
  },
  subTitle: {
    fontSize: font(12),
    color: '#6B7280',
    textAlign: 'center',
    marginTop: verticalScale(4),
    marginBottom: verticalScale(10),
  },
  list: {
    borderWidth: 1,
    borderColor: '#E9EEF3',
    borderRadius: radius(12),
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  rowText: {
    flex: 1,
    marginLeft: scale(10),
    fontSize: font(14),
    color: Color.Black,
    fontWeight: '600',
  },
  closeBtn: {
    marginTop: verticalScale(12),
    alignSelf: 'center',
    backgroundColor: '#111827',
    paddingHorizontal: scale(18),
    paddingVertical: verticalScale(10),
    borderRadius: radius(999),
  },
  closeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: font(13),
  },
});
