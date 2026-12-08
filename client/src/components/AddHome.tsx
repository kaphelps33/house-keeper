import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "./atoms/button/Button";
import axios from "../api/axios";
import useAuth from "../hooks/useAuth";
import { isAxiosError } from "axios";
import useAxiosPrivate from "../hooks/useAxiosPrivate";

function AddHome() {
  const { auth } = useAuth();
  const navigate = useNavigate();

  const homeNameRef = useRef<HTMLInputElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  const [homeName, setHomeName] = useState("");
  const [error, setError] = useState("");

  const axiosPrivate = useAxiosPrivate();

  useEffect(() => {
    homeNameRef.current?.focus();
  });

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!homeName) {
      setError("You must add a home name to add a home!");
    }

    try {
      const response = await axiosPrivate.post(
        "/home",
        JSON.stringify({ homeName }),
        { headers: { "Content-Type": "application/json" } }
      );
      alert(`${homeName} added successfully!`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          setError("Could not connect to server");
        } else if (err.response?.status === 401) {
          setError("Username does not exist");
        } else if (err.response.status === 500) {
          setError("critical error: please contact system administrator");
        }
      }
    }
  };

  return (
    <section className="flex items-center justify-center">
      <p
        ref={errorRef}
        className={`${error ? "bg-danger text-off-white" : "hidden"}`}
        aria-live="assertive"
      >
        {error}
      </p>
      <div className="bg-white rounded shadow-lg p-8 flex flex-col items-center">
        <h3 className="text-lg font-bold">Welcome!</h3>
        <p>Add a home to get started!</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 mt-3">
          <label htmlFor="homeName" className="font-semibold text-s">
            Home Name
          </label>
          <input
            type="text"
            id="homeName"
            className="flex items-center h-12 px-4 w-64 bg-gray-200 rounded focus:outline-none focus:ring-2"
            ref={homeNameRef}
            value={homeName}
            onChange={(event) => setHomeName(event.target.value)}
            autoComplete="off"
            min={4}
            max={21}
          />
          <Button children="Add" type="submit" />
        </form>
      </div>
    </section>
  );
}

export default AddHome;
