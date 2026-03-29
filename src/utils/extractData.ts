import * as pdfjsLib from 'pdfjs-dist';
import { createWorker } from 'tesseract.js';
import { differenceInYears, parse, isValid } from 'date-fns';
import type { ExtractedData, DocumentType } from '../types';

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

// Verify PDF.js version
if (pdfjsLib.version !== '4.10.38') {
  console.warn(`PDF.js version mismatch: API version ${pdfjsLib.version} vs Worker version 4.10.38`);
}

const tryParseDateFormats = (dateStr: string): Date | null => {
  // Common date formats found in ID documents
  const formats = [
    'dd/MM/yyyy',
    'MM/dd/yyyy',
    'yyyy/MM/dd',
    'dd-MM-yyyy',
    'MM-dd-yyyy',
    'yyyy-MM-dd',
    'ddMMyyyy',
    'MMddyyyy',
    'yyyyMMdd'
  ];

  try {
    // Clean the date string by ensuring consistent separators
    const cleanDateStr = dateStr.replace(/[^0-9]/g, '');
    
    // Try parsing with separators if the string is in the right format
    if (dateStr.includes('/') || dateStr.includes('-')) {
      for (const format of formats.filter(f => f.includes('/'))) {
        try {
          const date = parse(dateStr, format, new Date());
          if (isValid(date) && date.getFullYear() > 1900 && date.getFullYear() <= new Date().getFullYear()) {
            return date;
          }
        } catch (e) {
          // Continue to next format if parsing fails
          continue;
        }
      }
    }
    
    // Try parsing without separators if it's exactly 8 digits
    if (cleanDateStr.length === 8) {
      // Try different combinations of the 8 digits
      const patterns = [
        { day: [0, 2], month: [2, 4], year: [4, 8] },  // DDMMYYYY
        { month: [0, 2], day: [2, 4], year: [4, 8] },  // MMDDYYYY
        { year: [0, 4], month: [4, 6], day: [6, 8] }   // YYYYMMDD
      ];

      for (const pattern of patterns) {
        try {
          const day = parseInt(cleanDateStr.slice(...pattern.day));
          const month = parseInt(cleanDateStr.slice(...pattern.month));
          const year = parseInt(cleanDateStr.slice(...pattern.year));
          
          const date = new Date(year, month - 1, day);
          if (
            date.getFullYear() === year &&
            date.getMonth() === month - 1 &&
            date.getDate() === day &&
            year > 1900 &&
            year <= new Date().getFullYear() &&
            month >= 1 &&
            month <= 12 &&
            day >= 1 &&
            day <= 31
          ) {
            return date;
          }
        } catch (e) {
          // Continue to next pattern if parsing fails
          continue;
        }
      }
    }
  } catch (error) {
    console.error('Date parsing error:', error);
  }

  return null;
};

export type { DocumentType };

export async function extractDataFromImage(
  file: File,
  documentType: DocumentType
): Promise<ExtractedData> {
  try {
    let text = "";

    if (file.type === "application/pdf") {
      try {
        // Handle PDF files
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        
        // Get the first page
        const page = await pdf.getPage(1);
        
        // Extract text content directly from PDF
        const textContent = await page.getTextContent();
        text = textContent.items
          .map((item: any) => item.str)
          .join(' ');
        
        console.log('Extracted PDF text:', text); // Debug log
      } catch (pdfError) {
        console.error("PDF processing error:", pdfError);
        // Fallback to basic text extraction if PDF processing fails
        const reader = new FileReader();
        const textPromise = new Promise<string>((resolve, reject) => {
          reader.onload = (e) => {
            const text = e.target?.result as string;
            resolve(text);
          };
          reader.onerror = (e) => reject(e);
        });
        reader.readAsText(file);
        text = await textPromise;
      }
    } else {
      // Handle image files with OCR
      const imageUrl = URL.createObjectURL(file);
      const worker = await createWorker('eng');
      const { data: { text: ocrText } } = await worker.recognize(imageUrl);
      text = ocrText;
      await worker.terminate();
      URL.revokeObjectURL(imageUrl);
    }

    // Extract data based on document type
    switch (documentType) {
      case "aadhar":
        return extractAadharData(text);
      case "driving_license":
        return extractDrivingLicenseData(text);
      case "pan":
        return extractPanData(text);
      case "passport":
        return extractPassportData(text);
      default:
        throw new Error("Unsupported document type");
    }
  } catch (error) {
    console.error("Error extracting data:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to extract data from document");
  }
}

function extractAadharData(text: string): ExtractedData {
  // Aadhar number pattern (12 digits)
  const aadharPattern = /\b\d{4}\s?\d{4}\s?\d{4}\b/;
  const aadharMatch = text.match(aadharPattern);
  if (!aadharMatch) throw new Error("Could not find Aadhar number");

  // DOB pattern (DD/MM/YYYY)
  const dobPattern = /\b\d{2}\/\d{2}\/\d{4}\b/;
  const dobMatch = text.match(dobPattern);
  if (!dobMatch) throw new Error("Could not find date of birth");

  // Gender pattern
  const genderPattern = /(?:Gender|Sex)[:\s]+([MF])/i;
  const genderMatch = text.match(genderPattern);

  // Address pattern (look for common address indicators)
  const addressPattern = /(?:Address|Add)[:\s]+([^\n]+(?:\n[^\n]+)*)/i;
  const addressMatch = text.match(addressPattern);

  return {
    id: aadharMatch[0].replace(/\s/g, ""),
    dob: dobMatch[0],
    gender: genderMatch ? genderMatch[1] : undefined,
    address: addressMatch ? addressMatch[1].trim() : undefined,
    documentType: "aadhar"
  };
}

function extractDrivingLicenseData(text: string): ExtractedData {
  // DL number pattern (varies by state)
  const dlPattern = /\b[A-Z]{2}\d{2}\d{4}\d{7}\b/;
  const dlMatch = text.match(dlPattern);
  if (!dlMatch) throw new Error("Could not find driving license number");

  // DOB pattern (DD/MM/YYYY)
  const dobPattern = /\b\d{2}\/\d{2}\/\d{4}\b/;
  const dobMatch = text.match(dobPattern);
  if (!dobMatch) throw new Error("Could not find date of birth");

  // Issue date pattern
  const issueDatePattern = /(?:Issue Date|Issued On)[:\s]+(\d{2}\/\d{2}\/\d{4})/i;
  const issueDateMatch = text.match(issueDatePattern);

  // Expiry date pattern
  const expiryDatePattern = /(?:Expiry Date|Valid Till)[:\s]+(\d{2}\/\d{2}\/\d{4})/i;
  const expiryDateMatch = text.match(expiryDatePattern);

  // Address pattern
  const addressPattern = /(?:Address|Add)[:\s]+([^\n]+(?:\n[^\n]+)*)/i;
  const addressMatch = text.match(addressPattern);

  return {
    id: dlMatch[0],
    dob: dobMatch[0],
    address: addressMatch ? addressMatch[1].trim() : undefined,
    issueDate: issueDateMatch ? issueDateMatch[1] : undefined,
    expiryDate: expiryDateMatch ? expiryDateMatch[1] : undefined,
    documentType: "driving_license"
  };
}

function extractPanData(text: string): ExtractedData {
  // PAN number pattern (ABCDE1234F)
  const panPattern = /\b[A-Z]{5}\d{4}[A-Z]{1}\b/;
  const panMatch = text.match(panPattern);
  if (!panMatch) throw new Error("Could not find PAN number");

  // DOB pattern (DD/MM/YYYY)
  const dobPattern = /\b\d{2}\/\d{2}\/\d{4}\b/;
  const dobMatch = text.match(dobPattern);
  if (!dobMatch) throw new Error("Could not find date of birth");

  // Name pattern
  const namePattern = /(?:Name|PAN Card Holder)[:\s]+([^\n]+)/i;
  const nameMatch = text.match(namePattern);

  // Father's name pattern
  const fatherNamePattern = /(?:Father's Name|Father Name)[:\s]+([^\n]+)/i;
  const fatherNameMatch = text.match(fatherNamePattern);

  // Address pattern
  const addressPattern = /(?:Address|Add)[:\s]+([^\n]+(?:\n[^\n]+)*)/i;
  const addressMatch = text.match(addressPattern);

  return {
    id: panMatch[0],
    dob: dobMatch[0],
    name: nameMatch ? nameMatch[1].trim() : undefined,
    address: addressMatch ? addressMatch[1].trim() : undefined,
    documentType: "pan"
  };
}

function extractPassportData(text: string): ExtractedData {
  // Passport number pattern (varies by country)
  const passportPattern = /\b[A-Z0-9]{6,9}\b/;
  const passportMatch = text.match(passportPattern);
  if (!passportMatch) throw new Error("Could not find passport number");

  // DOB pattern (DD/MM/YYYY)
  const dobPattern = /\b\d{2}\/\d{2}\/\d{4}\b/;
  const dobMatch = text.match(dobPattern);
  if (!dobMatch) throw new Error("Could not find date of birth");

  // Name pattern
  const namePattern = /(?:Name|Passport Holder)[:\s]+([^\n]+)/i;
  const nameMatch = text.match(namePattern);

  // Nationality pattern
  const nationalityPattern = /(?:Nationality|Citizenship)[:\s]+([^\n]+)/i;
  const nationalityMatch = text.match(nationalityPattern);

  // Expiry date pattern
  const expiryDatePattern = /(?:Expiry Date|Valid Until)[:\s]+(\d{2}\/\d{2}\/\d{4})/i;
  const expiryDateMatch = text.match(expiryDatePattern);

  return {
    id: passportMatch[0],
    dob: dobMatch[0],
    name: nameMatch ? nameMatch[1].trim() : undefined,
    expiryDate: expiryDateMatch ? expiryDateMatch[1] : undefined,
    documentType: "passport"
  };
}

export function generateRandomId(originalId: string): string {
  // Generate a random 16-character string
  const randomString = Math.random().toString(36).substring(2, 18);
  return `${randomString}-${originalId.slice(-4)}`;
}

export function calculateAge(dob: string): number {
  const [day, month, year] = dob.split("/").map(Number);
  const birthDate = new Date(year, month - 1, day);
  const today = new Date();
  
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}