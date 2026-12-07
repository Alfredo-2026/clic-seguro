/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Layout } from './components/Layout';
import { ErpProvider, useErp } from './context/ErpContext';
import { ComprasAdquisicionesView } from './views/ComprasAdquisicionesView';
import { InventarioAlmacenesView } from './views/InventarioAlmacenesView';
import { ResumenErpView } from './views/ResumenErpView';
import { SecondaryModulesView } from './views/SecondaryModulesView';
import { VentasServiciosView } from './views/VentasServiciosView';

const ErpRouter: React.FC = () => {
  const { activeRoute } = useErp();

  switch (activeRoute) {
    case 'resumen-erp':
      return <ResumenErpView />;
    case 'ventas-y-servicios':
      return <VentasServiciosView />;
    case 'compras-y-adquisiciones':
      return <ComprasAdquisicionesView />;
    case 'inventario-y-almacenes':
      return <InventarioAlmacenesView />;
    default:
      return <SecondaryModulesView route={activeRoute} />;
  }
};

export default function App() {
  return (
    <ErpProvider>
      <Layout>
        <ErpRouter />
      </Layout>
    </ErpProvider>
  );
}
