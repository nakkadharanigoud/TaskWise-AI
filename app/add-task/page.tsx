"use client"

import type React from "react"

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
}

export default function AddTask() {
  const router = useRouter()
  const [taskInput, setTaskInput] = useState("")
  const [taskDate, setTaskDate] = useState("")
  const [taskTime, setTaskTime] = useState("")
  const [taskPriority, setTaskPriority] = useState<"High" | "Medium" | "Low">("Medium")
  const [taskCategory, setTaskCategory] = useState<"Personal" | "Work" | "Fitness" | "Hobby">("Personal")
  const [taskNotes, setTaskNotes] = useState("")
  const [message, setMessage] = useState("")
  const [isDarkMode, setIsDarkMode] = useState(true)

  useEffect(() => {
    // Check authentication
    const currentUser = localStorage.getItem("currentUser")
    if (!currentUser) {
      router.push("/login")
    }
  }, [router])

  const parseNaturalLanguage = (input: string) => {
    let title = input
    let date = null
    let time = null
    let priority: "High" | "Medium" | "Low" = "Medium"

    const words = input.toLowerCase().split(" ")
    const today = new Date()
    const tomorrow = new Date()
    tomorrow.setDate(today.getDate() + 1)

    if (words.includes("today")) {
      date = formatDate(today)
      title = title.replace(/today/i, "").trim()
    } else if (words.includes("tomorrow")) {
      date = formatDate(tomorrow)
      title = title.replace(/tomorrow/i, "").trim()
    }

    const timeMatch = input.match(/\b(\d{1,2}(:\d{2})?\s*(am|pm)?)\b/i)
    if (timeMatch) {
      time = timeMatch[0]
      title = title.replace(timeMatch[0], "").trim()
    }

    if (words.includes("high")) {
      priority = "High"
      title = title.replace(/high/i, "").trim()
    } else if (words.includes("medium")) {
      priority = "Medium"
      title = title.replace(/medium/i, "").trim()
    } else if (words.includes("low")) {
      priority = "Low"
      title = title.replace(/low/i, "").trim()
    }

    return { title, date, time, priority }
  }

  const formatDate = (d: Date) => {
    return `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}`
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const parsed = parseNaturalLanguage(taskInput)
    const finalTitle = parsed.title
    const finalDate = taskDate || parsed.date
    const finalTime = taskTime || parsed.time
    const finalPriority = taskPriority || parsed.priority

    if (!finalTitle || !finalDate) {
      setMessage("Please enter a task title and date.")
      return
    }

    const tasks: Task[] = JSON.parse(localStorage.getItem("tasks") || "[]")
    const newTask: Task = {
      id: Date.now(),
      title: finalTitle,
      date: finalDate,
      time: finalTime,
      priority: finalPriority,
      category: taskCategory,
      notes: taskNotes,
      completed: false,
    }

    tasks.push(newTask)
    localStorage.setItem("tasks", JSON.stringify(tasks))

    alert("Task added successfully!")
    router.push("/")
  }

  const handleVoiceInput = () => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
      const recognition = new SpeechRecognition()

      recognition.lang = "en-US"
      recognition.onresult = (e: any) => {
        setTaskInput(e.results[0][0].transcript)
      }
      recognition.onerror = (e: any) => {
        setMessage("Voice input error: " + e.error)
      }
      recognition.start()
    } else {
      alert("Speech recognition not supported")
    }
  }

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode)
    document.documentElement.classList.toggle("dark")
  }

  return (
    <div className="bg-gradient-to-br from-black via-gray-900 to-black text-white min-h-screen font-mono transition-colors">
      <div className="fixed top-4 right-4 flex items-center space-x-4 z-50">
        <button
          onClick={handleVoiceInput}
          className="p-2 rounded-full bg-gray-800 text-cyan-400 hover:scale-110 transition-transform"
        >
          🎤
        </button>
        <Link
          href="/chatbot"
          className="p-2 rounded-full bg-gray-800 text-purple-400 hover:scale-110 transition-transform"
          title="AI Assistant"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9 3v2m6-2v2M9 19v2m6-2v2M5 10v2a2 2 0 01-2 2h0a2 2 0 01-2-2v-2a2 2 0 012-2h0a2 2 0 012 2zm14 0v2a2 2 0 01-2 2h0a2 2 0 01-2-2v-2a2 2 0 012-2h0a2 2 0 012 2zm-4 4v-4m0 4h-4m4 0l4-4m-4 4l-4-4"
            />
          </svg>
        </Link>
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-full bg-gray-800 text-yellow-400 hover:scale-110 transition-transform"
        >
          🌙/☀️
        </button>
      </div>

      <header className="text-center py-12">
        <h1 className="text-5xl font-extrabold text-indigo-400 drop-shadow-lg tracking-widest">TASK FORGE</h1>
        <p className="mt-3 text-gray-300 text-lg italic">Create a new task.</p>
      </header>

      <section className="max-w-3xl mx-auto bg-gray-800/60 p-8 rounded-2xl mb-12 border border-gray-600">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Submit report next Monday 10AM High"
            className="w-full p-3 rounded-lg bg-black/70 border border-gray-600 focus:border-indigo-500 focus:ring focus:ring-indigo-400 outline-none"
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
          />
          <div className="flex space-x-4">
            <input
              type="date"
              className="flex-1 p-3 rounded-lg bg-black/70 border border-gray-600"
              value={taskDate}
              onChange={(e) => setTaskDate(e.target.value)}
            />
            <input
              type="time"
              className="flex-1 p-3 rounded-lg bg-black/70 border border-gray-600"
              value={taskTime}
              onChange={(e) => setTaskTime(e.target.value)}
            />
          </div>
          <div className="flex space-x-4">
            <select
              className="flex-1 p-3 rounded-lg bg-black/70 border border-gray-600"
              value={taskPriority}
              onChange={(e) => setTaskPriority(e.target.value as "High" | "Medium" | "Low")}
            >
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
            <select
              className="flex-1 p-3 rounded-lg bg-black/70 border border-gray-600"
              value={taskCategory}
              onChange={(e) => setTaskCategory(e.target.value as "Personal" | "Work" | "Fitness" | "Hobby")}
            >
              <option value="Personal">Personal</option>
              <option value="Work">Work</option>
              <option value="Fitness">Fitness</option>
              <option value="Hobby">Hobby</option>
            </select>
          </div>
          <textarea
            placeholder="Add notes, links, or attachments"
            className="w-full p-3 rounded-lg bg-black/70 border border-gray-600 h-24"
            value={taskNotes}
            onChange={(e) => setTaskNotes(e.target.value)}
          />
          <div className="flex space-x-4">
            <button
              type="submit"
              className="w-full bg-indigo-600 py-3 rounded-lg font-bold hover:bg-indigo-800 transition"
            >
              ⚡ Add Task
            </button>
            <Link
              href="/chatbot"
              className="w-full text-center bg-purple-600 py-3 rounded-lg font-bold hover:bg-purple-800 transition"
            >
              💬 AI Assistant
            </Link>
          </div>
          {message && <p className="mt-4 text-center text-sm text-red-400">{message}</p>}
        </form>
      </section>
    </div>
  )
}
