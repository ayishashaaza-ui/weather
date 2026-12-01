async function getWeather() {
  try {
    setError("");
    setWeather(null);

    const response = await fetch(
      `/api?city=${encodeURIComponent(city)}`
    );

    const data = await response.json();

    if (!response.ok || data.error) {
      setError(data.error || "Weather not found");
      return;
    }

    setWeather(data);
  } catch (error) {
    setError("Unable to get weather data");
  }
}