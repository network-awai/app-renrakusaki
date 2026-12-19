// User ontology for network-awai/app-renrakusaki (Contacts): user contact data only.
// Declared once in user-model.mts; repository-management types live in repo-meta.mts.
import { emitUserOntology } from "./oac-maker.mts";
import { USER_MODEL } from "./user-model.mts";

export const handles = emitUserOntology(USER_MODEL);
