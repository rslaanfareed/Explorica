import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';

import { AuthProvider } from './context/AuthContext';
import TravelChatbot from './components/TravelChatbot';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PlanTrip from './pages/PlanTrip';
import TripDetails from './pages/TripDetails';
import DestinationDetails from './pages/DestinationDetails';
import Discover from './pages/Discover';

import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>

                <Routes>
                    <Route path="/" element={<Home />} />

                    <Route
                        path="/discover"
                        element={<Discover />}
                    />

                    <Route
                        path="/destinations/:slug"
                        element={<DestinationDetails />}
                    />

                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/plan-trip" element={<PlanTrip />} />
                        <Route path="/trips/:id" element={<TripDetails />} />
                    </Route>

                    <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                        {/* Admin routes */}
                    </Route>
                </Routes>

                <TravelChatbot />

            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;