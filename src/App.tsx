import { Route, Routes } from "react-router";
import { ThemeToggle } from "@/components/theme-toggle";

function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex h-16 items-center justify-between border-b border-border px-6">
        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Kathavaani
        </span>
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-6">
        <div className="max-w-md space-y-2 text-center">
          <h1 className="font-sans text-2xl font-bold tracking-tighter">Kathavaani</h1>
          <p className="text-sm text-muted-foreground">Workspace ready.</p>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="*" element={<HomePage />} />
    </Routes>
  );
}

export default App;
