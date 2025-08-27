import { Routes, Route } from "react-router-dom";

import OwnerLogin from "../pages/owner/auth/OwnerLogin";
import EmployeeLogin from "../pages/employee/auth/EmployeeLogin";
import EmployeeSetup from "../pages/employee/auth/EmployeeSetup";

import OwnerRoute from "./OwnerRoute";

import AuthRoute from "./AuthRoute";
import LoginChoice from "../pages/LoginChoice";

import EmployeeTaskPage from "../pages/employee/tasks/EmployeeTaskPage";

import OwnerEmployeePage from "../pages/owner/employees/OwnerEmployeePage";
import OwnerTaskPage from "../pages/owner/tasks/OwnerTaskPage";
import OwnerChatPage from '../pages/owner/chat/OwnerChatPage';
import EmployeeRoute from "./EmployeeRoute";
import EmployeeProfilePage from "../pages/employee/profile/EmployeeProfilePage";
import EmployeeChatPage from "../pages/employee/chat/EmployeeChatPage";

const RootRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<AuthRoute><LoginChoice /></AuthRoute>} />

      <Route
        path="/owner/login"
        element={
          <AuthRoute>
            <OwnerLogin />
          </AuthRoute>
        }
      />

      <Route
        path="/employee/setup"
        element={
          <AuthRoute>
            <EmployeeSetup />
          </AuthRoute>
        }
      />

      <Route
        path="/employee/login"
        element={
          <AuthRoute>
            <EmployeeLogin />
          </AuthRoute>
        }
      />
      <Route
        path="/owner/employees"
        element={
          <OwnerRoute>
            <OwnerEmployeePage />
          </OwnerRoute>
        }
      />
      <Route
        path="/owner/tasks"
        element={
          <OwnerRoute>
            <OwnerTaskPage />
          </OwnerRoute>
        }
      />
      <Route
        path="/owner/chat"
        element={
          <OwnerRoute>
            <OwnerChatPage />
          </OwnerRoute>
        }
      />

      <Route
        path="/employee/tasks"
        element={
          <EmployeeRoute>
            <EmployeeTaskPage />
          </EmployeeRoute>
        }
      />

      <Route
        path="/employee/profile"
        element={
          <EmployeeRoute>
            <EmployeeProfilePage />
          </EmployeeRoute>
        }
      />
      <Route path="/employee/chat" element={<EmployeeRoute><EmployeeChatPage /></EmployeeRoute>} />
    </Routes>
  );
};

export default RootRouter;