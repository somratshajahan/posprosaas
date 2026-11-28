import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req) {
  try {
    const { name, email, password, setupKey } = await req.json();

    if (!setupKey || setupKey !== process.env.SETUP_ADMIN_KEY) {
      return NextResponse.json(
        { error: "Invalid setup key." },
        { status: 403 }
      );
    }

    if (!name || !email || !password || password.length < 8) {
      return NextResponse.json(
        { error: "Name, email, and at least 8-character password are required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const usersCollection = db.collection("user");

  
    const existingSuperAdmin = await usersCollection.findOne({
      role: "super_admin",
    });

    if (existingSuperAdmin) {
      return NextResponse.json(
        {
          error:
            "A Super Admin already exists. Only one Super Admin can be created.",
        },
        { status: 409 }
      );
    }

  
    const created = await auth.api.signUpEmail({
      body: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      },
    });

    if (!created?.user?.id) {
      return NextResponse.json(
        { error: "Failed to create Super Admin account." },
        { status: 400 }
      );
    }


    await usersCollection.updateOne(
      { email: email.trim().toLowerCase() },
      { $set: { role: "super_admin" } }
    );

    return NextResponse.json(
      { message: "Super Admin created successfully!" },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Server error" },
      { status: 500 }
    );
  }
}