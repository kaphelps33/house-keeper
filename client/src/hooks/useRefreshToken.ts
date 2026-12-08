import axios from "../api/axios";
import useAuth from "./useAuth";

const useRefreshToken = () => {
  const { setAuth } = useAuth();

  const refresh = async () => {
    console.log("refreshing...");
    const response = await axios.get("/auth/refresh", {
      withCredentials: true
    });
    setAuth((prev) => {
      return {
        ...prev,
        username: response.data.username,
        accessToken: response.data.accessToken
      };
    });
    return response.data.accessToken;
  };
  return refresh;
};

export default useRefreshToken;
