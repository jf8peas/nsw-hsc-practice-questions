// PUBLIC — which concept each question tests (spec 002). Keyed by concept slug; the values are
// question numbers within this unit ("m" = multiple choice, "s" = short answer). A question has
// exactly one concept, and a repeated or missing question fails `npm run validate`. This unit's
// ids are three digits, so entries look like "m001", never "m01".

import { defineTags } from "../../concept-helpers";
import { concepts } from "./concepts";

const TAGS: Record<string, string[]> = {
  // --- The motor effect ---
  "motor-effect-force": ["m007", "s007", "s009", "s018"],
  "motor-effect-direction": ["m003", "s008"],
  "motor-effect-angle": ["m002", "m008", "m009", "m010"],
  "conductor-forces": ["m001", "m004", "s002", "s004", "s005", "s006"],
  "motor-effect-investigation": ["m005", "m006", "s001", "s003", "s010", "s011"],
  "parallel-wires-force": ["m012", "m014", "m015", "m017", "m019", "s015"],
  "parallel-wires-direction": ["m016", "m018", "s017", "s019", "s020"],
  "parallel-wires-net-force": ["m011", "m013", "m020", "s012", "s013", "s014", "s016"],

  // --- Charged particles in electric and magnetic fields ---
  "uniform-electric-field": ["m022", "m023", "m025"],
  "electric-work-energy": ["m021", "m026", "m027", "m028", "m029", "m030", "s022", "s028", "s029"],
  "electric-force-acceleration": ["m024", "m034", "s023"],
  "oil-drop": ["m031", "m032", "s021", "s024", "s025", "s026", "s027"],
  "electric-field-trajectories": ["m033", "m035", "m036", "m037", "s030", "s031", "s032", "s034", "s035", "s036", "s037"],
  "magnetic-force-charge": ["m043", "m044", "m045", "s040"],
  "magnetic-force-charge-direction": ["m038", "m040", "m041", "m042", "s039"],
  "magnetic-circular-motion": ["m039", "m047", "m048", "m049", "m052", "m054", "m056", "s038", "s042", "s044", "s046", "s047", "s051", "s052", "s053", "s055"],
  "magnetic-helix": ["m046", "s041", "s043", "s054"],
  "crossed-fields": ["m050", "m055", "s049", "s050", "s056"],
  "compare-fields": ["m051", "m053", "s033", "s045", "s048"],

  // --- Electromagnetic induction ---
  "magnetic-flux": ["m057", "m058", "m059", "m060", "m061"],
  "faraday-law": ["m065", "m067", "m070", "m071", "m073", "m077", "m082", "m084", "s057", "s062", "s063", "s066", "s068", "s070"],
  "emf-from-flux-graphs": ["m066", "m068", "m069", "m074", "m076", "m079", "m089"],
  "motional-emf": ["m063", "m064", "m075", "m080", "m083", "m085", "m086", "s064"],
  "rotating-coil-emf": ["m072", "s061", "s069", "s072"],
  "lenz-law-direction": ["m062", "m078", "m081", "m088", "s058", "s059", "s060", "s065", "s071"],
  "lenz-law-energy": ["s067", "s074", "s078"],
  "coil-induction": ["m087", "m090", "m091", "m092", "m093", "s073", "s075", "s076", "s077"],
  "transformer-ratios": ["m094", "m095", "m098", "m099", "m100", "m101", "m104", "m106", "m110", "s080", "s081"],
  "transformer-changing-flux": ["m105", "m111", "m112", "s079", "s086"],
  "transformer-efficiency": ["m096", "m097", "m102", "m103", "m107", "m108", "m109", "s082", "s083", "s084", "s085", "s087", "s088", "s089", "s090", "s091"],
  "power-transmission": ["m113", "m114", "m115", "m116", "m117", "m118", "s092", "s093", "s094", "s095", "s096", "s097", "s098", "s099", "s100", "s101", "s102", "s103", "s104"],

  // --- Applications of the motor effect ---
  "motor-torque": ["m119", "m123", "m125", "m126", "m127", "m133", "m134", "m136", "m137", "m138", "s105", "s107", "s108", "s109", "s110", "s112", "s113", "s114", "s115", "s120"],
  "force-vs-torque": ["m121", "m128", "m129", "m130", "m131", "m132", "m135"],
  "dc-motor-commutator": ["m120", "m122", "m167", "s106", "s111", "s117", "s118", "s119"],
  "back-emf": ["m139", "m140", "m141", "m142", "m143", "m144", "m145", "m146", "m147", "m148", "m149", "s116", "s121", "s122", "s123", "s124", "s126", "s127", "s128", "s129", "s131"],
  "generator-output": ["m124", "m154", "m156", "m157", "m160", "m164", "m165", "m166", "m168", "s125", "s148", "s150"],
  "ac-dc-generators": ["m150", "m152", "m153", "m158", "m161", "m162", "m170", "s134", "s137", "s138", "s139", "s140"],
  "compare-motors-generators": ["s130", "s133", "s141", "s146"],
  "ac-induction-motor": ["m151", "m155", "m159", "m163", "m169", "s132", "s135", "s136", "s142", "s143", "s144", "s145", "s147", "s149"],
  "magnetic-braking": ["m171", "m172", "m173", "m174", "m175", "m176", "m177", "m178", "m179", "m180", "s151", "s152", "s153", "s154", "s155", "s156", "s157", "s158", "s159"],
};

/** { questionId -> conceptId }. */
export const conceptOfQuestionId: Record<string, string> = defineTags("y12-physics-electromagnetism", concepts, TAGS);
