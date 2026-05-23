
'use client';

import * as React from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function FirebaseErrorListener() {
  const [error, setError] = React.useState<FirestorePermissionError | null>(null);

  React.useEffect(() => {
    const handlePermissionError = (err: any) => {
      if (err instanceof FirestorePermissionError) {
        setError(err);
      } else if (err.message?.includes('permissions')) {
        // Fallback for standard Firebase errors
        setError(new FirestorePermissionError({
          path: 'Check Firebase Console',
          operation: 'write'
        }));
      }
    };

    errorEmitter.on('permission-error', handlePermissionError);
    return () => {
      errorEmitter.off('permission-error', handlePermissionError);
    };
  }, []);

  if (!error) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] max-w-md animate-in slide-in-from-bottom-5">
      <Alert variant="destructive" className="bg-red-600 text-white border-none shadow-2xl">
        <AlertCircle className="h-5 w-5 text-white" />
        <div className="flex-1">
          <AlertTitle className="font-bold text-lg">Firebase Connection Error</AlertTitle>
          <AlertDescription className="mt-2 text-sm opacity-90 font-mono bg-black/20 p-2 rounded">
            {error.message}
          </AlertDescription>
          <div className="mt-4 flex justify-end">
            <Button 
              size="sm" 
              variant="outline" 
              className="text-white border-white hover:bg-white/20"
              onClick={() => setError(null)}
            >
              <X className="w-4 h-4 mr-2" /> Close Error
            </Button>
          </div>
        </div>
      </Alert>
    </div>
  );
}
