"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function Signup() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const users = JSON.parse(localStorage.getItem("taskwise_users") || "{}")

    if (users[username]) {
      setMessage("Username is already taken.")
    } else {
      users[username] = { password: password }
      localStorage.setItem("taskwise_users", JSON.stringify(users))
      router.push("/login")
    }
  }

  return (
    <div className="bg-gray-900 text-gray-100 min-h-screen flex items-center justify-center font-mono">
      <div className="bg-gray-800 p-8 rounded-2xl w-full max-w-md border-2 border-gray-600 shadow-2xl">
        <h1 className="text-3xl font-extrabold text-indigo-400 text-center mb-6">Create an Account</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="username" className="block text-gray-400 text-sm font-bold mb-2">
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Choose a username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="mb-6">
            <label htmlFor="password" className="block text-gray-400 text-sm font-bold mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Create a password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-lg font-bold text-white transition bg-indigo-600 hover:bg-indigo-700"
          >
            Sign Up
          </button>
        </form>
        {message && <p className="mt-4 text-sm text-red-400">{message}</p>}
        <p className="mt-4 text-gray-500 text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-indigo-400 hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </div>
  )
}
