import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Toast from './components/Toast.jsx';
import AIRecommendationModal from './components/AIRecommendationModal.jsx';
import Home from './pages/Home.jsx';
import Vegetables from './pages/Vegetables.jsx';
import Compare from './pages/Compare.jsx';
import ShopDetails from './pages/ShopDetails.jsx';
import OwnerDashboard from './pages/OwnerDashboard.jsx';
import RegisterShop from './pages/RegisterShop.jsx';
import About from './pages/About.jsx';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-stone-50 text-slate-900">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/vegetables" element={<Vegetables />} />
              <Route path="/compare/:vegetableId" element={<Compare />} />
              <Route path="/shop/:shopId" element={<ShopDetails />} />
              <Route path="/owner" element={<OwnerDashboard />} />
              <Route path="/register" element={<RegisterShop />} />
              <Route path="/about" element={<About />} />
            </Routes>
          </main>
          <Footer />
          <AIRecommendationModal />
          <Toast />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
