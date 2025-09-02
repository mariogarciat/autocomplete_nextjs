'use client';

import { useState, useEffect, useRef, useLayoutEffect } from 'react';
import type { KeyboardEvent, ChangeEvent } from 'react';

interface AutocompleteResponse {
  results: string[];
  query: string;
  totalWords?: number;
}

interface AutocompleteInputProps {
  placeholder?: string;
}

const AutocompleteInput: React.FC<AutocompleteInputProps> = ({
  placeholder = "Start typing to search..."
}) => {
  const [inputValue, setInputValue] = useState<string>('');
  const [results, setResults] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showResults, setShowResults] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (inputValue.trim().length > 0) {
        fetchAutocomplete(inputValue);
      } else {
        setResults([]);
        setShowResults(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [inputValue]);

  // Scroll selected item into view when navigating with keys
  // Use layout effect for smoother scroll sync after DOM updates
  useLayoutEffect(() => {
    if (showResults && resultsRef.current && selectedIndex >= 0) {
      const selectedItem = resultsRef.current.querySelector(`#autocomplete-item-${selectedIndex}`);
      if (selectedItem) {
        selectedItem.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex, showResults, results]);

  const fetchAutocomplete = async (query: string): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await fetch(`/query?q=${encodeURIComponent(query)}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch autocomplete results');
      }
      
      const data: AutocompleteResponse = await response.json();
      setResults(data.results || []);
      setShowResults(data.results.length > 0);
      setSelectedIndex(-1);
    } catch (error) {
      console.error('Error fetching autocomplete:', error);
      setResults([]);
      setShowResults(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setInputValue(e.target.value);
  };

  const handleResultClick = (result: string): void => {
    console.log('Selected result:', result);
    setInputValue('');
    setShowResults(false);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (!showResults || results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < results.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : results.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < results.length) {
          handleResultClick(results[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowResults(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleInputFocus = (): void => {
    if (results.length > 0) {
      setShowResults(true);
    }
  };

  const handleInputBlur = (): void => {
    setTimeout(() => {
      setShowResults(false);
      setSelectedIndex(-1);
    }, 150);
  };

  return (
    <div
      className="flex flex-col items-center w-full max-w-md mx-auto font-sans"
      role="combobox"
      aria-haspopup="listbox"
      aria-controls="autocomplete-listbox"
      aria-expanded={showResults}
    >
      <label htmlFor="autocomplete-input" className="sr-only">
        Search dictionary
      </label>
      <div className="relative w-full">
        <input
          id="autocomplete-input"
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          placeholder={placeholder}
          className="w-full p-3 text-lg border-2 border-blue-700 rounded-md bg-blue-100 text-blue-900 outline-none transition-colors focus:border-blue-900 focus:bg-white pr-10"
          autoComplete="off"
          aria-autocomplete="list"
          aria-controls="autocomplete-listbox"
          aria-activedescendant={selectedIndex >= 0 ? `autocomplete-item-${selectedIndex}` : undefined}
        />
        {inputValue && (
          <button
            type="button"
            aria-label="Clear input"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-blue-200 hover:bg-blue-300 text-blue-700 focus:outline-none"
            onClick={() => {
              setInputValue('');
              setResults([]);
              setShowResults(false);
              setSelectedIndex(-1);
              inputRef.current?.focus();
            }}
          >
            {/* Simple SVG X icon */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path fillRule="evenodd" d="M10 8.586l4.95-4.95a1 1 0 111.414 1.414L11.414 10l4.95 4.95a1 1 0 01-1.414 1.414L10 11.414l-4.95 4.95a1 1 0 01-1.414-1.414L8.586 10l-4.95-4.95A1 1 0 115.05 3.636L10 8.586z" clipRule="evenodd" />
            </svg>
          </button>
        )}
      </div>
      {isLoading && (
        <div className="mt-2 text-blue-700 text-base" role="status" aria-live="polite">Searching...</div>
      )}
      {!isLoading && showResults && results.length > 0 && (
        <ul
          ref={resultsRef}
          className="w-full mt-2 bg-white border border-blue-700 rounded-md shadow max-h-52 overflow-y-auto"
          id="autocomplete-listbox"
          role="listbox"
        >
          {results.map((result: string, index: number) => (
            <li
              id={`autocomplete-item-${index}`}
              key={`${result}-${index}`}
              className={`px-4 py-3 cursor-pointer transition-colors
                ${index === selectedIndex ? 'bg-blue-200 text-blue-900' : 'text-blue-900 bg-white'}
                hover:bg-blue-200 focus:bg-blue-200`}
              onClick={() => handleResultClick(result)}
              role="option"
              aria-selected={index === selectedIndex}
              tabIndex={-1}
            >
              {result}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AutocompleteInput;