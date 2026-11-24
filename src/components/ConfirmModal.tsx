// Small yes/no dialog (used for "Restart game?" and "Leave game?").
import { Modal, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { COLORS } from '../constants/theme';
import { GameButton } from './GameButton';

interface Props {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({ visible, title, message, confirmText, onConfirm, onCancel }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <Animated.View entering={ZoomIn.springify()} style={styles.box}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.row}>
            <GameButton title="Cancel" variant="ghost" small onPress={onCancel} style={styles.btn} />
            <GameButton title={confirmText} variant="danger" small onPress={onConfirm} style={styles.btn} />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  box: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.surfaceSolid,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.red,
    padding: 22,
    gap: 12,
  },
  title: { color: COLORS.yellow, fontSize: 22, fontWeight: '900' },
  message: { color: COLORS.text, fontSize: 15, lineHeight: 21 },
  row: { flexDirection: 'row', gap: 10, marginTop: 6 },
  btn: { flex: 1 },
});
