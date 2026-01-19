import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import CustomersPage from "./pages/CustomersPage.jsx";
import PaymentsPage from "./pages/PaymentsPage.jsx";
import TransfersPage from "./pages/TransfersPage.jsx";
import WebhooksPage from "./pages/WebhooksPage.jsx";
import AccountPage from "./pages/AccountPage.jsx";
import VisualizerPage from "./pages/VisualizerPage.jsx";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<SettingsPage />} />
        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/transfers" element={<TransfersPage />} />
        <Route path="/webhooks" element={<WebhooksPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/visualizer" element={<VisualizerPage />} />
      </Routes>
    </Layout>
  );
}

