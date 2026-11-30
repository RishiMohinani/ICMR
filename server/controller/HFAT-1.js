import { HFAT1 } from "../Database/HFAT-1.js";
import { makeFormController } from "../utils/saveForm.js";

export const HFAT1Controller = makeFormController({
  Model: HFAT1,
  name: "HFAT-1",
  keyField: "A3",
  tables: ["table1", "table2", "table3", "table4"],
});
