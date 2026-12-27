import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import './App.css';
import { Header } from './component/Header';
import HeroAudioShowcase from './component/HeroAudioShowcase';
import TrustedBy from './component/TrustedBy';
import BenchmarkSection from './component/BenchmarkSection';
import GlobalLocalesSection from './component/GlobalLocalesSection';
import PricingSection from './component/PricingSection';
import Footer from './component/Footer';
import { DashboardPage as StudioDashboardPage } from './Dashboard/DashboardPage';

function LandingPage() {
  const navigate = useNavigate();

  const goToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="app-shell">
      <Header
        onPrimaryClick={goToDashboard}
        onSecondaryClick={goToDashboard}
      />
      <main>
        <HeroAudioShowcase />
        <TrustedBy />
        <BenchmarkSection />
        <GlobalLocalesSection />
        <PricingSection
          onGetStarted={goToDashboard}
          onSeeFullPricing={goToDashboard}
        />
      </main>
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<StudioDashboardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;