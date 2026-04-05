import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Visualization from './pages/Visualization';
import PredictiveAnalytics from './pages/PredictiveAnalytics';

function App() {
  return (
    <Router>
      <div className="relative w-screen h-screen overflow-hidden bg-black text-[#38bdf8] font-mono selection:bg-green-500/30 flex flex-col">
        
        {/* Global persistent layers across all routes */}
        <Navbar />

        {/* Dynamic Route Content */}
        <div className="flex-1 w-full relative overflow-y-auto overflow-x-hidden">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/visualization" element={<Visualization />} />
            <Route path="/intelligence" element={<PredictiveAnalytics />} />
          </Routes>
        </div>

        {/* Global CRT Effects Overlay (Applied over all pages) */}
        <div className="crt-overlay"></div>
        <div className="crt-scanline"></div>

      </div>
    </Router>
  );
}

export default App;
