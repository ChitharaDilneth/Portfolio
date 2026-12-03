import type { NextRequest } from "next/server";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAdminApi,
} from "@/lib/api-helpers";
import { dbConnect, isDatabaseConfigured } from "@/lib/mongodb";
import { checkRateLimit, getClientIp, hashIp } from "@/lib/rate-limit";
import { contactMessageSchema } from "@/lib/validations";
import { Message } from "@/models/Message";

export const dynamic = "force-dynamic";

export async function GET() {
  const { response } = await requireAdminApi("messages");
  if (response) return response;

  try {
    const messages = await Message.find().sort({ createdAt: -1 }).lean();
    return jsonOk(messages);
  } catch (error) {
    return handleApiError(error, "Failed to fetch messages");
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit("contact-submit", ip, 5, 10 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        `Too many messages sent. Please wait ${rate.retryAfterSeconds} seconds before trying again.`,
        429
      );
    }

    const body = await request.json();
    const parsed = contactMessageSchema.parse(body);

    // Basic bot timing check: reject instant automated submissions (< 1.5s from form mount)
    if (
      typeof parsed.submittedAt === "number" &&
      Date.now() - parsed.submittedAt < 1500
    ) {
      return jsonError("Submission rejected by spam protection.", 400);
    }

    if (!isDatabaseConfigured()) {
      return jsonError(
        "Contact database is not configured yet. Please configure MONGODB_URI in your environment.",
        503
      );
    }

    await dbConnect();

    const created = await Message.create({
      fullName: parsed.fullName,
      email: parsed.email,
      subject: parsed.subject,
      message: parsed.message,
      isRead: false,
      ipHash: hashIp(ip),
    });

    return jsonOk(
      {
        _id: created._id.toString(),
        createdAt: created.createdAt,
        message: "Your message has been received. Thank you for reaching out!",
      },
      201
    );
  } catch (error) {
    return handleApiError(error, "Failed to submit message");
  }
}
