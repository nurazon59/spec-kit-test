import React, { useEffect } from 'react';
import { MainLayout } from './components/layout/MainLayout';
import { ToolList } from './components/tools/ToolList';
import { AlertNotification } from './components/alerts/AlertNotification';
import { useNailStore } from './stores/nail-store';
import './App.css';

function App() {
  const loadTools = useNailStore(state => state.loadTools);
  const loadActiveAlerts = useNailStore(state => state.loadActiveAlerts);

  useEffect(() => {
    loadTools();
    loadActiveAlerts();
  }, []);

  return (
    <>
      <MainLayout>
        <ToolList />
      </MainLayout>
      <AlertNotification />
    </>
  );
}

export default App;