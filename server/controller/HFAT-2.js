import { HFAT2 } from "../Database/HFAT-2.js";
import { makeFormController } from "../utils/saveForm.js";

export const HFAT2Controller = makeFormController({
  Model: HFAT2,
  name: "HFAT-2",
  keyField: "H2A2",
  tables: ["table1", "table2", "table3", "table4"],
});
