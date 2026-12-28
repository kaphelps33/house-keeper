import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function PublicRoute() {
  const { auth } = useAuth();

  return auth?.accessToken ? (
    <Navigate to={"/dashboard"} replace />
  ) : (
    <Outlet />
  );
}
