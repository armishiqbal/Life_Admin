import { NextRequest, NextResponse } from "next/server";
import { generateSha256Stamp, generateTransactionReference } from "@/lib/security";
import { ReceiptProof } from "@/lib/types";

// In-memory idempotency cache for serverless execution
const processedTokens = new Set<string>();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { obligationId, title, provider, consumerNumber, amount, currency, approvalToken, pin } = body;

    if (!obligationId || !amount || !provider) {
      return NextResponse.json(
        { error: "Missing required obligation parameters" },
        { status: 400 }
      );
    }

    // Idempotency validation
    if (approvalToken && processedTokens.has(approvalToken)) {
      return NextResponse.json(
        { error: "Transaction has already been processed with this token (Idempotency Protected)." },
        { status: 409 }
      );
    }

    if (approvalToken) {
      processedTokens.add(approvalToken);
    }

    // PIN check simulation (Default demo PIN is '1234' or any 4 digits)
    if (pin && pin.length < 4) {
      return NextResponse.json(
        { error: "Invalid Security PIN. 4 digits required." },
        { status: 401 }
      );
    }

    const timestamp = new Date().toISOString();
    const transactionRef = generateTransactionReference(provider);
    
    // Generate Cryptographic Proof-of-Action Stamp
    const digitalStamp = await generateSha256Stamp({
      obligationId,
      consumerNumber: consumerNumber || "N/A",
      amount: Number(amount),
      currency: currency || "PKR",
      timestamp,
    });

    const receipt: ReceiptProof = {
      id: `rcpt-${Date.now().toString(36)}`,
      obligationId,
      obligationTitle: title || "Settled Obligation",
      provider: provider,
      consumerNumber: consumerNumber || "N/A",
      transactionReference: transactionRef,
      paidAmount: Number(amount),
      currency: currency || "PKR",
      paymentMethod: "1Link Kuickpay Sandbox Gateway",
      digitalStampHash: digitalStamp,
      paidAt: timestamp,
    };

    return NextResponse.json({
      success: true,
      message: `Successfully executed payment of ${currency || 'PKR'} ${amount} to ${provider}.`,
      receipt,
    });
  } catch (error: any) {
    console.error("Payment execution error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process payment" },
      { status: 500 }
    );
  }
}
