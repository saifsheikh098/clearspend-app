import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { C, catMeta, inr } from '../theme';

type Slice = { category: string; amount: number; pct: number };

export default function Donut({ data, total, size = 170, label = 'Total Spent' }: { data: Slice[]; total: number; size?: number; label?: string }) {
  const stroke = 22;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const gap = data.length > 1 ? 4 : 0;
  let offset = 0;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.pale} strokeWidth={stroke} fill="none" />
          {data.map(s => {
            const len = Math.max(s.pct * circ - gap, 0.01);
            const el = (
              <Circle key={s.category} cx={size / 2} cy={size / 2} r={r} stroke={catMeta(s.category).color}
                strokeWidth={stroke} fill="none" strokeDasharray={`${len} ${circ}`} strokeDashoffset={-offset} />
            );
            offset += s.pct * circ;
            return el;
          })}
        </G>
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink }}>{inr(total)}</Text>
        <Text style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{label}</Text>
      </View>
    </View>
  );
}

export function Legend({ data }: { data: Slice[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 14 }}>
      {data.map(s => (
        <View key={s.category} style={{ width: '50%', flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingRight: 10 }}>
          <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: catMeta(s.category).color, marginRight: 7 }} />
          <Text style={{ flex: 1, fontSize: 12.5, color: C.ink }}>{s.category}</Text>
          <Text style={{ fontSize: 12.5, color: C.muted, fontWeight: '600' }}>{Math.round(s.pct * 100)}%</Text>
        </View>
      ))}
    </View>
  );
}
