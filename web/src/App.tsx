/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ControlCenterProvider,
  useControlCenter,
} from './context/ControlCenterContext';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { NodeTelemetryDrawer } from './components/NodeTelemetryDrawer';
import { ModalsAndToast } from './components/ModalsAndToast';
import { DashboardView } from './views/DashboardView';
import { NodesMonitoringView } from './views/NodesMonitoringView';
import { CoverageMapView } from './views/CoverageMapView';
import { EmergencyManagementView } from './views/EmergencyManagementView';
import {
  EmergencyAlertsView,
  EventHistoryView,
  ReportsStatsView,
  SystemSettingsView,
  UsersAndOperatorsView,
} from './views/SecondaryViews';

const ControlCenterShell: React.FC = () => {
  const { activeRoute } = useControlCenter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderView = () => {
    switch (activeRoute) {
      case 'inicio-dashboard':
        return <DashboardView />;
      case 'monitoreo-de-nodos':
        return <NodesMonitoringView />;
      case 'mapa-de-cobertura':
        return <CoverageMapView />;
      case 'alertas-de-emergencia':
        return <EmergencyAlertsView />;
      case 'gestion-de-emergencias':
        return <EmergencyManagementView />;
      case 'historial-de-eventos':
        return <EventHistoryView />;
      case 'usuarios-y-operadores':
        return <UsersAndOperatorsView />;
      case 'reportes-y-estadisticas':
        return <ReportsStatsView />;
      case 'configuracion-del-sistema':
        return <SystemSettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-72">
        <TopHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="w-full pt-16 bg-surface min-h-screen">
          {renderView()}
        </main>
      </div>

      <NodeTelemetryDrawer />
      <ModalsAndToast />
    </div>
  );
};

export default function App() {
  return (
    <ControlCenterProvider>
      <ControlCenterShell />
    </ControlCenterProvider>
  );
}
