import { WorkloadForm } from "@/components/WorkloadForm";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <h1 className="text-3xl font-bold">TokenTrim</h1>
      <p>Describe your LLM workload and see what you could save.</p>
      <WorkloadForm />
    </main>
  );
}