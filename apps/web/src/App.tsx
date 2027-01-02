import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { EmBreve } from './pages/EmBreve';
import { DetalhePainel } from './pages/empresas/detalhe/DetalhePainel';
import { NovaEmpresaPainel } from './pages/empresas/detalhe/NovaEmpresaPainel';
import { EmpresasPage } from './pages/empresas/EmpresasPage';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/empresas" replace />} />
        <Route path="/empresas" element={<EmpresasPage />}>
          <Route path="nova" element={<NovaEmpresaPainel />} />
          <Route path=":id" element={<DetalhePainel />} />
        </Route>
        <Route path="/painel" element={<EmBreve titulo="Painel" fase="fase 4" />} />
        <Route path="/em-andamento" element={<EmBreve titulo="Em andamento" fase="fase 4" />} />
        <Route path="*" element={<Navigate to="/empresas" replace />} />
      </Routes>
    </Layout>
  );
}
