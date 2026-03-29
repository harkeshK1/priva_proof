import React, { useState } from "react";
import { Save } from "lucide-react";
import type { UserData } from "../types";
import { supabase } from "../lib/supabase";

const STORAGE_KEY = "privaproof_stored_ids";

interface SaveIDFormProps {
  userData: UserData;
  onSave: (name: string) => void | Promise<void>;
  setUserData: React.Dispatch<React.SetStateAction<UserData>>;
}

export const SaveIDForm: React.FC<SaveIDFormProps> = ({
  userData,
  onSave,
  setUserData,
}) => {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const validateInput = (): boolean => {
    if (!name.trim()) {
      setError("Please enter a name for this ID");
      return false;
    }
    if (!userData.extractedId || !userData.dateOfBirth || !userData.age) {
      setError("Missing required ID information");
      return false;
    }
    if (!userData.documentImage) {
      setError("Missing document image");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateInput()) return;

    try {
      setIsSaving(true);

      // If user is authenticated, save to Supabase
      if (userData.user) {
        const { error: supabaseError } = await supabase.from("stored_ids").insert({
          user_id: userData.user.id,
          name: name.trim(),
          original_id: userData.extractedId,
          random_id: userData.randomId,
          date_of_birth: userData.dateOfBirth,
          age: userData.age,
          document_image: userData.documentImage,
          age_proof: userData.ageProof,
          id_ownership_proof: userData.idOwnershipProof,
        });

        if (supabaseError) {
          console.error("Error saving to Supabase:", supabaseError);
          throw new Error("Failed to save ID to database");
        }
      }

      // Update local state
      setUserData((prev) => ({
        ...prev,
        randomId: undefined,
        extractedId: undefined,
        dateOfBirth: undefined,
        age: undefined,
        documentImage: undefined,
        ageProof: undefined,
        idOwnershipProof: undefined,
        proofError: undefined,
      }));

      // Save to localStorage as backup
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData.storedIds));

      // Call onSave callback with the new name
      onSave(name.trim());
      
      // Reset form
      setName("");
      setError(null);
    } catch (error) {
      console.error("Error saving ID:", error);
      setError(error instanceof Error ? error.message : "Failed to save ID");
    } finally {
      setIsSaving(false);
    }
  };

  if (!userData.randomId) return null;

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4">
      <div>
        <label
          htmlFor="id-name"
          className="block text-sm font-medium text-blue-200"
        >
          Name this ID
        </label>
        <div className="mt-1 flex gap-2">
          <input
            type="text"
            id="id-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            placeholder="e.g., Personal ID, Work ID"
            className="flex-1 block w-full rounded-md bg-white/10 border border-blue-400/30 focus:border-blue-400 focus:ring focus:ring-blue-400/20 text-white placeholder-blue-200/50"
            disabled={isSaving}
          />
          <button
            type="submit"
            disabled={isSaving || !name.trim()}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-blue-900 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save
              </>
            )}
          </button>
        </div>
        {error && (
          <p className="mt-2 text-sm text-red-400">{error}</p>
        )}
      </div>
    </form>
  );
};
