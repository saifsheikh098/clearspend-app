import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, inr } from '../theme';
import Donut, { Legend } from '../components/Donut';
import TxRow from '../components/TxRow';
import { byCategory, getAlerts, inMonth, monthKey, prevMonthKey, sum, MONTHS } from '../lib/insights';

function greet() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function HomeScreen({ txs, onDelete, onOpenAdd, goTo }: any) {
  const [hide, setHide] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const now = new Date();
  const key = monthKey(now);

  const d = useMemo(() => {
    const income = sum(txs.filter((t: any) => t.type === 'income'));
    const expense = sum(txs.filter((t: any) => t.type === 'expense'));
    const cur = inMonth(txs, key, 'expense');
    const prev = sum(inMonth(txs, prevMonthKey(key), 'expense'));
    const curTotal = sum(cur);
    const change = prev ? Math.round(((curTotal - prev) / prev) * 100) : null;
    return { balance: income - expense, cats: byCategory(cur), curTotal, change, alerts: getAlerts(txs, key) };
  }, [txs]);

  function confirmDelete(id: string) {
    Alert.alert('Delete Transaction?', 'Kya aap ise hatana chahte hain?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(id) },
    ]);
  }

  const list = showAll ? txs : txs.slice(0, 5);
  const up = d.change !== null && d.change > 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 18, paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={s.head}>
        <View>
          <Text style={s.hello}>{greet()}</Text>
          <Text style={s.sub}>Let's build your brighter future</Text>
        </View>
        <TouchableOpacity style={s.iconBtn} onPress={() => goTo('analytics')}>
          <Ionicons name="notifications-outline" size={20} color={C.ink} />
          {d.alerts.length > 0 && <View style={s.dot} />}
        </TouchableOpacity>
      </View>

      {/* Balance */}
      <View style={s.balance}>
        <View style={s.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={s.walletIc}><Ionicons name="wallet" size={13} color={C.light} /></View>
            <Text style={s.balLabel}>Total Balance</Text>
            <TouchableOpacity onPress={() => setHide(!hide)} style={{ marginLeft: 8 }}>
              <Ionicons name={hide ? 'eye-off-outline' : 'eye-outline'} size={16} color="#cfe0c9" />
            </TouchableOpacity>
          </View>
          <Ionicons name="stats-chart" size={16} color={C.light} />
        </View>
        <View style={[s.rowBetween, { marginTop: 14, alignItems: 'flex-end' }]}>
          <Text style={s.balAmt}>{hide ? '₹ • • • •' : inr(d.balance)}</Text>
          {d.change !== null && (
            <View style={{ alignItems: 'flex-end' }}>
              <View style={[s.pill, { backgroundColor: up ? 'rgba(217,83,79,.25)' : 'rgba(168,197,160,.25)' }]}>
                <Text style={{ color: up ? '#ffb3b0' : C.light, fontWeight: '700', fontSize: 12 }}>{up ? '▲' : '▼'} {Math.abs(d.change)}%</Text>
              </View>
              <Text style={{ color: '#cfe0c9', fontSize: 11, marginTop: 4 }}>kharcha vs last month</Text>
            </View>
          )}
        </View>
      </View>

      {/* Quick actions */}
      <View style={s.actions}>
        {[
          { ic: 'add', t: 'Add Money', on: () => onOpenAdd('income') },
          { ic: 'remove', t: 'Add Expense', on: () => onOpenAdd('expense') },
          { ic: 'pie-chart-outline', t: 'Analytics', on: () => goTo('analytics') },
          { ic: 'sparkles-outline', t: 'Ask AI', on: () => goTo('ai') },
        ].map(a => (
          <TouchableOpacity key={a.t} style={{ alignItems: 'center', width: '24%' }} onPress={a.on}>
            <View style={s.actIc}><Ionicons name={a.ic as any} size={21} color={C.ink} /></View>
            <Text style={s.actTxt}>{a.t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Overspend alerts */}
      {d.alerts.slice(0, 2).map(a => (
        <TouchableOpacity key={a.category} activeOpacity={0.8} onPress={() => goTo('analytics')}
          style={[s.alert, a.level === 'warn' && { backgroundColor: '#fdf5e6', borderColor: '#f3dfb5' }]}>
          <View style={[s.alertIc, a.level === 'warn' && { backgroundColor: '#f6e3bd' }]}>
            <Ionicons name="warning" size={18} color={a.level === 'warn' ? C.amber : C.red} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.alertT, a.level === 'warn' && { color: C.amber }]}>Zyada kharcha: {a.category}</Text>
            <Text style={s.alertM}>{a.msg}</Text>
          </View>
        </TouchableOpacity>
      ))}

      {/* Spending circle */}
      <View style={s.card}>
        <View style={s.rowBetween}>
          <Text style={s.h}>Your Spending</Text>
          <Text style={{ color: C.muted, fontSize: 12.5 }}>{MONTHS[now.getMonth()]} {now.getFullYear()}</Text>
        </View>
        {d.cats.length ? (
          <>
            <View style={{ alignItems: 'center', marginTop: 14 }}>
              <Donut data={d.cats} total={d.curTotal} />
            </View>
            <Legend data={d.cats} />
          </>
        ) : (
          <Text style={s.empty}>Is mahine koi kharcha nahi. + dabake add karo.</Text>
        )}
      </View>

      {d.cats.length > 0 && d.alerts.length === 0 && (
        <View style={s.good}>
          <View style={s.goodIc}><Ionicons name="leaf" size={18} color={C.dark} /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', color: C.ink }}>Badhiya! Kharcha control mein hai</Text>
            <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>Koi faltu kharcha nahi mila is mahine.</Text>
          </View>
        </View>
      )}

      {/* Transactions */}
      <View style={[s.card, { paddingBottom: 6 }]}>
        <View style={s.rowBetween}>
          <Text style={s.h}>Recent Transactions</Text>
          {txs.length > 5 && (
            <TouchableOpacity onPress={() => setShowAll(!showAll)}>
              <Text style={{ color: C.muted, fontSize: 12.5 }}>{showAll ? 'Kam dikhao' : 'See all →'}</Text>
            </TouchableOpacity>
          )}
        </View>
        {list.length ? list.map((t: any, i: number) => (
          <TxRow key={String(t.id || i)} item={t} onLongPress={() => confirmDelete(String(t.id))} />
        )) : <Text style={s.empty}>Koi transaction nahi</Text>}
        {list.length > 0 && <Text style={{ color: C.muted, fontSize: 11, textAlign: 'center', marginVertical: 8 }}>Delete karne ke liye dabake rakho</Text>}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  hello: { fontSize: 20, fontWeight: '800', color: C.ink },
  sub: { fontSize: 12.5, color: C.muted, marginTop: 2 },
  iconBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 10, right: 11, width: 8, height: 8, borderRadius: 4, backgroundColor: C.red },
  balance: { backgroundColor: C.dark, borderRadius: 24, padding: 20 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  walletIc: { width: 22, height: 22, borderRadius: 7, backgroundColor: 'rgba(255,255,255,.12)', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  balLabel: { color: '#e4eee0', fontSize: 13.5, fontWeight: '600' },
  balAmt: { color: '#fff', fontSize: 34, fontWeight: '800', letterSpacing: -0.5 },
  pill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 99 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 20 },
  actIc: { width: 54, height: 54, borderRadius: 18, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  actTxt: { fontSize: 11.5, color: C.ink, marginTop: 7, fontWeight: '600' },
  alert: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.redBg, borderWidth: 1, borderColor: '#f6cfcc', borderRadius: 18, padding: 14, marginBottom: 12 },
  alertIc: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#f9d6d3', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  alertT: { fontWeight: '800', color: C.red, fontSize: 13.5 },
  alertM: { color: C.ink, fontSize: 12.5, marginTop: 2, lineHeight: 17 },
  card: { backgroundColor: C.card, borderRadius: 22, padding: 18, marginBottom: 14 },
  h: { fontSize: 16, fontWeight: '800', color: C.ink },
  empty: { color: C.muted, textAlign: 'center', marginVertical: 22 },
  good: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.pale, borderRadius: 18, padding: 14, marginBottom: 14 },
  goodIc: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#d3e2cc', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
});
