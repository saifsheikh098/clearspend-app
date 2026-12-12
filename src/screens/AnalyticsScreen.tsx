import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, inr, catMeta } from '../theme';
import Donut, { Legend } from '../components/Donut';
import { byCategory, getAlerts, inMonth, monthKey, prevMonthKey, sum, trend, MONTHS } from '../lib/insights';

export default function AnalyticsScreen({ txs }: any) {
  const [tab, setTab] = useState<'expense' | 'income'>('expense');
  const [offset, setOffset] = useState(0); // 0 = is mahina
  const d0 = new Date();
  const date = new Date(d0.getFullYear(), d0.getMonth() - offset, 1);
  const key = monthKey(date);

  const d = useMemo(() => {
    const cur = inMonth(txs, key, tab);
    return {
      cats: byCategory(cur),
      total: sum(cur),
      prev: sum(inMonth(txs, prevMonthKey(key), tab)),
      tr: trend(txs, tab, 6),
      alerts: tab === 'expense' ? getAlerts(txs, key) : [],
    };
  }, [txs, tab, key]);

  const max = Math.max(...d.tr.map(t => t.amount), 1);
  const diff = d.prev ? Math.round(((d.total - d.prev) / d.prev) * 100) : null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 18, paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
      <Text style={s.title}>Analytics</Text>

      <View style={s.seg}>
        {(['expense', 'income'] as const).map(t => (
          <TouchableOpacity key={t} style={[s.segBtn, tab === t && s.segOn]} onPress={() => setTab(t)}>
            <Text style={{ fontWeight: '700', color: tab === t ? '#fff' : C.muted, fontSize: 13 }}>{t === 'expense' ? 'Spending' : 'Income'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={s.card}>
        <View style={s.rowBetween}>
          <Text style={s.h}>{tab === 'expense' ? 'Your Spending' : 'Your Income'}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => setOffset(offset + 1)} style={{ padding: 4 }}><Ionicons name="chevron-back" size={16} color={C.muted} /></TouchableOpacity>
            <Text style={{ color: C.ink, fontSize: 12.5, fontWeight: '600' }}>{MONTHS[date.getMonth()]} {date.getFullYear()}</Text>
            <TouchableOpacity disabled={offset === 0} onPress={() => setOffset(offset - 1)} style={{ padding: 4, opacity: offset === 0 ? 0.3 : 1 }}><Ionicons name="chevron-forward" size={16} color={C.muted} /></TouchableOpacity>
          </View>
        </View>
        {d.cats.length ? (
          <>
            <View style={{ alignItems: 'center', marginTop: 16 }}>
              <Donut data={d.cats} total={d.total} size={190} label={tab === 'expense' ? 'Total Spent' : 'Total Income'} />
            </View>
            <Legend data={d.cats} />
          </>
        ) : <Text style={s.empty}>Is mahine ka koi data nahi</Text>}
      </View>

      {diff !== null && (
        <View style={s.info}>
          <Ionicons name={tab === 'expense' ? (diff > 0 ? 'trending-up' : 'leaf') : (diff >= 0 ? 'trending-up' : 'trending-down')} size={20} color={C.dark} />
          <Text style={s.infoT}>
            {tab === 'expense'
              ? diff > 0 ? `Pichhle mahine se ${diff}% zyada kharcha hua.` : `Shabash! Pichhle mahine se ${Math.abs(diff)}% kam kharcha.`
              : `Income pichhle mahine se ${Math.abs(diff)}% ${diff >= 0 ? 'zyada' : 'kam'}.`}
          </Text>
        </View>
      )}

      {d.alerts.length > 0 && (
        <View style={s.card}>
          <Text style={[s.h, { marginBottom: 6 }]}>⚠️ Faltu kharche alert</Text>
          {d.alerts.map(a => (
            <View key={a.category} style={s.alRow}>
              <View style={[s.alIc, { backgroundColor: catMeta(a.category).color }]}><Ionicons name={catMeta(a.category).icon} size={16} color="#fff" /></View>
              <Text style={{ flex: 1, fontSize: 12.5, color: C.ink, lineHeight: 17 }}>{a.msg}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={s.card}>
        <Text style={s.h}>{tab === 'expense' ? 'Spending Trend' : 'Income Trend'}</Text>
        <View style={s.bars}>
          {d.tr.map((t, i) => {
            const last = i === d.tr.length - 1;
            return (
              <View key={t.key} style={{ alignItems: 'center', flex: 1 }}>
                {last && t.amount > 0 && <View style={s.tip}><Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{inr(t.amount)}</Text></View>}
                <View style={[s.bar, { height: Math.max((t.amount / max) * 120, 4), backgroundColor: last ? C.dark : C.light }]} />
                <Text style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>{t.label}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {d.cats.length > 0 && (
        <View style={s.card}>
          <Text style={[s.h, { marginBottom: 4 }]}>Category wise</Text>
          {d.cats.map(c => (
            <View key={c.category} style={{ marginTop: 12 }}>
              <View style={s.rowBetween}>
                <Text style={{ fontWeight: '600', color: C.ink, fontSize: 13 }}>{c.category}</Text>
                <Text style={{ fontWeight: '700', color: C.ink, fontSize: 13 }}>{inr(c.amount)}</Text>
              </View>
              <View style={s.track}><View style={[s.fill, { width: `${Math.max(c.pct * 100, 2)}%`, backgroundColor: catMeta(c.category).color }]} /></View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', color: C.ink, textAlign: 'center', marginBottom: 16 },
  seg: { flexDirection: 'row', backgroundColor: C.pale, borderRadius: 99, padding: 4, marginBottom: 16 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 99, alignItems: 'center' },
  segOn: { backgroundColor: C.dark },
  card: { backgroundColor: C.card, borderRadius: 22, padding: 18, marginBottom: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  h: { fontSize: 16, fontWeight: '800', color: C.ink },
  empty: { color: C.muted, textAlign: 'center', marginVertical: 26 },
  info: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.pale, borderRadius: 18, padding: 14, marginBottom: 14, gap: 10 },
  infoT: { flex: 1, color: C.ink, fontWeight: '600', fontSize: 13 },
  alRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 10 },
  alIc: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: 170, marginTop: 10 },
  bar: { width: 26, borderRadius: 8 },
  tip: { backgroundColor: C.dark, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, marginBottom: 5 },
  track: { height: 8, backgroundColor: C.pale, borderRadius: 4, marginTop: 6, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
});
