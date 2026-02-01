import React, { useMemo, useCallback, useState, useEffect, useRef } from 'react';
import { supabase } from './supabaseClient';

import { User, HistoryLog, HistoryAction, UserPlacements, BudgetSheet } from './types';
import { INITIAL_HISTORY, APP_NAME, INITIAL_PLACEMENTS, INITIAL_BUDGETS } from './constants';

import Login from './components/Login';
import Dashboard from './components/Dashboard';
import HistoryView from './components/HistoryView';
import PlacementsView from './components/PlacementsView';
import BudgetView from './components/BudgetView';
import SettingsView from './components/SettingsView';

type Tab = 'dashboard' | 'budget' | 'test_budget' | 'placements' | 'history' | 'settings';

// on garde uniquement les users en local (pin local). tout le reste passe supabase.
const LS_USERS_KEY = 'etat-comptes:users:v1';

const DEFAULT_USERS: User[] = [
  { id: 'u1', name: 'Guillaume', role: 'admin', pin: '1234' },
  { id: 'u2', name: 'Flo', role: 'admin', pin: '0000' },
];

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  const [users, setUsers] = useState<User[]>(DEFAULT_USERS);

  // données partagées (supabase)
  const [placements, setPlacements] = useState<UserPlacements[]>(INITIAL_PLACEMENTS);
  const [budgets, setBudgets] = useState<BudgetSheet[]>(INITIAL_BUDGETS);
  const [testBudgets, setTestBudgets] = useState<BudgetSheet[]>(INITIAL_BUDGETS);
  const [history, setHistory] = useState<HistoryLog[]>(INITIAL_HISTORY);

  // évite de sauver immédiatement avant d’avoir fini de charger depuis supabase
  const hydratedRef = useRef(false);

  // -------------------------
  // USERS (local uniquement)
  // -------------------------
  useEffect(() => {
    const savedUsers = localStorage.getItem(LS_USERS_KEY);
    if (savedUsers) {
      try {
        const parsed = JSON.parse(savedUsers);
        if (Array.isArray(parsed) && parsed.length > 0) setUsers(parsed);
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_USERS_KEY, JSON.stringify(users));
  }, [users]);

  // -------------------------
  // CHARGEMENT INITIAL SUPABASE
  // -------------------------
  useEffect(() => {
    const loadFromSupabase = async () => {
      const { data, error } = await supabase
        .from('app_state')
        .select('*')
        .eq('id', 1)
        .single();

      console.log('SUPABASE load error ->', error);
      console.log('SUPABASE load data ->', data);

      if (!error && data) {
        setPlacements(data.placements ?? []);
        setBudgets(data.budgets ?? []);
        setTestBudgets(data.test_budgets ?? []);
        setHistory(data.history ?? []);
      }

      hydratedRef.current = true;
    };

    loadFromSupabase();
  }, []);

  // -------------------------
  // SAUVEGARDE SUPABASE (debounce)
  // -------------------------
  const saveToSupabase = useCallback(async () => {
    const { error } = await supabase
      .from('app_state')
      .update({
        placements,
        budgets,
        test_budgets: testBudgets,
        history,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1);

    console.log('SUPABASE save error ->', error);
  }, [placements, budgets, testBudgets, history]);

  useEffect(() => {
    if (!currentUser) return;
    if (!hydratedRef.current) return;

    const t = setTimeout(() => {
      saveToSupabase();
    }, 400);

    return () => clearTimeout(t);
  }, [placements, budgets, testBudgets, history, currentUser, saveToSupabase]);

  // -------------------------
  // REALTIME : reçoit les modifs des autres appareils
  // -------------------------
  useEffect(() => {
    if (!currentUser) return;

    const channel = supabase
      .channel('public:app_state')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'app_state', filter: 'id=eq.1' },
        (payload) => {
          console.log('SUPABASE realtime payload ->', payload);

          const row = payload.new as any;
          if (!row) return;

          // on marque hydraté, sinon le debounce pourrait refuser d’écrire plus tard
          hydratedRef.current = true;

          setPlacements(row.placements ?? []);
          setBudgets(row.budgets ?? []);
          setTestBudgets(row.test_budgets ?? []);
          setHistory(row.history ?? []);
        }
      )
      .subscribe((status) => {
        console.log('SUPABASE realtime status ->', status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser]);

  // -------------------------
  // HISTORIQUE / LOGIN
  // -------------------------
  const log = useCallback(
    (details: string, action: HistoryAction) => {
      if (!currentUser) return;
      setHistory((h) => [
        { id: uid(), at: new Date().toISOString(), userName: currentUser.name, action, details },
        ...h,
      ]);
    },
    [currentUser]
  );

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setActiveTab('dashboard');
    setHistory((h) => [
      { id: uid(), at: new Date().toISOString(), userName: user.name, action: 'login', details: 'Connexion' },
      ...h,
    ]);
  };

  const handleLogout = () => {
    if (currentUser) {
      setHistory((h) => [
        { id: uid(), at: new Date().toISOString(), userName: currentUser.name, action: 'logout', details: 'Déconnexion' },
        ...h,
      ]);
    }
    setCurrentUser(null);
  };

  const resetData = () => {
    if (!window.confirm('Voulez-vous vraiment réinitialiser toutes les données aux valeurs par défaut ?')) return;
    setPlacements(INITIAL_PLACEMENTS);
    setBudgets(INITIAL_BUDGETS);
    setTestBudgets(INITIAL_BUDGETS);
    setHistory([]);
    hydratedRef.current = true; // on autorise l’écriture vers supabase après reset
  };

  const handleUpdateUsersList = (updatedUsers: User[]) => {
    setUsers(updatedUsers);

    if (currentUser) {
      const me = updatedUsers.find((u) => u.id === currentUser.id);
      if (me) setCurrentUser(me);
      else handleLogout();
    }
    log("Mise à jour de la liste des utilisateurs", 'change_pin');
  };

  const onUpdatePlacements = (next: UserPlacements[]) => setPlacements(next);
  const onUpdateBudgets = (next: BudgetSheet[]) => setBudgets(next);
  const onUpdateTestBudgets = (next: BudgetSheet[]) => setTestBudgets(next);

  const role = currentUser?.role ?? 'viewer';

  const content = useMemo(() => {
    if (!currentUser) return null;
    if (activeTab === 'dashboard') return <Dashboard placements={placements} budgets={budgets} />;
    if (activeTab === 'budget')
      return (
        <BudgetView
          budgets={budgets}
          onUpdate={onUpdateBudgets}
          placements={placements}
          onUpdatePlacements={onUpdatePlacements}
          role={role}
          onLog={log}
        />
      );
    if (activeTab === 'test_budget')
      return (
        <BudgetView
          budgets={testBudgets}
          onUpdate={onUpdateTestBudgets}
          placements={[]}
          onUpdatePlacements={() => {}}
          role={role}
          onLog={() => {}}
          isTest={true}
        />
      );
    if (activeTab === 'placements') return <PlacementsView placements={placements} onUpdate={onUpdatePlacements} role={role} onLog={log} />;
    if (activeTab === 'history') return <HistoryView history={history} onReset={resetData} />;
    if (activeTab === 'settings') return <SettingsView currentUser={currentUser} allUsers={users} onUpdateUsers={handleUpdateUsersList} />;
    return null;
  }, [activeTab, placements, budgets, testBudgets, history, currentUser, role, log, users]);

  if (!currentUser) return <Login onLogin={handleLogin} users={users} />;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside className="sidebar">
        <div className="sidebarTitle" style={{ fontWeight: 800, marginBottom: 8 }}>{APP_NAME}</div>
        <div className="sidebarMeta">
          Utilisateur: <strong>{currentUser.name}</strong><br />
          Accès: {currentUser.role === 'admin' ? 'Administrateur' : 'Consultation'}
        </div>

        <div style={{ marginTop: 24, display: 'grid', gap: 8 }}>
          <button onClick={() => setActiveTab('dashboard')} className={`sidebarBtn ${activeTab === 'dashboard' ? 'sidebarBtnActive' : ''}`}>Tableau de bord</button>
          <button onClick={() => setActiveTab('budget')} className={`sidebarBtn ${activeTab === 'budget' ? 'sidebarBtnActive' : ''}`}>Comptes</button>
          <button onClick={() => setActiveTab('test_budget')} className={`sidebarBtn ${activeTab === 'test_budget' ? 'sidebarBtnActive' : ''}`} style={activeTab === 'test_budget' ? { borderColor: '#f59e0b', background: '#fffbeb' } : {}}>Comptes TEST 🧪</button>
          <button onClick={() => setActiveTab('placements')} className={`sidebarBtn ${activeTab === 'placements' ? 'sidebarBtnActive' : ''}`}>Saisie Placements</button>
          <button onClick={() => setActiveTab('history')} className={`sidebarBtn ${activeTab === 'history' ? 'sidebarBtnActive' : ''}`}>Historique</button>
          <button onClick={() => setActiveTab('settings')} className={`sidebarBtn ${activeTab === 'settings' ? 'sidebarBtnActive' : ''}`}>Mon Profil 👤</button>
        </div>

        <div style={{ marginTop: 'auto', paddingTop: 16 }}>
          <button onClick={handleLogout} className="primaryBtn" style={{ background: '#ef4444', borderColor: '#ef4444' }}>Déconnexion</button>
        </div>
      </aside>

      <main className="main" style={{ overflowY: 'auto' }}>
        {content}
      </main>
    </div>
  );
}
