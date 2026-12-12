import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../theme';

const SLIDES = [
  { a: 'Your Money', b: 'Better Days', p: 'Save, spend, and grow your wealth — all in one simple place.', ic: 'wallet' },
  { a: 'See Where', b: 'It Goes', p: 'Har kharcha ek circle chart mein. Pata chalega paisa kahan ja raha hai.', ic: 'pie-chart' },
  { a: 'Stop Faltu', b: 'Kharcha', p: 'Zyada ya unnecessary kharche pe turant alert milega.', ic: 'notifications' },
];

export default function OnboardingScreen({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const sl = SLIDES[i];
  const last = i === SLIDES.length - 1;

  return (
    <View style={s.wrap}>
      <View style={s.top}>
        <Text style={s.count}>0{i + 1} / 0{SLIDES.length}</Text>
        <View style={s.progress}>
          {SLIDES.map((_, k) => <View key={k} style={[s.seg, k <= i && { backgroundColor: '#fff' }]} />)}
        </View>
        <TouchableOpacity onPress={onDone}><Text style={s.skip}>Skip</Text></TouchableOpacity>
      </View>

      <Text style={s.h1}>{sl.a}</Text>
      <Text style={[s.h1, { color: C.light }]}>{sl.b}</Text>
      <Text style={s.p}>{sl.p}</Text>

      <View style={s.art}>
        <View style={s.ring3} />
        <View style={s.ring2} />
        <View style={s.circle}><Ionicons name={sl.ic as any} size={86} color={C.light} /></View>
      </View>

      <TouchableOpacity style={s.btn} activeOpacity={0.85} onPress={() => (last ? onDone() : setI(i + 1))}>
        <Text style={s.btnT}>{last ? 'Get Started' : 'Next'}</Text>
        <Ionicons name="arrow-forward" size={18} color={C.ink} />
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.dark, padding: 24, paddingTop: 20 },
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: 40 },
  count: { color: '#dbe7d6', fontSize: 12, marginRight: 14 },
  progress: { flex: 1, flexDirection: 'row', gap: 6 },
  seg: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,.25)' },
  skip: { color: '#dbe7d6', fontSize: 13, marginLeft: 14 },
  h1: { color: '#fff', fontSize: 40, fontWeight: '800', lineHeight: 46, letterSpacing: -0.5 },
  p: { color: '#cfe0c9', fontSize: 15, lineHeight: 22, marginTop: 14, maxWidth: 300 },
  art: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  ring3: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: 'rgba(255,255,255,.04)' },
  ring2: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,.06)' },
  circle: { width: 160, height: 160, borderRadius: 80, backgroundColor: C.darker, alignItems: 'center', justifyContent: 'center' },
  btn: { backgroundColor: '#f7f6f1', borderRadius: 18, paddingVertical: 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  btnT: { color: C.ink, fontWeight: '700', fontSize: 16 },
});
