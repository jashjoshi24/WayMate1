import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import RoleSelect from './pages/RoleSelect';
import LoadingScreen from './components/LoadingScreen';

// Driver Pages
import DriverLayout from './pages/driver/DriverLayout';
import DriverDashboard from './pages/driver/DriverDashboard';
import OfferRide from './pages/driver/OfferRide';
import MyRides from './pages/driver/MyRides';
import RideRequests from './pages/driver/RideRequests';
import MyVehicle from './pages/driver/MyVehicle';
import DriverProfile from './pages/driver/DriverProfile';
import Notifications from './pages/driver/Notifications';

// Rider Pages
import RiderLayout from './pages/rider/RiderLayout';
import RiderDashboard from './pages/rider/RiderDashboard';
import FindRide from './pages/rider/FindRide';
import RideBooking from './pages/rider/RideBooking';
import RiderMyRides from './pages/rider/MyRides';
import Payments from './pages/rider/Payments';
import RiderProfile from './pages/rider/RiderProfile';
import RiderNotifications from './pages/rider/Notifications';
import SOS from './pages/rider/SOS';
import TrackRide from './pages/rider/TrackRide';

function AppContent() {
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    // Only show initial loading on mount
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000); 
    return () => clearTimeout(timer);
  }, []); // Remove location.pathname dependency

  return (
    <>
      {isLoading && <LoadingScreen />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/role-select" element={<RoleSelect />} />

        {/* Driver Routes */}
        <Route path="/driver" element={<DriverLayout />}>
          <Route index element={<DriverDashboard />} />
          <Route path="offer-ride" element={<OfferRide />} />
          <Route path="my-rides" element={<MyRides />} />
          <Route path="ride-requests" element={<RideRequests />} />
          <Route path="my-vehicle" element={<MyVehicle />} />
          <Route path="profile" element={<DriverProfile />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>

        {/* Rider Routes */}
        <Route path="/rider" element={<RiderLayout />}>
          <Route index element={<RiderDashboard />} />
          <Route path="find-ride" element={<FindRide />} />
          <Route path="book-ride/:id" element={<RideBooking />} />
          <Route path="my-rides" element={<RiderMyRides />} />
          <Route path="payments" element={<Payments />} />
          <Route path="profile" element={<RiderProfile />} />
          <Route path="notifications" element={<RiderNotifications />} />
          <Route path="sos" element={<SOS />} />
          <Route path="track/:rideId" element={<TrackRide />} />
        </Route>
      </Routes>
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
