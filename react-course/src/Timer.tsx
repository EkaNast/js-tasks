import { useEffect, useState } from 'react'


function Timer() {
  const [seconds, setSeconds] = useState(0)  
  useEffect(() => {
    const timerId = setInterval(() => {
      setSeconds((prevSeconds) => prevSeconds + 1)
    }, 1000)

    return () => {
      clearInterval(timerId)
    }
  }, [])
  return <p>Прошло секунд: {seconds}</p>
}

export default Timer