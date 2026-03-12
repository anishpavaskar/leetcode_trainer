const JUDGE0_URL = "https://ce.judge0.com";
const CPP_LANGUAGE_ID = 54; // C++ (GCC 9.2.0)

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  compile_output: string;
  status: { id: number; description: string };
  time: string;
  memory: number;
}

const JUDGE0_TIMEOUT_MS = 30_000; // 30 second timeout
const JUDGE0_RETRIES = 1;

export async function executeCode(sourceCode: string, stdin: string = ""): Promise<ExecutionResult> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= JUDGE0_RETRIES; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), JUDGE0_TIMEOUT_MS);

    try {
      const resp = await fetch(`${JUDGE0_URL}/submissions?base64_encoded=true&wait=true`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_code: btoa(unescape(encodeURIComponent(sourceCode))),
          language_id: CPP_LANGUAGE_ID,
          stdin: btoa(stdin),
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!resp.ok) {
        throw new Error(`Judge0 returned ${resp.status}`);
      }

      const result = await resp.json();
      return {
        stdout: result.stdout ? decodeURIComponent(escape(atob(result.stdout))) : "",
        stderr: result.stderr ? decodeURIComponent(escape(atob(result.stderr))) : "",
        compile_output: result.compile_output ? decodeURIComponent(escape(atob(result.compile_output))) : "",
        status: result.status,
        time: result.time,
        memory: result.memory,
      };
    } catch (err) {
      clearTimeout(timeoutId);
      if (err instanceof DOMException && err.name === 'AbortError') {
        lastError = new Error('Code execution timed out (30s). Try simplifying your solution.');
      } else {
        lastError = err instanceof Error ? err : new Error(String(err));
      }
      if (attempt < JUDGE0_RETRIES) {
        await new Promise(r => setTimeout(r, 1000));
      }
    }
  }

  throw lastError!;
}

/** Build a Compiler Explorer URL with code pre-filled */
export function buildGodboltUrl(sourceCode: string): string {
  const encoded = encodeURIComponent(sourceCode);
  return `https://godbolt.org/#g:!((g:!((g:!((h:codeEditor,i:(filename:'1',fontScale:14,fontUsePx:'0',j:1,lang:c%2B%2B,selection:(endColumn:1,endLineNumber:1,positionColumn:1,positionLineNumber:1,selectionStartColumn:1,selectionStartLineNumber:1,startColumn:1,startLineNumber:1),source:'${encoded}'),l:'5',n:'0',o:'C%2B%2B+source+%231',t:'0')),header:(),k:50,l:'4',m:50,n:'0',o:'',s:0,t:'0')),l:'2',n:'0',o:'',t:'0')),version:4)`;
}
