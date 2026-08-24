import { NextRequest, NextResponse } from "next/server";
import { extractObligationFromDocument } from "@/lib/gemini";
import { generateApprovalToken } from "@/lib/security";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { base64Data, mimeType, fileName } = body;

    if (!base64Data) {
      return NextResponse.json(
        { error: "No document data provided" },
        { status: 400 }
      );
    }

    const extracted = await extractObligationFromDocument(
      base64Data,
      mimeType || "image/jpeg",
      fileName || "bill_document.jpg"
    );

    const obligationId = `obl-${Date.now().toString(36)}`;
    const isPayableBill = (Number(extracted.amountDue) || 0) > 0 && extracted.category !== "EVENT_TICKET" && extracted.category !== "ID_DOCUMENT";
    const approvalToken = isPayableBill ? generateApprovalToken(obligationId) : undefined;

    const completeObligation = {
      id: obligationId,
      title: extracted.title || "Extracted Document",
      category: extracted.category || (isPayableBill ? "UTILITY_BILL" : "EVENT_TICKET"),
      provider: extracted.provider || "Automated Provider",
      consumerNumber: extracted.consumerNumber || "N/A",
      amountDue: isPayableBill ? (Number(extracted.amountDue) || 0) : 0,
      currency: extracted.currency || "PKR",
      dueDate: extracted.dueDate || new Date(Date.now() + 5 * 86400000).toISOString().split("T")[0],
      lateDueDate: extracted.lateDueDate || null,
      lateAmount: extracted.lateAmount ? Number(extracted.lateAmount) : null,
      recurrence: extracted.recurrence || "ONCE",
      confidenceScore: extracted.confidenceScore || 0.95,
      status: isPayableBill ? "ACTION_PREPARED" : "PENDING",
      notes: extracted.notes || (isPayableBill ? "Parsed via Gemini Multimodal Vision." : "Scheduled as a digital event reminder."),
      approvalToken: approvalToken,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: completeObligation,
      rawAnalysis: extracted.rawAnalysis || null,
    });
  } catch (error: any) {
    console.error("Extraction error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to parse document" },
      { status: 500 }
    );
  }
}
