import React, { useEffect, useState } from 'react';
import { View, Text, Modal, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, EXPENSE_CATS, INCOME_CATS, catMeta } from '../theme';

export default function AddTxModal({ visible, initialType = 'expense', onClose, onSave }: any) {
  const [type, setType] = useState<'expense' | 'income'>(initialType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (visible) { setType(initialType); setCategory(initialType === 'expense' ? 'Food' : 'Salary'); setAmount(''); setNote(''); }
  }, [visible, initialType]);

  function switchType(t: 'expense' | 'income') { setType(t); setCategory(t === 'expense' ? 'Food' : 'Salary'); }

  async function save() {
    const num = parseFloat(amount);
    if (!num || num <= 0) { Alert.alert('Sahi Amount Daalo', 'Amount 0 se zyada hona chahiye.'); return; }
    await onSave({ id: Date.now().toString(), type, amount: num, category, note: note.trim() || category, date: new Date().toISOString().split('T')[0] });
  }

  const cats = type === 'expense' ? EXPENSE_CATS : INCOME_CATS;
  const active = type === 'expense' ? C.dark : C.mid;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.bg}>
        <View style={s.box}>
          <View style={s.handle} />
          <Text style={s.title}>Naya Transaction</Text>
          <View style={s.seg}>
            {(['expense', 'income'] as const).map(t => (
              <TouchableOpacity key={t} style={[s.segBtn, type === t && { backgroundColor: active }]} onPress={() => switchType(t)}>
                <Text style={{ fontWeight: '700', color: type === t ? '#fff' : C.muted }}>{t === 'expense' ? 'Expense (-)' : 'Income (+)'}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={s.amtRow}>
            <Text style={s.rs}>₹</Text>
            <TextInput style={s.amt} placeholder="0" placeholderTextColor="#b9c0bb" keyboardType="numeric" value={amount} onChangeText={setAmount} autoFocus />
          </View>
          <View style={s.cats}>
            {cats.map(c => {
              const on = category === c;
              return (
                <TouchableOpacity key={c} style={[s.chip, on && { backgroundColor: C.dark }]} onPress={() => setCategory(c)}>
                  <Ionicons name={catMeta(c).icon} size={13} color={on ? '#fff' : C.ink} />
                  <Text style={{ color: on ? '#fff' : C.ink, fontWeight: '600', fontSize: 12.5 }}>{c}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <TextInput style={s.input} placeholder="Note (e.g. Chai, Petrol, Client)" placeholderTextColor="#9aa39d" value={note} onChangeText={setNote} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity style={s.cancel} onPress={onClose}><Text style={{ color: C.ink, fontWeight: '700' }}>Cancel</Text></TouchableOpacity>
            <TouchableOpacity style={s.save} onPress={save}><Text style={{ color: '#fff', fontWeight: '700' }}>Save</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  bg: { flex: 1, backgroundColor: 'rgba(10,20,15,.5)', justifyContent: 'flex-end' },
  box: { backgroundColor: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 28 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: '#d3d7d1', marginBottom: 14 },
  title: { fontSize: 18, fontWeight: '800', color: C.ink, marginBottom: 14 },
  seg: { flexDirection: 'row', backgroundColor: C.pale, borderRadius: 99, padding: 4, marginBottom: 14 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 99, alignItems: 'center' },
  amtRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 18, paddingHorizontal: 16, marginBottom: 14 },
  rs: { fontSize: 28, fontWeight: '800', color: C.ink, marginRight: 6 },
  amt: { flex: 1, fontSize: 30, fontWeight: '800', color: C.ink, paddingVertical: 12 },
  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 99, backgroundColor: C.card },
  input: { backgroundColor: C.card, borderRadius: 14, padding: 14, fontSize: 15, marginBottom: 14, color: C.ink },
  cancel: { flex: 1, padding: 15, borderRadius: 14, backgroundColor: C.pale, alignItems: 'center' },
  save: { flex: 1, padding: 15, borderRadius: 14, backgroundColor: C.dark, alignItems: 'center' },
});
