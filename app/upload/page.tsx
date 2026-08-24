"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  UploadCloud
} from "lucide-react";
import DocumentDropzone from "@/components/document-dropzone";
import ExtractionReview from "@/components/extraction-review";
import { Obligation } from "@/lib/types";
import { StoreManager } from "@/lib/db";

export default function UploadPage() {
  const router = useRouter();
  const [extractedData, setExtractedData] = useState<Obligation | null>(null);
  const [rawImageBase64, setRawImageBase64] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");

  const handleExtracted = (data: Obligation, base64: string, name: string) => {
    setExtractedData(data);
    setRawImageBase64(base64);
    setFileName(name);
  };

  const handleSave = (savedObligation: Obligation) => {
    StoreManager.addObligation(savedObligation);
    router.push("/");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-charcoal tracking-tight flex items-center gap-2.5">
          <UploadCloud className="w-7 h-7 text-amber-pulse" />
          <span>Upload & Scan Life Admin Documents</span>
        </h1>
        <p className="text-xs text-ash mt-1 font-mono font-bold">
          Gemini 2.0 Vision Multimodal Document Extractor
        </p>
      </div>

      {!extractedData ? (
        <DocumentDropzone onExtracted={handleExtracted} />
      ) : (
        <ExtractionReview
          initialData={extractedData}
          rawImageBase64={rawImageBase64}
          fileName={fileName}
          onSave={handleSave}
          onCancel={() => setExtractedData(null)}
        />
      )}

      {/* Guide Cards in Stable Audio Style */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        
        <div className="stable-card p-5 bg-pure-paper border border-hairline space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-charcoal">
            <span className="w-5 h-5 rounded-full bg-amber-pulse text-charcoal flex items-center justify-center text-[10px] font-bold">1</span>
            <span>Multimodal Scan</span>
          </div>
          <p className="text-xs text-ash">
            Drop paper slips, photos, or digital PDF bills. Zero manual form entries.
          </p>
        </div>

        <div className="stable-card p-5 bg-pure-paper border border-hairline space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-charcoal">
            <span className="w-5 h-5 rounded-full bg-mustard-field text-charcoal flex items-center justify-center text-[10px] font-bold">2</span>
            <span>Sanity Checks</span>
          </div>
          <p className="text-xs text-ash">
            AI checks surcharge formulas and validates consumer numbers.
          </p>
        </div>

        <div className="stable-card p-5 bg-pure-paper border border-hairline space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-charcoal">
            <span className="w-5 h-5 rounded-full bg-lime-signal text-charcoal flex items-center justify-center text-[10px] font-bold">3</span>
            <span>Auto Schedulers</span>
          </div>
          <p className="text-xs text-ash">
            Added immediately to your life timeline with proactive 10-day alerts.
          </p>
        </div>

      </div>

    </div>
  );
}
