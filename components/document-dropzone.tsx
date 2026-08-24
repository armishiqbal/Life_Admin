"use client";

import { useState, useRef } from "react";
import { 
  UploadCloud, 
  Loader2, 
  Sparkles, 
  AlertTriangle,
  Zap,
  Car,
  FileText,
  ArrowRight
} from "lucide-react";
import { Obligation } from "@/lib/types";

interface DocumentDropzoneProps {
  onExtracted: (obligation: Obligation, rawImageBase64: string, fileName: string) => void;
}

export default function DocumentDropzone({ onExtracted }: DocumentDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    setIsAnalyzing(true);
    setErrorMsg("");

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result as string;

        const response = await fetch("/api/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            base64Data,
            mimeType: file.type,
            fileName: file.name,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Extraction failed");
        }

        onExtracted(data.data, base64Data, file.name);
        setIsAnalyzing(false);
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to process document");
      setIsAnalyzing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleQuickDemo = async (templateName: string, mockFileName: string) => {
    setIsAnalyzing(true);
    setErrorMsg("");

    try {
      const response = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base64Data: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
          mimeType: "image/png",
          fileName: mockFileName,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      onExtracted(data.data, "", mockFileName);
    } catch (err: any) {
      setErrorMsg(err.message || "Error running demo extraction");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Upload Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative rounded-[4px] border-2 border-dashed p-10 text-center cursor-pointer transition-all duration-150 ${
          isDragging
            ? "border-charcoal bg-khaki-paper"
            : "border-hairline hover:border-charcoal bg-pure-paper hover:bg-warm-canvas"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              processFile(e.target.files[0]);
            }
          }}
        />

        {isAnalyzing ? (
          <div className="py-6 flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-[4px] bg-amber-pulse border border-charcoal flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-charcoal animate-spin" />
            </div>
            <div>
              <h4 className="text-base font-bold text-charcoal">Gemini 2.0 Vision Analyzing...</h4>
              <p className="text-xs text-ash mt-0.5">
                Parsing document structure, authority, reference ID, and amount
              </p>
            </div>
          </div>
        ) : (
          <div className="py-4 flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-[4px] bg-amber-pulse border border-charcoal flex items-center justify-center text-charcoal">
              <UploadCloud className="w-6 h-6 text-charcoal" />
            </div>

            <div>
              <h4 className="text-base font-bold text-charcoal">
                Drag & Drop any Bill, Invoice, or ID Slip
              </h4>
              <p className="text-xs text-ash mt-1 max-w-md mx-auto">
                Supports LESCO, K-Electric, Sui Gas, Excise Token Tax, Insurance Policies, Passport & CNIC images.
              </p>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="btn-stable-amber text-xs py-1.5 px-4">
                Browse Files
              </span>
              <span className="text-xs text-ash">or camera scan</span>
            </div>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-[4px] bg-rose-50 border border-rose-300 text-rose-700 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Preset Demo Buttons */}
      <div className="stable-card p-6 bg-pure-paper border border-hairline">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-xs font-bold text-charcoal">
            <Sparkles className="w-4 h-4 text-amber-pulse" />
            <span>Instant Demo Presets:</span>
          </div>
          <span className="text-[10px] text-ash font-mono font-bold">1-Click Evaluation</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          
          <button
            type="button"
            onClick={() => handleQuickDemo("LESCO Electricity Bill", "lesco_electricity_bill_august.pdf")}
            disabled={isAnalyzing}
            className="flex items-center justify-between p-3.5 rounded-[4px] bg-warm-canvas hover:bg-mustard-field/20 border border-hairline hover:border-charcoal text-left transition-all group"
          >
            <div className="flex items-center gap-3">
              <Zap className="w-5 h-5 text-amber-pulse" />
              <div>
                <div className="text-xs font-bold text-charcoal">LESCO Electricity</div>
                <div className="text-[10px] text-ash font-mono">Rs. 8,450 • 1Link Ready</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-ash group-hover:text-charcoal" />
          </button>

          <button
            type="button"
            onClick={() => handleQuickDemo("Honda Civic Token Tax", "excise_token_tax_honda_civic.jpg")}
            disabled={isAnalyzing}
            className="flex items-center justify-between p-3.5 rounded-[4px] bg-warm-canvas hover:bg-mustard-field/20 border border-hairline hover:border-charcoal text-left transition-all group"
          >
            <div className="flex items-center gap-3">
              <Car className="w-5 h-5 text-lime-600" />
              <div>
                <div className="text-xs font-bold text-charcoal">Excise Token Tax</div>
                <div className="text-[10px] text-ash font-mono">Rs. 24,500 • LEB-19-4821</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-ash group-hover:text-charcoal" />
          </button>

          <button
            type="button"
            onClick={() => handleQuickDemo("Smart CNIC Card", "nadra_smart_cnic_pakistan.jpg")}
            disabled={isAnalyzing}
            className="flex items-center justify-between p-3.5 rounded-[4px] bg-warm-canvas hover:bg-mustard-field/20 border border-hairline hover:border-charcoal text-left transition-all group"
          >
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-indigo-600" />
              <div>
                <div className="text-xs font-bold text-charcoal">Smart CNIC Card</div>
                <div className="text-[10px] text-ash font-mono">NADRA ID • 6-Mo Warning</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-ash group-hover:text-charcoal" />
          </button>

        </div>
      </div>

    </div>
  );
}
