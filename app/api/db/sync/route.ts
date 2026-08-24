import { NextRequest, NextResponse } from "next/server";
import { getMongoDB } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getMongoDB();
    // Ping MongoDB cluster
    await db.command({ ping: 1 });

    const obligations = await db.collection("obligations").find({}).toArray();
    const receipts = await db.collection("receipts").find({}).toArray();
    const users = await db.collection("users").find({}).toArray();
    const broadcasts = await db.collection("broadcasts").find({}).sort({ timestamp: -1 }).limit(50).toArray();

    return NextResponse.json({
      connected: true,
      database: "lifeadmin",
      cluster: "cluster0.8jnioqm.mongodb.net",
      counts: {
        obligations: obligations.length,
        receipts: receipts.length,
        users: users.length,
        broadcasts: broadcasts.length,
      },
      data: {
        obligations,
        receipts,
        users,
        broadcasts,
      }
    });
  } catch (error: any) {
    console.error("MongoDB Atlas connection error:", error);
    return NextResponse.json({
      connected: false,
      error: error.message || "Failed to connect to MongoDB Atlas cluster",
      fallback: "Using Local Sovereign Database Store"
    }, { status: 200 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, collection, document, documents } = body;

    const db = await getMongoDB();
    const targetCol = db.collection(collection || "obligations");

    if (action === "INSERT_ONE" && document) {
      const result = await targetCol.insertOne({
        ...document,
        syncedAt: new Date().toISOString()
      });
      return NextResponse.json({ success: true, insertedId: result.insertedId });
    }

    if (action === "UPSERT_ONE" && document && document.id) {
      const result = await targetCol.updateOne(
        { id: document.id },
        { $set: { ...document, syncedAt: new Date().toISOString() } },
        { upsert: true }
      );
      return NextResponse.json({ success: true, result });
    }

    if (action === "SYNC_ALL" && documents) {
      for (const doc of documents) {
        if (doc.id) {
          await targetCol.updateOne(
            { id: doc.id },
            { $set: { ...doc, syncedAt: new Date().toISOString() } },
            { upsert: true }
          );
        }
      }
      return NextResponse.json({ success: true, count: documents.length });
    }

    return NextResponse.json({ error: "Invalid action or payload" }, { status: 400 });
  } catch (error: any) {
    console.error("MongoDB write error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
