
"use client";

import { useState } from "react";

export default function Home() {
  const [city, setCity] = useState("London");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function getWeather(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const response = await fetch(
        `/api/weather?city=${encodeURIComponent(city)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to get weather");
      }

      setWeather(data);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-400 to-indigo-700 flex items-center justify-center p-5">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <h1 className="mb-6 text-center text-3xl font-bold text-gray-800">
          Weather App
        </h1>

        <form onSubmit={getWeather} className="flex gap-2">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter city name"
            className="min-w-0 flex-1 rounded-xl border border-gray-300 p-3 text-gray-800 outline-none focus:border-blue-500"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "..." : "Search"}
          </button>
        </form>

        {loading && (
          <p className="mt-6 text-center text-gray-600">
            Getting weather...
          </p>
        )}

        {error && (
          <p className="mt-6 text-center text-red-600">
            {error}
          </p>
        )}

        {weather && (
          <div className="mt-8 text-center text-gray-800">
            <h2 className="text-2xl font-bold">
              {weather.city}, {weather.country}
            </h2>

            <img
              src={`https:${weather.icon}`}
              alt={weather.condition}
              className="mx-auto my-3 h-20 w-20"
            />

            <p className="text-5xl font-bold">
              {weather.temperature}°C
            </p>

            <p className="mt-3 text-xl capitalize text-gray-600">
              {weather.condition}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-blue-50 p-4">
                <p className="text-sm text-gray-500">Humidity</p>
                <p className="text-xl font-semibold">
                  {weather.humidity}%
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-4">
                <p className="text-sm text-gray-500">Wind</p>
                <p className="text-xl font-semibold">
                  {weather.wind} km/h
                </p>
              </div>
            </div>
          </div>
        )}

        {!weather && !loading && !error && (
          <p className="mt-6 text-center text-gray-500">
            Enter a city to see its weather.
          </p>
        )}
      </div>
    </main>
  );
}
