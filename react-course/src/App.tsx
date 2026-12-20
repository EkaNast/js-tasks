import './types'
import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import Timer from './Timer'

function App() {
  const [count, setCount] = useState(0)
  const [showTimer, setShowTimer] = useState(true)

  return (
    <>
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Мой мини-React-проект</h1>
          {showTimer && <Timer />}
          <button
           type="button"
           onClick={() => setShowTimer(!showTimer)}
          >
          {showTimer ? 'Скрыть таймер' : 'Показать таймер'}
          </button>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>

        <button
          type="button"
          onClick={() => setCount((0)) }
        >
          Сбросить
        </button>

      </section>
    </>
  )
}

export default App
