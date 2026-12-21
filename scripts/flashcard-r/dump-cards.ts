// Writes the R code flashcards as JSON for run-cards.R (see that file).
import { FLASHCARDS } from "../../app/lib/flashcardData";
const cards = FLASHCARDS.filter(c => c.kind === "r" && c.code).map(c => ({ id: c.id, front: c.front, code: c.back }));
process.stdout.write(JSON.stringify(cards, null, 1));
