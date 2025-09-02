'use client'
import AutocompleteInput from "./components/AutocompleteInput";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-blue-700 text-blue-900 font-sans">
      <main className="max-w-xl mx-auto p-8 bg-white rounded-2xl shadow-lg">
        <h1 className="text-3xl font-bold text-blue-700 mb-6 text-center">Dictionary Autocomplete</h1>
        <AutocompleteInput 
          placeholder="Start typing to search..."
        />
        <p className="mt-6 text-base text-blue-600 text-center">
          <span aria-label="instructions">
            Type to search &bull; Use <kbd className="bg-blue-100 border border-blue-700 rounded px-2 py-1">↑</kbd> <kbd className="bg-blue-100 border border-blue-700 rounded px-2 py-1">↓</kbd> to navigate &bull; Press <kbd className="bg-blue-100 border border-blue-700 rounded px-2 py-1">Enter</kbd> or click to select
          </span>
        </p>
      </main>
    </div>
  );
}
