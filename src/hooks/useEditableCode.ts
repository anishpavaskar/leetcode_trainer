import { useCallback, useState } from 'react';

interface UseEditableCodeOptions {
  starterCode: string;
  resetKey: string | number;
}

export function useEditableCode({ starterCode, resetKey }: UseEditableCodeOptions) {
  const [draft, setDraft] = useState<{ resetKey: string | number; code: string | null }>({
    resetKey,
    code: null,
  });

  const code = draft.resetKey === resetKey ? (draft.code ?? starterCode) : starterCode;

  const updateCode = useCallback((newCode: string) => {
    setDraft({ resetKey, code: newCode });
  }, [resetKey]);

  return { code, updateCode };
}
