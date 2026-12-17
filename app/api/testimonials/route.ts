import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PENDING = 50;

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";

// Public list: only testimonials you have approved.
export async function GET() {
  try {
    const snap = await adminDb()
      .collection("testimonials")
      .where("approved", "==", true)
      .get();

    const items = snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        name: String(x.name ?? ""),
        role: String(x.role ?? ""),
        quote: String(x.quote ?? ""),
        rating: Number(x.rating) || 5,
        order: typeof x.order === "number" ? x.order : 1000,
        createdAt: typeof x.createdAt === "number" ? x.createdAt : 0,
      };
    });

    // Lowest "order" first, then newest first.
    items.sort((a, b) => a.order - b.order || b.createdAt - a.createdAt);

    return NextResponse.json({
      testimonials: items.map(({ id, name, role, quote, rating }) => ({
        id,
        name,
        role,
        quote,
        rating,
      })),
    });
  } catch (err) {
    console.error("GET /api/testimonials failed:", err);
    // The page falls back to its built-in testimonials.
    return NextResponse.json({ testimonials: [] });
  }
}

// Anyone can submit. It is saved as "not approved" until you approve it.
export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Hidden field that only bots fill in. Pretend it worked.
    if (body && body.website) return NextResponse.json({ ok: true });

    const name = clean(body?.name, 40);
    const role = clean(body?.role, 40);
    const quote = clean(body?.quote, 280);
    const rating = Math.min(5, Math.max(1, Math.round(Number(body?.rating) || 5)));

    if (!name) {
      return NextResponse.json({ error: "Please add your name." }, { status: 400 });
    }
    if (quote.length < 20) {
      return NextResponse.json(
        { error: "Please write at least a sentence (20 characters)." },
        { status: 400 }
      );
    }

    const col = adminDb().collection("testimonials");

    // Safety cap so spam cannot fill your database.
    const pending = await col
      .where("approved", "==", false)
      .limit(MAX_PENDING + 1)
      .get();
    if (pending.size > MAX_PENDING) {
      return NextResponse.json(
        { error: "Too many testimonials are waiting for review. Please try again later." },
        { status: 429 }
      );
    }

    await col.add({
      name,
      role: role || "Momentum user",
      quote,
      rating,
      approved: false,
      order: 1000,
      createdAt: Date.now(),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/testimonials failed:", err);
    return NextResponse.json(
      { error: "Could not send your testimonial. Please try again." },
      { status: 500 }
    );
  }
}