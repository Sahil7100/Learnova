import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../db/index.js";
import { User } from "../models/user.models.js";
import { Material } from "../models/material.models.js";
import { UserRoleEnum } from "../utils/constants.js";

dotenv.config({ path: "./.env" });

const DEMO_MATERIALS = [
    {
        title: "Process Synchronization | Process Types | Race Condition",
        description:
            "Explains process synchronization, shared memory consistency, critical sections, and how race conditions arise in operating systems.",
        type: "VIDEO",
        url: "https://www.youtube.com/watch?v=3Eaw1SSIqRg&list=PLgxB3LLUuyxUATLu3rDCjJ9TO2X5yK7RZ",
        subject: "Operating Systems",
    },
    {
        title: "CPU Scheduling Algorithms & Deadlocks Notes",
        description:
            "Concise lecture notes covering FCFS, SJF, Round Robin scheduling, Banker's algorithm, and deadlock prevention conditions.",
        type: "PDF",
        url: "https://www.geeksforgeeks.org/operating-systems/cpu-scheduling-in-operating-systems/",
        subject: "Operating Systems",
    },
    {
        title: "Database Normalization (1NF, 2NF, 3NF, BCNF)",
        description:
            "Step-by-step walkthrough of functional dependencies, anomalies, and normalizing relational schemas up to BCNF.",
        type: "VIDEO",
        url: "https://www.youtube.com/watch?v=ABwDhg3Z8Q4",
        subject: "Database Management",
    },
    {
        title: "SQL Joins, Indexing & ACID Transactions Cheat Sheet",
        description:
            "Reference guide on B-Tree indexes, query execution plans, and transaction isolation levels.",
        type: "PDF",
        url: "https://www.postgresql.org/docs/current/tutorial-sql.html",
        subject: "Database Management",
    },
    {
        title: "Binary Search & Sliding Window Patterns",
        description:
            "Core interview problem-solving patterns for arrays, monotonic search spaces, and O(n) sliding windows.",
        type: "VIDEO",
        url: "https://www.youtube.com/watch?v=s4DPM8ct1pI",
        subject: "Data Structures",
    },
    {
        title: "Graph Traversal: BFS, DFS & Shortest Paths",
        description:
            "Structured study guide on adjacency lists, cycle detection, topological sort, and Dijkstra's algorithm.",
        type: "PDF",
        url: "https://cp-algorithms.com/graph/breadth-first-search.html",
        subject: "Data Structures",
    },
    {
        title: "HTTP, REST APIs & JWT Authentication Deep Dive",
        description:
            "Covers stateless authentication, access vs refresh token rotation, HttpOnly cookies, and CORS security.",
        type: "VIDEO",
        url: "https://www.youtube.com/watch?v=7Q17ubqLfaM",
        subject: "Web Development",
    },
    {
        title: "MDN Express & Node.js Security Best Practices",
        description:
            "Practical reference for input validation, rate limiting, password hashing, and structured error handling.",
        type: "PDF",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/Express_Nodejs",
        subject: "Web Development",
    },
];

async function upsertUser({ email, username, fullName, password, role, extra = {} }) {
    let user = await User.findOne({ $or: [{ email }, { username }] });
    if (!user) {
        user = await User.create({
            email,
            username,
            fullName,
            password,
            role,
            isEmailVerified: true,
            ...extra,
        });
    } else {
        user.email = email;
        user.role = role;
        user.isEmailVerified = true;
        user.fullName = fullName;
        Object.assign(user, extra);
        await user.save({ validateBeforeSave: false });
    }
    return user;
}

async function seed() {
    await connectDB();

    const admin = await upsertUser({
        email: "admin@learnova.com",
        username: "admin_sahil",
        fullName: "Sahil Admin",
        password: process.env.SEED_ADMIN_PASSWORD || "Admin@1234",
        role: UserRoleEnum.ADMIN,
    });

    await upsertUser({
        email: "student@learnova.com",
        username: "student_demo",
        fullName: "Demo Student",
        password: process.env.SEED_STUDENT_PASSWORD || "Student@1234",
        role: UserRoleEnum.STUDENT,
        extra: {
            class: "B.E - I.T",
            schoolName: "K.C College of Engineering",
        },
    });

    for (const item of DEMO_MATERIALS) {
        await Material.findOneAndUpdate(
            { title: item.title },
            {
                $set: {
                    description: item.description,
                    type: item.type,
                    url: item.url,
                    subject: item.subject,
                    uploadedBy: admin._id,
                },
            },
            { upsert: true, returnDocument: "after", runValidators: true }
        );
    }

    console.log("Seeded demo admin, demo student, and learning materials.");
    await mongoose.disconnect();
}

seed().catch(async (err) => {
    console.error("Seed failed:", err);
    await mongoose.disconnect();
    process.exit(1);
});
