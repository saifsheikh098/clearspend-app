import { registerRootComponent } from 'expo';
import React, { useEffect, useState } from 'react';
import { SafeAreaView, Text, View, TouchableOpacity, Platform, StatusBar, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from './src/screens/HomeScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';
import AIChatScreen from './src/screens/AIChatScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import AddTxModal from './src/components/AddTxModal';
import { getTransactions, addTransaction, deleteTransaction } from './src/lib/store';
import { getAlerts } from './src/lib/insights';
import { Transaction } from './src/lib/supabase';
import { C } from './src/theme';

type Tab = 'home' | 'analytics' | 'ai';

export default function App() {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(true);
  const [tab, setTab] = useState<Tab>('home');
  const [txs, setTxs] = useState<Transaction[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [addType, setAddType] = useState<'expense' | 'income'>('expense');

  useEffect(() => {
    Promise.all([getTransactions(), AsyncStorage.getItem('clearspend_onboarded')]).then(([t, ob]) => {
      setTxs(t); setOnboarded(ob === '1'); setReady(true);
    });
  }, []);

  function finishOnboarding() { AsyncStorage.setItem('clearspend_onboarded', '1'); setOnboarded(true); }

  function openAdd(t: 'expense' | 'income' = 'expense') { setAddType(t); setAddOpen(true); }

  async function handleAdd(tx: Transaction) {
    const before = getAlerts(txs).map(a => a.category);
    const updated = await addTransaction(tx);
    setTxs(updated);
    setAddOpen(false);
    // Naya kharcha zyada / faltu ho gaya to turant alert
    if (tx.type === 'expense') {
      const hit = getAlerts(updated).find(a => a.category === tx.category && !before.includes(a.category));
      if (hit) setTimeout(() => Alert.alert('⚠️ Zyada kharcha!', hit.msg), 350);
    }
  }

  async function handleDelete(id: string) { setTxs(await deleteTransaction(id)); }

  const padTop = Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 0;

  if (!ready) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  if (!onboarded) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.dark, paddingTop: padTop }}>
        <StatusBar barStyle="light-content" backgroundColor={C.dark} />
        <OnboardingScreen onDone={finishOnboarding} />
      </SafeAreaView>
    );
  }

  const NavBtn = ({ id, icon, label }: { id: Tab; icon: any; label: string }) => {
    const on = tab === id;
    return (
      <TouchableOpacity style={s.nav} onPress={() => setTab(id)}>
        <Ionicons name={on ? icon : `${icon}-outline`} size={21} color={on ? C.dark : C.muted} />
        <Text style={[s.navT, on && { color: C.dark, fontWeight: '800' }]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg, paddingTop: padTop }}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <View style={{ flex: 1 }}>
        {tab === 'home' && <HomeScreen txs={txs} onDelete={handleDelete} onOpenAdd={openAdd} goTo={setTab} />}
        {tab === 'analytics' && <AnalyticsScreen txs={txs} />}
        {tab === 'ai' && <AIChatScreen transactions={txs} />}
      </View>

      <View style={s.bar}>
        <NavBtn id="home" icon="home" label="Home" />
        <NavBtn id="analytics" icon="pie-chart" label="Analytics" />
        <View style={s.nav}>
          <TouchableOpacity style={s.fab} activeOpacity={0.85} onPress={() => openAdd('expense')}>
            <Ionicons name="add" size={30} color="#fff" />
          </TouchableOpacity>
        </View>
        <NavBtn id="ai" icon="sparkles" label="AI Chat" />
        <TouchableOpacity style={s.nav} onPress={() => openAdd('income')}>
          <Ionicons name="wallet-outline" size={21} color={C.muted} />
          <Text style={s.navT}>Income</Text>
        </TouchableOpacity>
      </View>

      <AddTxModal visible={addOpen} initialType={addType} onClose={() => setAddOpen(false)} onSave={handleAdd} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingTop: 8, paddingBottom: 10, borderTopLeftRadius: 24, borderTopRightRadius: 24, elevation: 12, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12 },
  nav: { flex: 1, alignItems: 'center' },
  navT: { fontSize: 11, color: C.muted, marginTop: 3, fontWeight: '600' },
  fab: { width: 58, height: 58, borderRadius: 29, backgroundColor: C.dark, alignItems: 'center', justifyContent: 'center', marginTop: -30, borderWidth: 5, borderColor: C.bg },
});

registerRootComponent(App);
