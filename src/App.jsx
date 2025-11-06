import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  onSnapshot, 
  setDoc,
  setLogLevel
} from 'firebase/firestore';

// --- Firebase Configuration ---
// This configuration was provided by you.
const firebaseConfig = {
      apiKey: "AIzaSyC8z2EgbjDI0I1Eco5LhArdTc5p9M569bg",
      authDomain: "mernroadmap.firebaseapp.com",
      projectId: "mernroadmap",
      storageBucket: "mernroadmap.firebasestorage.app",
      messagingSenderId: "96490907034",
      appId: "1:96490907034:web:72a3d1f8578a5c8b878623"
    };

// --- App ID Configuration ---
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-prep-tracker';

// --- Initial Data Structure (from PDF) ---
// (Re-added the full data structure)
const initialData = {
  leetcode: {
    title: "Leetcode",
    groups: [
      {
        id: "day1", title: "DAY 1 — Hashmap & Strings", completed: false,
        items: [
          { id: "lc1", text: "Two Sum", completed: false },
          { id: "lc2", text: "Contains Duplicate", completed: false },
          { id: "lc3", text: "Valid Anagram", completed: false },
          { id: "lc4", text: "Valid Palindrome", completed: false },
          { id: "lc5", text: "Majority Element", completed: false },
          { id: "lc6", text: "Top K Frequent Elements", completed: false },
          { id: "lc7", text: "Group Anagrams", completed: false },
        ]
      },
      {
        id: "day2", title: "DAY 2 - Two Pointers + Sliding Window", completed: false,
        items: [
          { id: "lc8", text: "Two Sum II (sorted)", completed: false },
          { id: "lc9", text: "Reverse String", completed: false },
          { id: "lc10", text: "Move Zeroes", completed: false },
          { id: "lc11", text: "Valid Palindrome (redo with pointers)", completed: false },
          { id: "lc12", text: "Longest Substring Without Repeating Characters (Medium)", completed: false },
          { id: "lc13", text: "Longest Repeating Character Replacement (Medium)", completed: false },
          { id: "lc14", text: "Minimum Window Substring (Hard)", completed: false },
        ]
      },
      {
        id: "day3", title: "DAY 3 - Binary Search", completed: false,
        items: [
          { id: "lc15", text: "Binary Search", completed: false },
          { id: "lc16", text: "Search Insert Position", completed: false },
          { id: "lc17", text: "Sqrt(x)", completed: false },
          { id: "lc18", text: "Search in Rotated Sorted Array (Medium)", completed: false },
          { id: "lc19", text: "Find Minimum in Rotated Sorted Array (Medium)", completed: false },
          { id: "lc20", text: "Koko Eating Bananas (Medium)", completed: false },
          { id: "lc21", text: "Find First and Last Position... (Medium)", completed: false },
        ]
      },
      {
        id: "day4", title: "DAY 4 - Prefix Sum + Misc Arrays", completed: false,
        items: [
          { id: "lc22", text: "Running Sum", completed: false },
          { id: "lc23", text: "Subarray Sum Equals K (Medium)", completed: false },
          { id: "lc24", text: "Continuous Subarray Sum (Medium)", completed: false },
          { id: "lc25", text: "Product of Array Except Self (Medium)", completed: false },
          { id: "lc26", text: "Maximum Subarray", completed: false },
          { id: "lc27", text: "Contiguous Array (Medium)", completed: false },
        ]
      },
      {
        id: "day5", title: "DAY 5 - Stacks", completed: false,
        items: [
          { id: "lc28", text: "Valid Parentheses", completed: false },
          { id: "lc29", text: "Min Stack", completed: false },
          { id: "lc30", text: "Evaluate Reverse Polish Notation", completed: false },
          { id: "lc31", text: "Daily Temperatures (Medium)", completed: false },
          { id: "lc32", text: "Score of Parentheses (Medium)", completed: false },
          { id: "lc33", text: "Trapping Rain Water (Hard)", completed: false },
        ]
      },
      {
        id: "day6", title: "DAY 6 - Linked List", completed: false,
        items: [
          { id: "lc34", text: "Linked List Cycle", completed: false },
          { id: "lc35", text: "Linked List Cycle II", completed: false },
          { id: "lc36", text: "Merge Two Sorted Lists", completed: false },
          { id: "lc37", text: "Remove Nth Node From End (Medium)", completed: false },
          { id: "lc38", text: "Add Two Numbers (Medium)", completed: false },
          { id: "lc39", text: "Reorder List (Medium)", completed: false },
        ]
      },
      {
        id: "day7", title: "DAY 7 - Trees", completed: false,
        items: [
          { id: "lc40", text: "Maximum Depth of Binary Tree", completed: false },
          { id: "lc41", text: "Same Tree", completed: false },
          { id: "lc42", text: "Symmetric Tree", completed: false },
          { id: "lc43", text: "Binary Tree Level Order Traversal (Medium)", completed: false },
          { id: "lc44", text: "Balanced Binary Tree", completed: false },
          { id: "lc45", text: "Diameter of Binary Tree (Medium)", completed: false },
          { id: "lc46", text: "Right Side View (Medium)", completed: false },
        ]
      },
      {
        id: "day8", title: "DAY 8 - Graph/BFS/DFS Basics", completed: false,
        items: [
          { id: "lc47", text: "Number of Islands (Medium)", completed: false },
          { id: "lc48", text: "Max Area of Island", completed: false },
          { id: "lc49", text: "Flood Fill", completed: false },
          { id: "lc50", text: "Pacific Atlantic Water Flow (Medium)", completed: false },
          { id: "lc51", text: "Rotting Oranges (Medium)", completed: false },
          { id: "lc52", text: "Keys and Rooms (Medium)", completed: false },
        ]
      },
      {
        id: "day9", title: "DAY 9 - Dynamic Programming", completed: false,
        items: [
          { id: "lc53", text: "Climbing Stairs", completed: false },
          { id: "lc54", text: "Min Cost Climbing Stairs", completed: false },
          { id: "lc55", text: "House Robber", completed: false },
          { id: "lc56", text: "House Robber II (Medium)", completed: false },
          { id: "lc57", text: "Coin Change (Medium)", completed: false },
          { id: "lc58", text: "Longest Common Subsequence (Medium)", completed: false },
        ]
      },
      {
        id: "day10", title: "DAY 10 - Mock Interview Simulation", completed: false,
        items: [
          { id: "lc59", text: "Solve 3 medium: Longest Substring, Top K Frequent, Group Anagrams", completed: false },
          { id: "lc60", text: "Explain verbally", completed: false },
          { id: "lc61", text: "Analyze complexity", completed: false },
          { id: "lc62", text: "Dry-run on sample input", completed: false },
        ]
      },
      {
        id: "bonus", title: "Optional Bonus Patterns", completed: false,
        items: [
          { id: "lc63", text: "Subarray Sum = K", completed: false },
          { id: "lc64", text: "Time Based Key Value Store (Medium)", completed: false },
          { id: "lc65", text: "Insert Delete GetRandom O(1) (Medium)", completed: false },
        ]
      },
    ]
  },
  oops: {
    title: "OOPS",
    groups: [
      {
        id: "oops1", title: "Core Concepts", completed: false,
        items: [
          { id: "o1", text: "Abstraction → Hiding implementation details", completed: false },
          { id: "o2", text: "Encapsulation → Protecting data via classes, getters/setters", completed: false },
          { id: "o3", text: "Inheritance → Parent / child", completed: false },
          { id: "o4", text: "Polymorphism → Compile-time (overloading) & runtime (overriding)", completed: false },
          { id: "o5", text: "Class vs Object", completed: false },
        ]
      },
      {
        id: "oops2", title: "Important Differences", completed: false,
        items: [
          { id: "o6", text: "Abstract Class vs Interface", completed: false },
          { id: "o7", text: "Overloading vs Overriding", completed: false },
          { id: "o8", text: "Compile-time vs Run-time polymorphism", completed: false },
        ]
      },
      {
        id: "oops3", title: "Access Modifiers", completed: false,
        items: [{ id: "o9", text: "public / private / protected / default", completed: false }]
      },
      {
        id: "oops4", title: "Constructors", completed: false,
        items: [
          { id: "o10", text: "Default, Parameterized, Copy constructor", completed: false },
          { id: "o11", text: "Constructor overloading", completed: false },
        ]
      },
      {
        id: "oops5", title: "Static keyword", completed: false,
        items: [
          { id: "o12", text: "static method", completed: false },
          { id: "o13", text: "static variable", completed: false },
          { id: "o14", text: "static block", completed: false },
        ]
      },
      {
        id: "oops6", title: "Final keyword", completed: false,
        items: [
          { id: "o15", text: "final class", completed: false },
          { id: "o16", text: "final variable", completed: false },
          { id: "o17", text: "final method", completed: false },
        ]
      },
      {
        id: "oops7", title: "Composition vs Inheritance", completed: false,
        items: [{ id: "o18", text: "HAS-A vs IS-A relationship", completed: false }]
      },
    ]
  },
  dbms: {
    title: "DBMS",
    groups: [
      {
        id: "dbms1", title: "Core Concepts", completed: false,
        items: [
          { id: "d1", text: "Database, Table, Record, Schema", completed: false },
          { id: "d2", text: "Primary Key, Foreign Key, Candidate Key", completed: false },
          { id: "d3", text: "Unique, Not NULL constraints", completed: false },
        ]
      },
      {
        id: "dbms2", title: "Functional Dependencies & Normalization", completed: false,
        items: [
          { id: "d4", text: "1NF, 2NF, 3NF", completed: false },
          { id: "d5", text: "Why normalization is needed", completed: false },
        ]
      },
      {
        id: "dbms3", title: "Transactions", completed: false,
        items: [
          { id: "d6", text: "ACID properties", completed: false },
          { id: "d7", text: "Atomicity", completed: false },
          { id: "d8", text: "Consistency", completed: false },
          { id: "d9", text: "Isolation", completed: false },
          { id: "d10", text: "Durability", completed: false },
        ]
      },
      {
        id: "dbms4", title: "SQL", completed: false,
        items: [
          { id: "d11", text: "SELECT, INSERT, UPDATE, DELETE", completed: false },
          { id: "d12", text: "WHERE, BETWEEN, LIKE, LIMIT", completed: false }, // Corrected typo here
          { id: "d13", text: "ORDER BY, GROUP BY, HAVING", completed: false },
          { id: "d14", text: "AGGREGATE functions: COUNT, SUM, MIN, MAX, AVG", completed: false },
        ]
      },
      {
        id: "dbms5", title: "Joins", completed: false,
        items: [
          { id: "d15", text: "INNER JOIN", completed: false },
          { id: "d16", text: "LEFT JOIN", completed: false },
          { id: "d17", text: "RIGHT JOIN", completed: false },
          { id: "d18", text: "FULL OUTER JOIN", completed: false },
          { id: "d19", text: "Self join", completed: false },
        ]
      },
      {
        id: "dbms6", title: "Indexing", completed: false,
        items: [
          { id: "d20", text: "Why indexes are used", completed: false },
          { id: "d21", text: "B-tree concept high-level", completed: false },
        ]
      },
      {
        id: "dbms7", title: "Views", completed: false,
        items: [
          { id: "d22", text: "Logical virtual table", completed: false },
          { id: "d23", text: "Read-only layer", completed: false },
        ]
      },
    ]
  },
  os: {
    title: "Operating Systems",
    groups: [
      {
        id: "os1", title: "Processes vs Threads", completed: false,
        items: [
          { id: "s1", text: "process = independent execution unit", completed: false },
          { id: "s2", text: "thread = lightweight unit within a process", completed: false },
        ]
      },
      {
        id: "os2", title: "Process States", completed: false,
        items: [{ id: "s3", text: "Ready, Running, Blocked", completed: false }]
      },
      {
        id: "os3", title: "Inter-Process Communication (IPC)", completed: false,
        items: [{ id: "s4", text: "Pipes, Shared memory (conceptually)", completed: false }]
      },
      {
        id: "os4", title: "CPU Scheduling", completed: false,
        items: [
          { id: "s5", text: "FCFS", completed: false },
          { id: "s6", text: "SJF", completed: false },
          { id: "s7", text: "Round Robin", completed: false },
          { id: "s8", text: "Priority scheduling", completed: false },
        ]
      },
      {
        id: "os5", title: "Deadlock", completed: false,
        items: [
          { id: "s9", text: "4 conditions: Mutual exclusion, Hold and wait, No preemption, Circular wait", completed: false },
          { id: "s10", text: "Deadlock Handling: prevention / avoidance / detection", completed: false },
        ]
      },
      {
        id: "os6", title: "Memory Management", completed: false,
        items: [
          { id: "s11", text: "Paging", completed: false },
          { id: "s12", text: "Segmentation", completed: false },
          { id: "s13", text: "Virtual memory concept", completed: false },
        ]
      },
      {
        id: "os7", title: "Context Switching", completed: false,
        items: [
          { id: "s14", text: "What it is", completed: false },
          { id: "s15", text: "Why it happens", completed: false },
        ]
      },
      {
        id: "os8", title: "Multithreading vs Multiprocessing", completed: false,
        items: [{ id: "s16", text: "Multithreading vs Multiprocessing", completed: false }]
      },
    ]
  },
  extras: {
    title: "Extras (Project, SDLC, etc.)",
    groups: [
      {
        id: "ex1", title: "Project Explanation Topics", completed: false,
        items: [
          { id: "e1", text: "Problem Statement", completed: false },
          { id: "e2", text: "Architecture (High Level)", completed: false },
          { id: "e3", text: "Technologies Used", completed: false },
          { id: "e4", text: "Your Role", completed: false },
          { id: "e5", text: "Features", completed: false },
          { id: "e6", text: "Challenges Faced", completed: false },
          { id: "e7", text: "Improvements", completed: false },
        ]
      },
      {
        id: "ex2", title: "SDLC + Agile", completed: false,
        items: [
          { id: "e8", text: "SDLC Models: Waterfall, Agile, V-Model", completed: false },
          { id: "e9", text: "Agile Components: Sprint, User story, Story points, Backlog, etc.", completed: false },
          { id: "e10", text: "CI/CD Basic Idea", completed: false },
        ]
      },
      {
        id: "ex3", title: "Behavioral", completed: false,
        items: [
          { id: "e11", text: "Leadership experience", completed: false },
          { id: "e12", text: "Team conflict resolution", completed: false },
          { id: "e13", text: "Handling deadlines", completed: false },
          { id: "e14", text: "Learning from failure", completed: false },
          { id: "e15", text: "Working under pressure", completed: false },
          { id: "e16", text: "Use STAR: Situation, Task, Action, Result", completed: false },
        ]
      },
      {
        id: "ex4", title: "Cloud Overview", completed: false,
        items: [
          { id: "e17", text: "Why cloud?", completed: false },
          { id: "e18", text: "IaaS/PaaS/ SaaS differences", completed: false },
          { id: "e19", text: "Container vs VM", completed: false },
          { id: "e20", text: "Vertical vs Horizontal scaling", completed: false },
        ]
      },
      {
        id: "ex5", title: "Basic Git", completed: false,
        items: [
          { id: "e21", text: "git init, clone, add, commit, push, pull", completed: false },
          { id: "e22", text: "merge concept", completed: false },
        ]
      },
      {
        id: "ex6", title: "System Design (mini)", completed: false,
        items: [
          { id: "e23", text: "client-server model", completed: false },
          { id: "e24", text: "REST API idea", completed: false },
          { id: "e25", text: "stateless vs stateful server", completed: false },
        ]
      },
      {
        id: "ex7", title: "Networking (very light)", completed: false,
        items: [
          { id: "e26", text: "IP vs MAC", completed: false },
          { id: "e27", text: "TCP vs UDP difference", completed: false },
          { id: "e28", text: "HTTP vs HTTPS", completed: false },
          { id: "e29", text: "DNS purpose", completed: false },
        ]
      },
      {
        id: "ex8", title: "SAP", completed: false,
        items: [
          { id: "e30", text: "ERP definition", completed: false },
          { id: "e31", text: "SAP full form", completed: false },
          { id: "e32", text: "SAP S/4HANA", completed: false },
          { id: "e33", text: "3-tier architecture", completed: false },
          { id: "e34", text: "Functional & Technical modules", completed: false },
          { id: "e35", text: "SAP implementation life cycle", completed: false },
          { id: "e36", text: "Role of SAP consultant", completed: false },
        ]
      },
    ]
  },
};

// --- Helper Components ---

/**
 * Google Sign-in Button SVG Icon
 */
const GoogleIcon = () => (
  <svg className="w-5 h-5 mr-3" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path>
    <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path>
    <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path>
    <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C39.971,36.216,44,30.606,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
  </svg>
);


/**
 * Renders a progress bar
 */
const ProgressBar = ({ percentage, label }) => {
  const roundedPercentage = Math.round(percentage);
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-gray-300">{label}</span>
          <span className="text-sm font-medium text-blue-400">{roundedPercentage}%</span>
        </div>
      )}
      <div className="w-full bg-gray-700 rounded-full h-2.5 overflow-hidden">
        <div
          className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${roundedPercentage}%` }}
        ></div>
      </div>
    </div>
  );
};

/**
 * Checkbox component
 */
const CheckboxItem = ({ checked, onChange, label, size = 'small' }) => (
  <label className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all duration-150 ${checked ? 'bg-gray-700/70' : 'bg-gray-800 hover:bg-gray-700/50'}`}>
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      className={`form-checkbox rounded text-blue-500 bg-gray-900 border-gray-600 focus:ring-blue-500 focus:ring-offset-gray-900 ${size === 'large' ? 'h-6 w-6' : 'h-5 w-5'}`}
    />
    <span className={`flex-1 ${checked ? 'text-gray-400 line-through' : 'text-gray-200'} ${size === 'large' ? 'text-lg font-semibold' : 'text-base'}`}>
      {label}
    </span>
  </label>
);

// --- Page Components ---

/**
 * Login Screen
 */
const LoginScreen = ({ handleGoogleSignIn }) => (
  <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
    <div className="bg-gray-800 p-8 md:p-12 rounded-2xl shadow-2xl max-w-md w-full">
      <h1 className="text-3xl font-bold text-white mb-4">Prep Progress Tracker</h1>
      <p className="text-gray-300 mb-8">
        Sign in with your Google account to save and sync your progress across all your devices.
      </p>
      <button
        onClick={handleGoogleSignIn}
        className="w-full bg-white text-gray-700 font-semibold py-3 px-4 rounded-lg shadow-md hover:bg-gray-100 transition-colors duration-200 flex items-center justify-center"
      >
        <GoogleIcon />
        Sign in with Google
      </button>
    </div>
  </div>
);

/**
 * Header component (displays user info and sign out)
 */
const Header = ({ user, handleSignOut }) => (
  <div className="flex justify-between items-center mb-6 p-4 bg-gray-800 rounded-lg">
    <div className="flex items-center space-x-3">
      <img 
        src={user.photoURL} 
        alt={user.displayName}
        className="w-10 h-10 rounded-full border-2 border-blue-400" 
      />
      <span className="text-white font-medium hidden sm:block">{user.displayName}</span>
    </div>
    <button
      onClick={handleSignOut}
      className="bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 transition-colors text-sm"
    >
      Sign Out
    </button>
  </div>
);

/**
 * Home Page Component
 */
const HomePage = ({ sections, progress, navigate, handleClearAll }) => {
  const sectionEntries = Object.entries(sections);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-4">Prep Progress Tracker</h1>
        <ProgressBar percentage={progress.overall} label="Overall Completion" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sectionEntries.map(([sectionId, section]) => (
          <button
            key={sectionId}
            onClick={() => navigate(sectionId)}
            className="bg-gray-800 p-6 rounded-lg shadow-lg hover:bg-gray-700 transition-all duration-200 text-left space-y-3"
          >
            <h2 className="text-xl font-semibold text-white">{section.title}</h2>
            <ProgressBar percentage={progress[sectionId] || 0} />
          </button>
        ))}
      </div>

      <div>
        <button
          onClick={handleClearAll}
          className="w-full bg-red-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-red-700 transition-colors"
        >
          Clear All Progress
        </button>
      </div>
    </div>
  );
};

/**
 * Section Page Component
 */
const SectionPage = ({ sectionId, sections, progress, navigate, handleToggleItem, handleToggleGroup }) => {
  const section = sections[sectionId];
  const sectionProgress = progress[sectionId] || 0;

  return (
    <div className="space-y-6">
      <div>
        <button
          onClick={() => navigate('home')}
          className="text-blue-400 hover:text-blue-300 mb-4 inline-flex items-center"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
          Back to Home
        </button>
        <h1 className="text-3xl font-bold text-white mb-4">{section.title}</h1>
        <ProgressBar percentage={sectionProgress} label="Section Completion" />
      </div>

      <div className="space-y-6">
        {section.groups.map(group => (
          <div key={group.id} className="bg-gray-800/60 p-4 rounded-lg shadow-inner">
            <CheckboxItem
              checked={group.completed}
              onChange={() => handleToggleGroup(sectionId, group.id)}
              label={group.title}
              size="large"
            />
            <div className="pl-4 sm:pl-6 mt-4 space-y-3 border-l-2 border-gray-700 ml-4">
              {group.items.map(item => (
                <CheckboxItem
                  key={item.id}
                  checked={item.completed}
                  onChange={() => handleToggleItem(sectionId, group.id, item.id)}
                  label={item.text}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


// --- Main App Component ---

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [sections, setSections] = useState(initialData);
  const [progress, setProgress] = useState({});
  
  // Firebase state
  const [db, setDb] = useState(null);
  const [auth, setAuth] = useState(null);
  const [user, setUser] = useState(null); // Holds the auth user object
  const [userId, setUserId] = useState(null); // Holds the user's UID
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [docRef, setDocRef] = useState(null);

  // Initialize Firebase and Auth
  useEffect(() => {
    try {
      const app = initializeApp(firebaseConfig);
      const authInstance = getAuth(app);
      const dbInstance = getFirestore(app);
      
      setLogLevel('debug'); 

      setDb(dbInstance);
      setAuth(authInstance);

      const unsubscribe = onAuthStateChanged(authInstance, (user) => {
        if (user) {
          // User is signed in
          setUser(user);
          setUserId(user.uid);
        } else {
          // User is signed out
          setUser(null);
          setUserId(null);
        }
        setIsAuthReady(true); // Auth state is confirmed
      });

      return () => unsubscribe();
      
    } catch (e) {
      console.error("Error initializing Firebase:", e);
      setIsAuthReady(true); // Still set auth ready to show an error or login
    }
  }, []);
  
  // Set Firestore document reference once auth is ready and we have a userId
  useEffect(() => {
    if (isAuthReady && db && userId) {
      const ref = doc(db, 'artifacts', appId, 'users', userId, 'progressTracker', 'data');
      setDocRef(ref);
    } else {
      setDocRef(null); // Clear docRef if user signs out
    }
  }, [isAuthReady, db, userId, appId]);

  // Firestore data listener
  useEffect(() => {
    if (!docRef) {
      // If no docRef (user signed out), reset to initial state
      setSections(initialData);
      return;
    }

    const unsubscribe = onSnapshot(docRef, (doc) => {
      if (doc.exists()) {
        setSections(doc.data());
      } else {
        // No data in Firestore for this user, set initial data
        setDoc(docRef, initialData).catch(e => console.error("Error setting initial doc:", e));
        setSections(initialData); // Set state immediately
      }
    }, (error) => {
      console.error("Error with Firestore snapshot:", error);
    });

    // Cleanup: detach listener and reset state when docRef changes (i.e., on sign-out)
    return () => {
      unsubscribe();
      setSections(initialData);
    };
  }, [docRef]);
  
  // Debounced Firestore update
  useEffect(() => {
    // Don't update on the initial load or if user is signed out
    if (!docRef || !userId) {
      return;
    }
    
    // A check to prevent writing the initialData on first load
    const isInitialData = JSON.stringify(sections) === JSON.stringify(initialData);
    if (isInitialData) {
       // Check if doc exists, if not, this is the first write
       onSnapshot(docRef, (doc) => {
         if (!doc.exists()) {
           setDoc(docRef, sections).catch(e => console.error("Error updating document:", e));
         }
       });
       return;
    }

    const handler = setTimeout(() => {
      if (docRef) {
         setDoc(docRef, sections).catch(e => console.error("Error updating document:", e));
      }
    }, 1000); // 1-second debounce

    return () => {
      clearTimeout(handler);
    };
  }, [sections, docRef, userId]);

  // Calculate progress whenever sections change
  useMemo(() => {
    let overallTotal = 0;
    let overallCompleted = 0;
    const newProgress = {};

    for (const sectionId in sections) {
      let sectionTotal = 0;
      let sectionCompleted = 0;
      
      sections[sectionId].groups.forEach(group => {
        sectionTotal += group.items.length;
        group.items.forEach(item => {
          if (item.completed) {
            sectionCompleted++;
          }
        });
      });

      overallTotal += sectionTotal;
      overallCompleted += sectionCompleted;
      
      newProgress[sectionId] = sectionTotal > 0 ? (sectionCompleted / sectionTotal) * 100 : 0;
    }

    newProgress.overall = overallTotal > 0 ? (overallCompleted / overallTotal) * 100 : 0;
    setProgress(newProgress);
  }, [sections]);

  // --- Auth Event Handlers ---

  const handleGoogleSignIn = async () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      // onAuthStateChanged will handle setting the user state
    } catch (error) {
      console.error("Error during Google Sign-In:", error);
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      // onAuthStateChanged will handle clearing user state
      setCurrentPage('home'); // Reset to home page on sign out
    } catch (error) {
      console.error("Error during Sign-Out:", error);
    }
  };

  // --- App Event Handlers ---

  const handleToggleItem = (sectionId, groupId, itemId) => {
    setSections(prevSections => {
      const newSections = JSON.parse(JSON.stringify(prevSections)); // Deep copy
      const group = newSections[sectionId].groups.find(g => g.id === groupId);
      const item = group.items.find(i => i.id === itemId);
      
      item.completed = !item.completed;
      
      // Update group 'completed' status
      const allItemsCompleted = group.items.every(i => i.completed);
      group.completed = allItemsCompleted;
      
      return newSections;
    });
  };

  const handleToggleGroup = (sectionId, groupId) => {
    setSections(prevSections => {
      const newSections = JSON.parse(JSON.stringify(prevSections)); // Deep copy
      const group = newSections[sectionId].groups.find(g => g.id === groupId);
      
      const newStatus = !group.completed;
      group.completed = newStatus;
      group.items.forEach(item => {
        item.completed = newStatus;
      });
      
      return newSections;
    });
  };

  const handleClearAll = () => {
    // Add a confirmation here if possible, but for now just reset
    // window.confirm is not allowed, so we reset directly.
    setSections(initialData);
    if(docRef) {
      setDoc(docRef, initialData).catch(e => console.error("Error clearing data:", e));
    }
  };

  const navigate = (page) => {
    setCurrentPage(page);
  };

  // --- Render Logic ---

  if (!isAuthReady) {
    return (
      <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center font-sans">
        <p className="text-xl animate-pulse">Loading Tracker...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-gray-900 text-white min-h-screen font-sans">
        <LoginScreen handleGoogleSignIn={handleGoogleSignIn} />
      </div>
    );
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <Header user={user} handleSignOut={handleSignOut} />
        {currentPage === 'home' ? (
          <HomePage
            sections={sections}
            progress={progress}
            navigate={navigate}
            handleClearAll={handleClearAll}
          />
        ) : (
          <SectionPage
            sectionId={currentPage}
            sections={sections}
            progress={progress}
            navigate={navigate}
            handleToggleItem={handleToggleItem}
            handleToggleGroup={handleToggleGroup}
          />
        )}
      </div>
    </div>
  );
}