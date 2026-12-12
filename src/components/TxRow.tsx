import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, catMeta, inr } from '../theme';

export default function TxRow({ item, onLongPress }: any) {
  const m = catMeta(item.category);
  const inc = item.type === 'income';
  return (
    <TouchableOpacity activeOpacity={0.7} onLongPress={onLongPress}
      style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line }}>
      <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: inc ? C.pale : C.dark, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
        <Ionicons name={m.icon} size={19} color={inc ? C.dark : '#fff'} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '700', color: C.ink, fontSize: 14.5 }} numberOfLines={1}>{item.note}</Text>
        <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{item.category}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={{ fontWeight: '800', color: inc ? C.mid : C.ink, fontSize: 14.5 }}>{inc ? '+ ' : '- '}{inr(Number(item.amount))}</Text>
        <Text style={{ color: C.muted, fontSize: 11.5, marginTop: 2 }}>{item.date}</Text>
      </View>
    </TouchableOpacity>
  );
}
