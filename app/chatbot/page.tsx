"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface Message {
  text: string
  sender: "user" | "bot"
}

interface Task {
  id: number
  title: string
  priority: "High" | "Medium" | "Low"
  completed: boolean
}

export default function Chatbot() {
  const router = useRouter()
  const [messages, setMessages] = useState<Message[]>([
    {
      text: 'Hello! I\'m your AI assistant. How can I help you with your tasks today? Try asking me "How many tasks do I have?"',
      sender: "bot",
    },
  ])
  const [userInput, setUserInput] = useState("")
  const chatBoxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Check authentication
    const currentUser = localStorage.getItem("currentUser")
    if (!currentUser) {
      router.push("/login")
    }
  }, [router])

  useEffect(() => {
    // Scroll to bottom when new messages are added
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight
    }
  }, [messages])

  const getBotResponse = (input: string): string => {
    const lowerInput = input.toLowerCase()
    const tasks: Task[] = JSON.parse(localStorage.getItem("tasks") || "[]")

    if (lowerInput.includes("hello") || lowerInput.includes("hi")) {
      return "Hi there! How can I assist you?"
    } else if (lowerInput.includes("how many tasks")) {
      const totalTasks = tasks.length
      return `You have ${totalTasks} tasks in total.`
    } else if (lowerInput.includes("high priority tasks")) {
      const highPriorityTasks = tasks.filter((t) => t.priority === "High" && !t.completed).length
      return `You have ${highPriorityTasks} high-priority tasks.`
    } else if (lowerInput.includes("incomplete tasks")) {
      const incompleteTasks = tasks.filter((t) => !t.completed)
      if (incompleteTasks.length > 0) {
        const taskList = incompleteTasks.map((t) => `- ${t.title}`).join("\n")
        return `Here are your incomplete tasks:\n${taskList}`
      } else {
        return "All your tasks are complete! Time for a break."
      }
    } else if (lowerInput.includes("what is my streak")) {
      const streak = localStorage.getItem("completionStreak") || "0"
      return `Your current completion streak is ${streak} days.`
    } else if (lowerInput.includes("thank you") || lowerInput.includes("thanks")) {
      return "You're welcome! Feel free to ask if you need anything else."
    } else {
      return "I'm a simple assistant. I can only answer questions about the number of your tasks and their priority. Try a different question!"
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const userText = userInput.trim()
    if (userText === "") return

    // Add user message
    setMessages((prev) => [...prev, { text: userText, sender: "user" }])
    setUserInput("")

    // Add bot response after a delay
    setTimeout(() => {
      const botResponse = getBotResponse(userText)
      setMessages((prev) => [...prev, { text: botResponse, sender: "bot" }])
    }, 500)
  }

  return (
    <div className="bg-gradient-to-br from-black via-gray-900 to-black text-white min-h-screen font-mono">
      <div className="max-w-4xl mx-auto p-4 flex flex-col min-h-screen">
        <header className="text-center py-6">
          <h1 className="text-4xl font-extrabold text-purple-400">AI ASSISTANT</h1>
          <Link href="/" className="text-sm text-gray-400 hover:text-white transition mt-2 inline-block">
            ← Back to Dashboard
          </Link>
        </header>

        <main className="flex-1 bg-gray-800/60 p-6 flex flex-col rounded-xl shadow-lg border border-purple-500 mt-4">
          <div
            ref={chatBoxRef}
            className="flex-1 flex flex-col overflow-y-auto border-b border-gray-600 pb-4 mb-4 max-h-96 scroll-smooth"
          >
            {messages.map((message, index) => (
              <div
                key={index}
                className={`max-w-[80%] p-3 rounded-2xl mb-4 whitespace-pre-wrap ${
                  message.sender === "user"
                    ? "bg-indigo-600 self-end rounded-br-none"
                    : "bg-gray-600 self-start rounded-bl-none"
                }`}
              >
                {message.text}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex space-x-2">
            <input
              type="text"
              placeholder="Type your message..."
              className="flex-1 p-3 rounded-lg bg-black/70 border border-gray-600 focus:border-purple-500 focus:ring focus:ring-purple-400 outline-none"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
            />
            <button type="submit" className="bg-purple-600 p-3 rounded-lg font-bold hover:bg-purple-800 transition">
              Send
            </button>
          </form>
        </main>
      </div>
    </div>
  )
}
