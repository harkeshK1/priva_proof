import React, { useState } from 'react';
import { Folder, Trash2, Eye, Shield, Loader } from 'lucide-react';
import type { StoredID } from '../types';

interface StoredIDsProps {
  ids: StoredID[];
  onDelete: (randomId: string) => Promise<void>;
  onView: (id: StoredID) => void;
  isLoading?: boolean;
}

export const StoredIDs: React.FC<StoredIDsProps> = ({ 
  ids, 
  onDelete, 
  onView,
  isLoading = false 
}) => {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (randomId: string) => {
    try {
      setDeletingId(randomId);
      setError(null);
      await onDelete(randomId);
    } catch (error) {
      console.error('Error deleting ID:', error);
      setError(error instanceof Error ? error.message : 'Failed to delete ID');
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center p-8 bg-white/10 backdrop-blur-sm rounded-lg">
        <Loader className="w-12 h-12 text-blue-400 mx-auto mb-4 animate-spin" />
        <p className="text-blue-200">Loading stored IDs...</p>
      </div>
    );
  }

  if (ids.length === 0) {
    return (
      <div className="text-center p-8 bg-white/10 backdrop-blur-sm rounded-lg">
        <Folder className="w-12 h-12 text-blue-400 mx-auto mb-4" />
        <p className="text-blue-200">No stored IDs yet</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl">
      <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
        <Folder className="w-6 h-6" />
        Stored IDs
      </h2>
      <div className="grid gap-4">
        {ids.map((storedId) => (
          <div
            key={storedId.randomId}
            className="bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-blue-400/30 hover:border-blue-400/50 transition-all"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white mb-1 flex items-center gap-2">
                  {storedId.name}
                  {(storedId.ageProof || storedId.idOwnershipProof) && (
                    <div className="relative group">
                      <Shield 
                        className="w-4 h-4 text-green-400" 
                        aria-label={`Has ${storedId.ageProof && storedId.idOwnershipProof 
                          ? 'Age & ID Ownership Proofs' 
                          : storedId.ageProof 
                            ? 'Age Proof' 
                            : 'ID Ownership Proof'}`}
                      />
                      <span className="absolute left-1/2 -translate-x-1/2 -top-8 scale-0 transition-all rounded bg-gray-800 p-2 text-xs text-white group-hover:scale-100 whitespace-nowrap">
                        {storedId.ageProof && storedId.idOwnershipProof 
                          ? 'Age & ID Ownership Proofs' 
                          : storedId.ageProof 
                            ? 'Age Proof' 
                            : 'ID Ownership Proof'}
                      </span>
                    </div>
                  )}
                </h3>
                <p className="text-sm text-blue-200">
                  Created: {new Date(storedId.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
                {(storedId.ageProof || storedId.idOwnershipProof) && (
                  <p className="text-xs text-green-300 mt-1">
                    {storedId.ageProof && storedId.idOwnershipProof 
                      ? 'Age & ID Ownership Proofs Available' 
                      : storedId.ageProof 
                        ? 'Age Proof Available' 
                        : 'ID Ownership Proof Available'}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onView(storedId)}
                  className="p-2 text-blue-400 hover:text-blue-300 transition-colors"
                  title="View ID"
                >
                  <Eye className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleDelete(storedId.randomId)}
                  className="p-2 text-red-400 hover:text-red-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Delete ID"
                  disabled={deletingId === storedId.randomId}
                >
                  {deletingId === storedId.randomId ? (
                    <Loader className="w-5 h-5 animate-spin" />
                  ) : (
                    <Trash2 className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}
    </div>
  );
};