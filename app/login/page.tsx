"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function Login() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const users = JSON.parse(localStorage.getItem("taskwise_users") || "{}")

    if (users[username] && users[username].password === password) {
      localStorage.setItem("currentUser", username)
      router.push("/")
    } else {
      setMessage("Invalid username or password.")
    }
  }

  return (
    <div className="bg-gray-900 text-gray-100 flex items-center justify-center min-h-screen font-mono">
      <div className="w-full max-w-md mx-auto p-4">
        <div className="bg-gray-800 border border-gray-600 rounded-2xl p-8 shadow-2xl">
          <h1 className="text-3xl font-extrabold text-center text-indigo-400 mb-6">TaskWise Login</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Username"
              required
              className="w-full p-3 bg-gray-700 border border-gray-600 text-gray-100 rounded-lg outline-none focus:border-indigo-500 transition-colors"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              required
              className="w-full p-3 bg-gray-700 border border-gray-600 text-gray-100 rounded-lg outline-none focus:border-indigo-500 transition-colors"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 hover:-translate-y-0.5 transition-all"
            >
              Login
            </button>
          </form>
          {message && <p className="mt-4 text-sm text-red-400">{message}</p>}
          <p className="mt-4 text-gray-500 text-sm">
            Don't have an account?{" "}
            <Link href="/signup" className="text-indigo-400 hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
