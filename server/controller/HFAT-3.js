import { HFAT3 } from "../Database/HFAT-3.js";
import { makeFormController } from "../utils/saveForm.js";

export const HFAT3Controller = makeFormController({
  Model: HFAT3,
  name: "HFAT-3",
  keyField: "H3A2",
  tables: ["table1", "table2", "table3", "table4"],
});
