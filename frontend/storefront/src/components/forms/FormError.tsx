import type { ApiProblem } from "@/lib/api/types";

export function FormError({ problem }: { problem: ApiProblem | null }) {
  if (!problem) {
    return null;
  }

  const fieldMessages = Object.values(problem.fieldErrors).flat();

  return (
    <div
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
    >
      <p>{problem.detail || problem.title}</p>
      {fieldMessages.length > 0 ? (
        <ul className="mt-1 list-disc pl-5">
          {fieldMessages.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function FieldError({ messages }: { messages?: string[] }) {
  if (!messages || messages.length === 0) {
    return null;
  }
  return <p className="text-xs text-red-700">{messages[0]}</p>;
}
