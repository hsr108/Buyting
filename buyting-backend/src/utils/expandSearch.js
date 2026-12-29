import natural from "natural";
import { synonyms } from "../constants/searchSynonyms.js";
import { searchWords } from "../constants/searchWords.js";

const spelling = new natural.Spellcheck(searchWords);

// "brthday" becomes ["brthday", ...]: every word, corrected, with its synonyms.
export const expandSearch = (text) => {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean).flatMap((word) => {
        const correct = spelling.getCorrections(word, 1)[0] ?? word;
        return [correct, ...(Object.hasOwn(synonyms, correct) ? synonyms[correct] : [])];
    });
    return [...new Set(words)];
};
