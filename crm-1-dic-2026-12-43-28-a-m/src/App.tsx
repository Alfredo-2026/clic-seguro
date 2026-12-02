/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LayoutShell } from './components/LayoutShell';
import { DashboardPrincipalView } from './views/ops/DashboardPrincipalView';
import { MonitoreoNodosView } from './views/ops/MonitoreoNodosView';
import { MapaCoberturaView } from './views/ops/MapaCoberturaView';
import { GestionEmergenciasView } from './views/ops/GestionEmergenciasView';
import {
  AlertasEmergenciaView,
  ConfiguracionSistemaView,
  HistorialEventosView,
  UsuariosOperadoresView,
} from './views/ops/OpsSecondaryViews';
import { ResumenCrmView } from './views/crm/ResumenCrmView';
import { ClientesOrganizacionesView } from './views/crm/ClientesOrganizacionesView';
import { SeguimientoIncidenciasView } from './views/crm/SeguimientoIncidenciasView';
import { SatisfaccionSoporteView } from './views/crm/SatisfaccionSoporteView';
import {
  ComunicacionesHistorialView,
  ContactosUsuariosView,
  FidelizacionContinuidadView,
  ReportesAnalisisCrmView,
  SolicitudesAtencionView,
} from './views/crm/CrmSecondaryViews';

const AppRouter: React.FC = () => {
  const { workspace, opsRoute, crmRoute } = useApp();

  if (workspace === 'ops') {
    switch (opsRoute) {
      case 'dashboard-principal':
        return <DashboardPrincipalView />;
      case 'monitoreo-de-nodos':
        return <MonitoreoNodosView />;
      case 'mapa-de-cobertura':
        return <MapaCoberturaView />;
      case 'alertas-de-emergencia':
        return <AlertasEmergenciaView />;
      case 'gestion-de-incidentes':
        return <GestionEmergenciasView />;
      case 'historial-de-eventos':
        return <HistorialEventosView />;
      case 'usuarios-y-operadores':
        return <UsuariosOperadoresView />;
      case 'configuracion-del-sistema':
        return <ConfiguracionSistemaView />;
      default:
        return <DashboardPrincipalView />;
    }
  }

  switch (crmRoute) {
    case 'resumen-crm':
      return <ResumenCrmView />;
    case 'clientes-y-organizaciones':
      return <ClientesOrganizacionesView />;
    case 'contactos-y-usuarios':
      return <ContactosUsuariosView />;
    case 'seguimiento-de-incidencias':
      return <SeguimientoIncidenciasView />;
    case 'solicitudes-y-atencion':
      return <SolicitudesAtencionView />;
    case 'comunicaciones-e-historial':
      return <ComunicacionesHistorialView />;
    case 'satisfaccion-y-feedback':
      return <SatisfaccionSoporteView initialFocus="feedback" />;
    case 'soporte-postimplementacion':
      return <SatisfaccionSoporteView initialFocus="support" />;
    case 'fidelizacion-y-continuidad':
      return <FidelizacionContinuidadView />;
    case 'reportes-y-analisis-crm':
      return <ReportesAnalisisCrmView />;
    default:
      return <ResumenCrmView />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <LayoutShell>
        <AppRouter />
      </LayoutShell>
    </AppProvider>
  );
}
