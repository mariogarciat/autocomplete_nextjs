import fs from 'fs';
import path from 'path';

let dictionary: string[] | null = null;

export const loadDictionary = (): string[] => {
  if (dictionary === null) {
    try {
      const filePath = path.join(process.cwd(), 'src/wordlist.txt');
      const fileContent = fs.readFileSync(filePath, 'utf8');
      
      dictionary = fileContent
        .split('\n')
        .map((word: string) => word.trim())
        .filter((word: string) => word.length > 0)
        .map((word: string) => word.toLowerCase());
      
      console.log(`Loaded ${dictionary.length} words from wordlist.txt`);
    } catch (error) {
      console.error('Error loading wordlist.txt:', error);
      dictionary = [];
    }
  }
  return dictionary;
};
