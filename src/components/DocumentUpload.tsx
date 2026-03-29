import React, { useState, useRef, useEffect } from "react";
import { Upload, FileText, User, AlertCircle, X, File } from "lucide-react";
import type { DocumentType } from "../types";

interface DocumentUploadProps {
  onFileSelect: (file: File, documentType: DocumentType) => void;
  isProcessing: boolean;
  onError?: (error: string) => void;
}

export function DocumentUpload({
  onFileSelect,
  isProcessing,
  onError = () => {},
}: DocumentUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedType, setSelectedType] = useState<DocumentType | null>(null);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (error) {
      onError(error);
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error, onError]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        setShowSuggestion(false);
      }
    };

    if (showSuggestion) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showSuggestion]);

  const validateFile = (file: File): boolean => {
    if (!file.type.match(/^(application\/pdf|image\/(jpeg|png|gif))$/)) {
      setError("Please upload a PDF or image file (JPEG, PNG, GIF)");
      return false;
    }
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setError("File size should be less than 10MB");
      return false;
    }
    return true;
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (!selectedType) {
      setShowSuggestion(true);
      return;
    }

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      const file = files[0];
      if (validateFile(file)) {
        onFileSelect(file, selectedType);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (!selectedType) {
      setShowSuggestion(true);
      return;
    }

    const files = e.target.files;
    if (files && files[0]) {
      const file = files[0];
      if (validateFile(file)) {
        onFileSelect(file, selectedType);
      }
    }
  };

  const handleSelectClick = () => {
    if (!selectedType) {
      setShowSuggestion(true);
      return;
    }
    inputRef.current?.click();
  };

  const documentTypes = [
    {
      id: "aadhar" as DocumentType,
      name: "Aadhar Card",
      description: "12-digit unique identification number",
      fields: ["Name", "DOB", "Gender", "Aadhar No", "Address", "Photo"],
    },
    {
      id: "driving_license" as DocumentType,
      name: "Driving License",
      description: "Government-issued driving permit",
      fields: [
        "Name",
        "Age",
        "Address",
        "Issue Date",
        "Expiry Date",
        "License No",
      ],
    },
    {
      id: "pan" as DocumentType,
      name: "PAN Card",
      description: "Permanent Account Number card",
      fields: ["Name", "DOB", "PAN No", "Father's Name", "Address", "Photo"],
    },
    {
      id: "passport" as DocumentType,
      name: "Passport",
      description: "International travel document",
      fields: [
        "Name",
        "DOB",
        "Passport No",
        "Nationality",
        "Expiry Date",
        "Photo",
      ],
    },
  ];

  return (
    <div className="w-full max-w-2xl">
      {showSuggestion && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div
            ref={modalRef}
            className="bg-blue-900 border border-blue-400/30 rounded-lg p-6 max-w-md w-full mx-4 relative"
          >
            <button
              onClick={() => setShowSuggestion(false)}
              className="absolute top-4 right-4 text-blue-200 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-6 h-6 text-yellow-400" />
              <h3 className="text-lg font-semibold text-white">
                Document Type Required
              </h3>
            </div>
            <p className="text-blue-200">
              Please select a document type before uploading your document.
            </p>
          </div>
        </div>
      )}

      <div className="mb-6">
        <h2 className="text-xl font-semibold text-white mb-4">
          Select Document Type
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documentTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => {
                setSelectedType(type.id);
                setShowSuggestion(false);
                setError(null);
              }}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedType === type.id
                  ? "border-blue-400 bg-blue-400/10"
                  : "border-blue-400/30 hover:border-blue-400/50"
              }`}
            >
              <div className="text-left">
                <h3 className="text-lg font-medium text-white mb-1">
                  {type.name}
                </h3>
                <p className="text-sm text-blue-200 mb-2">{type.description}</p>
                <div className="text-xs text-blue-300">
                  <p className="font-medium mb-1">Extracted Fields:</p>
                  <ul className="list-disc list-inside">
                    {type.fields.map((field) => (
                      <li key={field}>{field}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all ${
          dragActive
            ? "border-blue-400 bg-blue-400/10"
            : "border-blue-400/30 hover:border-blue-400/50"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.gif"
          onChange={handleChange}
          className="hidden"
        />
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 bg-blue-400/10 rounded-full">
            <Upload className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <p className="text-lg font-medium text-white mb-2">
              {isProcessing ? "Processing..." : "Upload Document"}
            </p>
            <p className="text-blue-200">
              Drag and drop your document here, or click to select
            </p>
            <p className="text-sm text-blue-300 mt-1">
              Supported formats: PDF, JPG, PNG, GIF (max 10MB)
            </p>
          </div>
          <button
            onClick={handleSelectClick}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isProcessing}
          >
            {isProcessing ? "Processing..." : "Select File"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}
    </div>
  );
}
