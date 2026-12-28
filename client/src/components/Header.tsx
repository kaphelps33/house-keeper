import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import Button from "./atoms/button/Button";
import useLogout from "../hooks/useLogout";

/**
 * Global page header component
 */
function Header() {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const logout = useLogout();

  const signOut = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="p-3 flex flex-row items-center justify-between bg-light-green w-full">
      <Link to="/" className="text-3xl font-black">
        House Keeper
      </Link>
      {auth.accessToken ? (
        <Button
          children={"Logout"}
          variant="danger"
          onClick={() => signOut()}
        />
      ) : (
        <div className="flex gap-3">
          <Link to={"/login"}>
            <Button
              children={"Login"}
              variant="primary"
              onClick={() => (window.location.href = "/login")}
            />
          </Link>
          <Link to={"/sign-up"}>
            <Button children={"Sign Up"} variant="secondary" />
          </Link>
        </div>
      )}
    </header>
  );
}

export default Header;
