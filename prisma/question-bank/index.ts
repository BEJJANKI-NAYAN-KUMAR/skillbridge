import { McqSeed, CodingSeed } from "./types";
import { programmingMcqs, programmingCodings } from "./programming";
import { webDevMcqs, webDevCodings } from "./web-development";
import { dsaMcqs, dsaCodings } from "./dsa";
import { dbmsMcqs, dbmsCodings } from "./dbms-sql";
import { aiMcqs, aiCodings } from "./artificial-intelligence";
import { mlMcqs, mlCodings } from "./machine-learning";
import { dsMcqs, dsCodings } from "./data-science";
import { cyberMcqs, cyberCodings } from "./cybersecurity";
import { cloudMcqs, cloudCodings } from "./cloud-computing";
import { osMcqs, osCodings } from "./operating-systems";
import { netMcqs, netCodings } from "./computer-networks";

export const ALL_MCQS: McqSeed[] = [
  ...programmingMcqs,
  ...webDevMcqs,
  ...dsaMcqs,
  ...dbmsMcqs,
  ...aiMcqs,
  ...mlMcqs,
  ...dsMcqs,
  ...cyberMcqs,
  ...cloudMcqs,
  ...osMcqs,
  ...netMcqs,
];

export const ALL_CODINGS: CodingSeed[] = [
  ...programmingCodings,
  ...webDevCodings,
  ...dsaCodings,
  ...dbmsCodings,
  ...aiCodings,
  ...mlCodings,
  ...dsCodings,
  ...cyberCodings,
  ...cloudCodings,
  ...osCodings,
  ...netCodings,
];
