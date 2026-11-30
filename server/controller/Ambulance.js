import { AMBULANCE } from "../Database/Ambulance.js";
import { makeFormController } from "../utils/saveForm.js";

export const AMBULANCEController = makeFormController({
  Model: AMBULANCE,
  name: "AMBULANCE",
  keyField: "AMB1",
  tables: ["table1", "table2"],
  // Links this ambulance form to the facility form submitted just before it.
  extra: (req) => ({ formUniqueCode: typeof req.body?.uniqueCode === "string" ? req.body.uniqueCode : undefined }),
});
