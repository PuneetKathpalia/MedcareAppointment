import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";

import Dashboard from "./pages/Dashboard/Dashboard";
import Patients from "./pages/Patients/Patients";
import Doctors from "./pages/Doctors/Doctors";
import Schedules from "./pages/Schedules/Schedules";
import Appointments from "./pages/Appointments/Appointments";
import PatientProfile from "./pages/Profile/PatientProfile";
import Receptionists from "./pages/Admin/Receptionists";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >

          {/* ALL LOGGED-IN USERS */}
          <Route
            index
            element={<Dashboard />}
          />

          {/* ADMIN + RECEPTIONIST */}
          <Route
            path="patients"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "RECEPTIONIST"]}>
                <Patients />
              </ProtectedRoute>
            }
          />

          {/* ADMIN + PATIENT + RECEPTIONIST */}
          <Route
            path="doctors"
            element={
              <ProtectedRoute
                allowedRoles={["ADMIN", "PATIENT", "RECEPTIONIST"]}
              >
                <Doctors />
              </ProtectedRoute>
            }
          />

          <Route
            path="schedules"
            element={
              <ProtectedRoute
                allowedRoles={["ADMIN", "DOCTOR", "RECEPTIONIST"]}
              >
                <Schedules />
              </ProtectedRoute>
            }
          />

          <Route
            path="appointments"
            element={
              <ProtectedRoute
                allowedRoles={[
                  "ADMIN",
                  "DOCTOR",
                  "PATIENT",
                  "RECEPTIONIST",
                ]}
              >
                <Appointments />
              </ProtectedRoute>
            }
          />


          <Route
            path="profile"
            element={
              <ProtectedRoute
                allowedRoles={["PATIENT"]}
              >
                <PatientProfile />
              </ProtectedRoute>
            }
          />

          <Route
            path="receptionists"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Receptionists />
              </ProtectedRoute>
            }
          />

        </Route>
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;