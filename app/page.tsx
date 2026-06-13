"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface Task {
  id: number
  title: string
  date: string
  time?: string
  priority: "High" | "Medium" | "Low"
  category: "Personal" | "Work" | "Fitness" | "Hobby"
  notes: string
  completed: boolean
  completionDate?: Date
}

export default function Dashboard() {
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [userPoints, setUserPoints] = useState(0)
  const [completionStreak, setCompletionStreak] = useState(0)
  const [currentView, setCurrentView] = useState<"list" | "calendar">("list")
  const [currentViewDate, setCurrentViewDate] = useState(new Date())
  const [isDarkMode, setIsDarkMode] = useState(true)

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  useEffect(() => {
    // Check authentication
    const currentUser = localStorage.getItem("currentUser")
    if (!currentUser) {
      router.push("/login")
      return
    }

    // Load data from localStorage
    const storedTasks = JSON.parse(localStorage.getItem("tasks") || "[]")
    const storedPoints = Number.parseInt(localStorage.getItem("userPoints") || "0")
    const storedStreak = Number.parseInt(localStorage.getItem("completionStreak") || "0")

    setTasks(storedTasks)
    setUserPoints(storedPoints)
    setCompletionStreak(storedStreak)
  }, [router])

  const saveState = () => {
    localStorage.setItem("tasks", JSON.stringify(tasks))
    localStorage.setItem("userPoints", userPoints.toString())
    localStorage.setItem("completionStreak", completionStreak.toString())
  }

  const toggleCompletion = (taskId: number) => {
    const updatedTasks = tasks.map((task) => {
      if (task.id === taskId) {
        const wasCompleted = task.completed
        task.completed = !task.completed

        if (task.completed && !wasCompleted) {
          task.completionDate = new Date()
          setUserPoints((prev) => prev + 10)
          setCompletionStreak((prev) => prev + 1)
        } else if (!task.completed && wasCompleted) {
          setUserPoints((prev) => Math.max(0, prev - 10))
          setCompletionStreak(0)
        }
      }
      return task
    })

    setTasks(updatedTasks)
    setTimeout(saveState, 0)
  }

  const deleteTask = (taskId: number) => {
    const updatedTasks = tasks.filter((t) => t.id !== taskId)
    setTasks(updatedTasks)
    setTimeout(saveState, 0)
  }

  const handleLogout = () => {
    localStorage.removeItem("currentUser")
    router.push("/login")
  }

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode)
    document.documentElement.classList.toggle("dark")
  }

  const changeCalendarViewMonth = (delta: number) => {
    const newDate = new Date(currentViewDate)
    newDate.setMonth(newDate.getMonth() + delta)
    setCurrentViewDate(newDate)
  }

  const renderCalendarView = () => {
    const firstDay = new Date(currentViewDate.getFullYear(), currentViewDate.getMonth(), 1)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - firstDay.getDay())

    const days = []
    for (let i = 0; i < 42; i++) {
      const cellDate = new Date(startDate)
      cellDate.setDate(startDate.getDate() + i)

      const dayTasks = tasks.filter(
        (t) =>
          t.date ===
          `${String(cellDate.getMonth() + 1).padStart(2, "0")}/${String(cellDate.getDate()).padStart(2, "0")}/${cellDate.getFullYear()}`,
      )

      days.push(
        <div
          key={i}
          className={`calendar-day p-2 border border-gray-700 rounded-lg min-h-[100px] flex flex-col items-center ${cellDate.toDateString() === new Date().toDateString() ? "bg-green-900/50 border-green-500" : ""} ${cellDate.getMonth() !== currentViewDate.getMonth() ? "opacity-30" : ""}`}
        >
          <span className="font-bold text-lg mb-2">{cellDate.getDate()}</span>
          {dayTasks.map((task) => (
            <div
              key={task.id}
              className={`w-full text-xs p-1 rounded-md mb-1 truncate ${task.completed ? "bg-green-600" : task.priority === "High" ? "bg-red-600" : task.priority === "Medium" ? "bg-yellow-600" : "bg-blue-600"}`}
            >
              {task.time ? `${task.time} ` : ""}
              {task.title}
            </div>
          ))}
        </div>,
      )
    }
    return days
  }

  const sortedTasks = tasks.sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1
    }
    const priorityOrder = { High: 3, Medium: 2, Low: 1 }
    return priorityOrder[b.priority] - priorityOrder[a.priority]
  })

  const todayStr = new Date().toDateString()
  const tasksCompletedToday = tasks.filter(
    (t) => t.completed && t.completionDate && new Date(t.completionDate).toDateString() === todayStr,
  ).length
  const highCount = tasks.filter((t) => t.priority === "High" && !t.completed).length
  const mediumCount = tasks.filter((t) => t.priority === "Medium" && !t.completed).length
  const lowCount = tasks.filter((t) => t.priority === "Low" && !t.completed).length

  return (
    <div className="bg-gradient-to-br from-black via-gray-900 to-black text-white min-h-screen font-mono transition-colors">
      {/* Header Controls */}
      <div className="fixed top-4 right-4 z-50 flex items-center space-x-4">
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-full bg-gray-800 text-yellow-400 hover:scale-110 transition-transform"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>
        </button>
        <button
          onClick={handleLogout}
          className="p-2 rounded-full bg-gray-800 text-red-400 hover:scale-110 transition-transform"
          title="Logout"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1m0-10v-1m4 0h1m-9 9l-.707.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>
        </button>
      </div>

      {/* Header */}
      <header className="text-center py-12">
        <h1 className="text-5xl font-extrabold text-indigo-400 drop-shadow-lg tracking-widest">
          TASKWISE – The Universal Life Organizer
        </h1>
        <p className="mt-3 text-gray-300 text-lg italic">Conquer chaos. Own your time.</p>
        <Link
          href="/add-task"
          className="mt-6 inline-block px-6 py-3 bg-indigo-600 text-white font-bold rounded-full shadow-lg hover:bg-indigo-800 transition"
        >
          ➕ Add a New Task
        </Link>
      </header>

      {/* Metrics Dashboard */}
      <section className="max-w-5xl mb-16 mx-auto">
        <h2 className="text-3xl text-yellow-400 font-bold mb-6 text-center">QUANTUM METRICS & GAMIFICATION</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800/60 p-6 rounded-xl text-center shadow-lg border border-yellow-500">
            <h3 className="text-xl font-bold text-yellow-300">🏆 Points</h3>
            <p className="text-3xl font-extrabold mt-2">{userPoints}</p>
          </div>
          <div className="bg-gray-800/60 p-6 rounded-xl text-center shadow-lg border border-green-500">
            <h3 className="text-xl font-bold text-green-300">✅ Completed Today</h3>
            <p className="text-3xl font-extrabold mt-2">{tasksCompletedToday}</p>
          </div>
          <div className="bg-gray-800/60 p-6 rounded-xl text-center shadow-lg border border-red-500">
            <h3 className="text-xl font-bold text-red-300">🔥 Streak</h3>
            <p className="text-3xl font-extrabold mt-2">{completionStreak}</p>
          </div>
        </div>
        <div className="mt-6 bg-gray-800/60 p-6 rounded-xl shadow-lg border border-purple-500">
          <h3 className="text-xl font-bold text-purple-300 mb-4">Task Breakdown</h3>
          <div className="flex justify-around items-center text-center">
            <div className="p-4">
              <span className="text-2xl font-bold text-red-400">High:</span>
              <span className="text-3xl font-extrabold ml-2">{highCount}</span>
            </div>
            <div className="p-4">
              <span className="text-2xl font-bold text-yellow-400">Medium:</span>
              <span className="text-3xl font-extrabold ml-2">{mediumCount}</span>
            </div>
            <div className="p-4">
              <span className="text-2xl font-bold text-blue-400">Low:</span>
              <span className="text-3xl font-extrabold ml-2">{lowCount}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Task Matrix & Timeline */}
      <section className="max-w-5xl mb-12 mx-auto">
        <h2 className="text-3xl text-pink-400 font-bold mb-6 text-center">TASK MATRIX & TIMELINE</h2>

        <div className="flex justify-center space-x-4 mb-6">
          <button
            onClick={() => setCurrentView("list")}
            className={`px-4 py-2 rounded-lg transition ${currentView === "list" ? "bg-indigo-600" : "bg-gray-700 hover:bg-gray-600"}`}
          >
            List View
          </button>
          <button
            onClick={() => setCurrentView("calendar")}
            className={`px-4 py-2 rounded-lg transition ${currentView === "calendar" ? "bg-indigo-600" : "bg-gray-700 hover:bg-gray-600"}`}
          >
            Calendar View
          </button>
        </div>

        {/* List View */}
        {currentView === "list" && (
          <div className="space-y-4">
            {sortedTasks.map((task) => (
              <div
                key={task.id}
                className={`flex justify-between items-center p-4 rounded-xl shadow-lg transition-all transform hover:scale-[1.01] ${task.completed ? "bg-green-900/40 border border-green-500" : "bg-black/60 border " + (task.priority === "High" ? "border-red-500" : task.priority === "Medium" ? "border-yellow-500" : "border-blue-500")}`}
              >
                <div className="flex-1">
                  <h3 className={`font-bold text-lg ${task.completed ? "line-through text-gray-400" : ""}`}>
                    {task.title}
                  </h3>
                  <p className="text-gray-400 text-sm mt-1">
                    <span
                      className={`capitalize px-2 py-0.5 rounded-full text-xs font-bold ${task.category === "Work" ? "bg-blue-400" : task.category === "Fitness" ? "bg-purple-400" : task.category === "Hobby" ? "bg-yellow-400" : "bg-pink-400"}`}
                    >
                      {task.category}
                    </span>
                    | Deadline: {task.time ? `${task.date} at ${task.time}` : task.date}
                  </p>
                  <p className="text-gray-500 text-xs mt-2 italic">{task.notes}</p>
                </div>
                <label className="flex items-center space-x-2">
                  <span className="text-sm">{task.completed ? "Completed" : "Complete?"}</span>
                  <input
                    type="checkbox"
                    className="task-checkbox w-6 h-6 border-2 border-indigo-500 rounded-md bg-transparent cursor-pointer transition-all hover:scale-110 checked:bg-green-500 checked:border-green-500"
                    checked={task.completed}
                    onChange={() => toggleCompletion(task.id)}
                  />
                </label>
                <button className="ml-4 text-red-500 hover:text-red-700" onClick={() => deleteTask(task.id)}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Calendar View */}
        {currentView === "calendar" && (
          <div className="bg-gray-800/60 p-8 border border-cyan-500 rounded-2xl shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <button
                className="bg-gray-700 hover:bg-indigo-600 text-white rounded p-2"
                onClick={() => changeCalendarViewMonth(-1)}
              >
                ◀ Previous
              </button>
              <h3 className="text-2xl font-bold text-cyan-400">
                {monthNames[currentViewDate.getMonth()]} {currentViewDate.getFullYear()}
              </h3>
              <button
                className="bg-gray-700 hover:bg-indigo-600 text-white rounded p-2"
                onClick={() => changeCalendarViewMonth(1)}
              >
                Next ▶
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center mb-4">
              {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((day) => (
                <div key={day} className="text-cyan-300 font-bold p-2">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">{renderCalendarView()}</div>
          </div>
        )}
      </section>

      <footer className="text-center py-6 border-t border-gray-700 text-gray-500 text-sm">
        ⚡ TaskWise – Built for Hackathons | © 2025
      </footer>
    </div>
  )
}
