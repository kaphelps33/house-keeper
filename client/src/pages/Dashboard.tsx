import { useState, useEffect } from "react";
import useAuth from "../hooks/useAuth";
import axios from "../api/axios";
import { isAxiosError } from "axios";
import AddHome from "../components/AddHome";
import Rooms from "../components/Rooms";

function Dashboard() {
  const { auth } = useAuth();

  const [home, setHome] = useState(null);

  const HOMES_URL = `/${auth.username}/homes`;
  // On mount, GET /:username/home to see if the user has a home to display
  useEffect(() => {
    const fetchHome = async () => {
      try {
        const response = await axios.get(HOMES_URL);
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
  });

  return (
    <main className="h-screen w-full flex items-center">
      <title>House Keeper | Dashboard</title>
      <h2 className="font-bold text-xl">{auth.username}'s Dashboard</h2>
      {/* If the user has no homes they are given a form to make a new home */}
      {/* If the use does have a home, they are displayed their inventory */}
      {home === null ? <AddHome /> : <Rooms homeId={home} />}
    </main>
  );
}

export default Dashboard;
