// True when the column contains one of the words in $1. The words must be in small letters.
export const containsAny = (column) =>
    `EXISTS (SELECT 1 FROM unnest($1::text[]) AS word WHERE strpos(lower(${column}), word) > 0)`;
