import React, { useState, useEffect } from 'react'
import './App.css'

export default function App() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState('')
  const [now, setNow] = useState(null)

  // Fetch weather data
  async function getWeather(e) {
    e.preventDefault()
    if (!city) return

    setError('')
    setWeather(null)

    try {
      const key = import.meta.env.VITE_OPENWEATHER_API_KEY
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        city
      )}&appid=${key}&units=metric`
      const res = await fetch(url)
      const data = await res.json()

      if (res.ok) {
        setWeather(data)
      } else {
        setError(data.message || 'Could not fetch weather')
      }
    } catch {
      setError('Network error')
    }
  }

  // Live clock update based on city timezone
  useEffect(() => {
    let timerId = null

    if (weather && typeof weather.timezone === 'number') {
      const updateNow = () => {
        // Step 1: System UTC time
        const utc = Date.now() + new Date().getTimezoneOffset() * 60000
        // Step 2: Add city timezone offset (seconds → ms)
        const t = new Date(utc + weather.timezone * 1000)
        setNow(t)
      }

      updateNow() // run once immediately
      timerId = setInterval(updateNow, 1000) // update every sec
    } else {
      setNow(null)
    }

    return () => {
      if (timerId) clearInterval(timerId)
    }
  }, [weather])

  // 🎨 Custom icons
  function getCustomIcon(main) {
    switch ((main || '').toLowerCase()) {
      case 'clear':
        return '☀️'
      case 'clouds':
        return '☁️'
      case 'rain':
        return '🌧️'
      case 'drizzle':
        return '🌦️'
      case 'thunderstorm':
        return '⛈️'
      case 'snow':
        return '❄️'
      case 'mist':
      case 'fog':
      case 'haze':
        return '🌫️'
      default:
        return '🌍'
    }
  }

  // Format clock
  function formatNow(dateObj) {
    if (!dateObj) return ''
    return dateObj.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
  }

  return (
    <div className="container">
      <h2 className="title">🌍 Weather App</h2>

      <form onSubmit={getWeather} className="form">
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city"
          className="input"
        />
        <button className="btn">Search</button>
      </form>

      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="card">
          <h3>
            {weather.name}, {weather.sys.country}
          </h3>

          {/* ✅ Live local time */}
          <p className="time">🕒 {formatNow(now)}</p>

          <div className="big-icon">
            {getCustomIcon(weather.weather[0].main)}
          </div>

          <p className="temp">🌡 {Math.round(weather.main.temp)}°C</p>
          <p className="desc">{weather.weather[0].description}</p>
          <p>💧 Humidity: {weather.main.humidity}%</p>
          <p>🌬 Wind: {weather.wind.speed} m/s</p>
        </div>
      )}
    </div>
  )
}








