import { useState, useEffect } from "react";
import useAuth from "../hooks/useAuth";
import { isAxiosError } from "axios";
import AddHome from "../components/AddHome";
import Rooms from "../components/Rooms";
import useAxiosPrivate from "../hooks/useAxiosPrivate";

function Dashboard() {
  const { auth } = useAuth();

  const [home, setHome] = useState(null);
  const axiosPrivate = useAxiosPrivate();

  useEffect(() => {
    if (!auth.username) {
      return;
    }
    const fetchHome = async () => {
      try {
        const response = await axiosPrivate.get("/home");
        console.log(response.data);
        setHome(response.data.home);
      } catch (err) {
        if (isAxiosError(err)) {
          if (!err.response) {
            console.error("No server response");
          }
        }
      }
    };
    fetchHome();
  }, [auth.username, axiosPrivate]);

  return (
    <main className="h-screen w-full flex items-center flex-col">
      <title>House Keeper | Dashboard</title>
      <h2 className="font-bold text-xl">{auth.username}'s Dashboard</h2>
      {/* If the user has no homes they are given a form to make a new home */}
      {/* If the use does have a home, they are displayed their inventory */}
      {home === null ? <AddHome /> : <Rooms />}
    </main>
  );
}

export default Dashboard;
