import { Link } from "react-router-dom";
import FeatureCard from "../components/FeatureCard";

function Home() {
  return (
    <main className="min-h-screen">
      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <h2 className="mx-auto max-w-3xl text-5xl font-bold tracking-tight md:text-6xl">
          A better way to keep your house in order.
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-gray-600">
          Made to prevent grocery mishaps. Keep track of your homes inventory,
          organize items by room, and easily manage what you need from one place
          simply.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Link
            to={"/sign-up"}
            className="rounded-lg bg-green px-7 py-3 font-semibold text-white hover:bg-dark-green"
          >
            Get Started
          </Link>
          <Link
            to={"/login"}
            className="rounded-lg border border-gray-300 bg-white px-7 py-3 font-semibold hover:bg-gray-50"
          >
            Login
          </Link>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-6 md:grid-cols-3">
          <FeatureCard
            title="Manage Your Inventory"
            description="Keep track of your households items and their stock levels in a simple way so you always know what you have, what you might need, and what you really need."
          />
          <FeatureCard
            title="Organized By Room"
            description="Keep your household organized by managing inventory in individual rooms of your choosing."
          />
          <FeatureCard
            title="Simple"
            description="No spending 40 minutes after the grocery store to enter in price, name, size, and a whole host of other parameters. Housekeeper works with you, simply. Never against you."
          />
        </div>
      </section>
    </main>
  );
}
export default Home;
