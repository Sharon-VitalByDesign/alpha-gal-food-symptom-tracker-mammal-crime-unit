const { useEffect, useMemo, useState } = React;

type FoodTag =
  | "Beef"
  | "Pork"
  | "Lamb"
  | "Venison"
  | "Dairy"
  | "Egg"
  | "Chicken"
  | "Turkey"
  | "Fish"
  | "Shellfish"
  | "Vegetable"
  | "Fruit"
  | "Grain/Starch"
  | "Potato"
  | "Rice"
  | "Legume"
  | "Tofu"
  | "Imitation Meat"
  | "Nuts/Seeds"
  | "Processed Snack"
  | "Sweet/Dessert"
  | "Alcohol"
  | "Unknown";
type FatLevel = "Lean" | "Low" | "Medium" | "Moderate" | "High" | "Very High" | "Unknown";
type HiddenFatLevel = "lean" | "moderate" | "high" | "very-high" | "unknown";
type AlphaGalRiskLevel = "none" | "possible" | "elevated" | "high";
type DairySubtype = "Milk" | "Butter" | "Hard cheese" | "Soft cheese" | "Shredded cheese" | "Sour cream" | "Yogurt" | "Ice cream" | "Cream" | "Other dairy";
type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snack" | "Late-Night Snack";
type SymptomType =
  | "Hives"
  | "Itching"
  | "Facial itching"
  | "Eyelid itching"
  | "Scalp itching"
  | "Ear/throat itching"
  | "Reflux"
  | "Bloating"
  | "Gas pressure"
  | "Cramping"
  | "Nausea"
  | "Diarrhea"
  | "Appetite loss"
  | "Early satiety"
  | "Other";
type BodyLocation =
  | "Waistband"
  | "Bra line"
  | "Underwear elastic"
  | "Back"
  | "Side/flank"
  | "Stomach"
  | "Outer thighs"
  | "Behind knees"
  | "Face"
  | "Eyelids"
  | "Scalp"
  | "Ear/throat"
  | "Generalized";
type MedicationName = "Benadryl" | "Xyzal" | "Zyrtec" | "Allegra" | "Other";

type FoodComponent = {
  id: string;
  tag: FoodTag;
  item: string;
  amount: string;
  fatLevel: FatLevel;
  dairySubtype?: DairySubtype;
};
type FoodEntry = {
  id: string;
  dateTime: string;
  foodName: string;
  tags: FoodTag[];
  components: FoodComponent[];
  overallPortion: string;
  mealType: MealType;
  notes: string;
};
type HiddenFoodAttributes = {
  containsMammalianTissue: boolean;
  containsDairy: boolean;
  containsGelatin: boolean;
  containsEgg: boolean;
  containsPoultry: boolean;
  containsSeafood: boolean;
  containsPlantFood: boolean;
  containsAlcohol: boolean;
  containsProcessedFood: boolean;
  mammalDerivedIngredient: boolean;
  fatLevel: HiddenFatLevel;
  alphaGalRiskLevel: AlphaGalRiskLevel;
  mammalExposureScore: number;
};
type HivesDetails = {
  locationsAffected: BodyLocation[];
  raisedWelts: boolean;
  migrating: boolean;
  pressureRelated: boolean;
  itchSeverity: number;
};
type GiDetails = {
  refluxSeverity: number;
  bloatingSeverity: number;
  gasPressureSeverity: number;
  appetiteLevel: number;
  foodAversion: boolean;
  earlySatiety: boolean;
};
type AllergyWarningDetails = {
  lipSwelling: boolean;
  tongueSwelling: boolean;
  throatTightness: boolean;
  troubleBreathing: boolean;
};
type SymptomEntry = {
  id: string;
  dateTime: string;
  symptomTypes: SymptomType[];
  severity: number;
  symptomSeverities: Partial<Record<SymptomType, number>>;
  locations: BodyLocation[];
  hivesDetails?: HivesDetails;
  giDetails?: GiDetails;
  allergyDetails?: AllergyWarningDetails;
  photo?: string;
  notes: string;
};
type MedicationEntry = {
  id: string;
  dateTime: string;
  medication: MedicationName;
  dose: string;
  effectiveness: number;
  notes: string;
};
type AppData = {
  dramaticMode: boolean;
  foods: FoodEntry[];
  symptoms: SymptomEntry[];
  medications: MedicationEntry[];
};

const FOOD_TAGS: FoodTag[] = ["Beef", "Pork", "Lamb", "Venison", "Dairy", "Egg", "Chicken", "Turkey", "Fish", "Shellfish", "Vegetable", "Fruit", "Grain/Starch", "Potato", "Rice", "Legume", "Tofu", "Imitation Meat", "Nuts/Seeds", "Processed Snack", "Sweet/Dessert", "Alcohol", "Unknown"];
const DAIRY_SUBTYPES: DairySubtype[] = ["Milk", "Butter", "Hard cheese", "Soft cheese", "Shredded cheese", "Sour cream", "Yogurt", "Ice cream", "Cream", "Other dairy"];
const FAT_LEVELS: FatLevel[] = ["Unknown", "Lean", "Moderate", "High", "Very High"];
const MEAL_TYPES: MealType[] = ["Breakfast", "Lunch", "Dinner", "Snack", "Late-Night Snack"];
const SYMPTOM_TYPES: SymptomType[] = ["Hives", "Itching", "Facial itching", "Eyelid itching", "Scalp itching", "Ear/throat itching", "Reflux", "Bloating", "Gas pressure", "Cramping", "Nausea", "Diarrhea", "Appetite loss", "Early satiety", "Other"];
const BODY_LOCATIONS: BodyLocation[] = ["Waistband", "Bra line", "Underwear elastic", "Back", "Side/flank", "Stomach", "Outer thighs", "Behind knees", "Face", "Eyelids", "Scalp", "Ear/throat", "Generalized"];
const MEDICATIONS: MedicationName[] = ["Benadryl", "Xyzal", "Zyrtec", "Allegra", "Other"];
const MAMMALIAN = new Set<FoodTag>(["Beef", "Pork", "Lamb", "Venison"]);
const GI_SYMPTOMS = new Set<SymptomType>(["Reflux", "Bloating", "Gas pressure", "Cramping", "Nausea", "Diarrhea", "Appetite loss", "Early satiety"]);
const FACE_THROAT_SYMPTOMS = new Set<SymptomType>(["Facial itching", "Eyelid itching", "Ear/throat itching"]);
const STORAGE_KEY = "mammal-crime-tracker-v3";
const OLD_STORAGE_KEY = "mammal-crime-tracker-v1";

const TAG_META: Record<FoodTag, { icon: string; label: string; dramatic: string; tone: BadgeTone }> = {
  Beef: { icon: "🐄", label: "Beef", dramatic: "Appeals Pending", tone: "mammal" },
  Pork: { icon: "🐖", label: "Pork", dramatic: "Repeat Offender", tone: "mammal" },
  Lamb: { icon: "🐑", label: "Lamb", dramatic: "Quiet Suspect", tone: "mammal" },
  Venison: { icon: "🦌", label: "Venison", dramatic: "Forest Alibi", tone: "mammal" },
  Dairy: { icon: "🧀", label: "Dairy", dramatic: "String Cheese, Esq.", tone: "dairy" },
  Egg: { icon: "🥚", label: "Egg", dramatic: "Model Citizen", tone: "neutral" },
  Chicken: { icon: "🐔", label: "Chicken", dramatic: "Cooperative Witness", tone: "neutral" },
  Turkey: { icon: "🦃", label: "Turkey", dramatic: "Holiday Witness", tone: "neutral" },
  Fish: { icon: "🐟", label: "Fish", dramatic: "Beloved Citizen", tone: "neutral" },
  Shellfish: { icon: "🦐", label: "Shellfish", dramatic: "Shell Corporation", tone: "neutral" },
  Vegetable: { icon: "🥦", label: "Vegetable", dramatic: "Innocent Bystander", tone: "plant" },
  Fruit: { icon: "🍎", label: "Fruit", dramatic: "Sweet Witness", tone: "plant" },
  "Grain/Starch": { icon: "🍞", label: "Grain/Starch", dramatic: "Carb Accomplice", tone: "grain" },
  Potato: { icon: "🥔", label: "Potato", dramatic: "Spud Witness", tone: "grain" },
  Rice: { icon: "🍚", label: "Rice", dramatic: "Plain-Clothes Carb", tone: "grain" },
  Legume: { icon: "🫘", label: "Legume", dramatic: "Bean Informant", tone: "plant" },
  Tofu: { icon: "◻️", label: "Tofu", dramatic: "Soy Alibi", tone: "plant" },
  "Imitation Meat": { icon: "🍔", label: "Imitation Meat", dramatic: "Fake Mustache", tone: "plant" },
  "Nuts/Seeds": { icon: "🥜", label: "Nuts/Seeds", dramatic: "Crunch Counsel", tone: "neutral" },
  "Processed Snack": { icon: "🍿", label: "Processed Snack", dramatic: "Suspicious Crunch", tone: "fat" },
  "Sweet/Dessert": { icon: "🍰", label: "Sweet/Dessert", dramatic: "Sugar Motive", tone: "fat" },
  Alcohol: { icon: "🍷", label: "Alcohol", dramatic: "Questionable Alibi", tone: "pressure" },
  Unknown: { icon: "❓", label: "Unknown", dramatic: "Mystery Substance", tone: "neutral" },
};

const KEYWORDS: { tag: FoodTag; words: string[]; alternative?: FoodTag }[] = [
  { tag: "Dairy", words: ["butter", "milk", "cheese", "sour cream", "yogurt", "cream", "ice cream"] },
  { tag: "Pork", words: ["bacon", "pork", "ham", "pepperoni", "sausage"] },
  { tag: "Beef", words: ["steak", "beef", "burger", "ground beef"] },
  { tag: "Grain/Starch", words: ["tortilla", "bread", "rice", "pasta", "chex", "chips", "crackers"], alternative: "Processed Snack" },
  { tag: "Tofu", words: ["tofu", "bean curd"] },
  { tag: "Imitation Meat", words: ["impossible", "beyond burger", "plant burger", "veggie burger", "fake meat", "imitation meat"] },
];

const COMPONENT_SUGGESTIONS: Record<FoodTag, string[]> = {
  Beef: ["ground beef", "steak", "burger patty", "beef brisket", "short rib", "beef broth", "meatballs"],
  Pork: ["bacon", "pork belly", "ham", "pepperoni", "sausage", "prosciutto", "pork chop"],
  Lamb: ["lamb chop", "ground lamb", "lamb gyro", "lamb stew"],
  Venison: ["venison steak", "ground venison", "venison sausage"],
  Dairy: ["butter", "milk", "hard cheese", "soft cheese", "shredded cheese", "sour cream", "yogurt", "ice cream", "cream", "string cheese"],
  Egg: ["scrambled egg", "fried egg", "hard-boiled egg", "omelet"],
  Chicken: ["chicken breast", "chicken thigh", "chicken broth", "grilled chicken"],
  Turkey: ["turkey breast", "ground turkey", "turkey bacon"],
  Fish: ["salmon", "tuna", "cod", "sardines"],
  Shellfish: ["shrimp", "crab", "lobster", "scallops"],
  Vegetable: ["lettuce", "salsa", "asparagus", "broccoli", "guac", "onion", "tomato"],
  Fruit: ["apple", "banana", "berries", "orange"],
  "Grain/Starch": ["tortilla", "bread", "pasta", "Chex", "crackers", "chips", "pizza crust"],
  Potato: ["fries", "baked potato", "potato chips", "hash browns"],
  Rice: ["white rice", "brown rice", "rice noodles", "rice crackers"],
  Legume: ["beans", "lentils", "chickpeas", "peas"],
  Tofu: ["firm tofu", "silken tofu", "tofu scramble", "fried tofu"],
  "Imitation Meat": ["Impossible Burger", "Beyond Burger", "plant-based sausage", "veggie burger", "imitation chicken"],
  "Nuts/Seeds": ["peanuts", "almonds", "cashews", "chia seeds", "sesame"],
  "Processed Snack": ["Chex Mix", "chips", "crackers", "pretzels", "popcorn"],
  "Sweet/Dessert": ["cake", "cookies", "ice cream", "chocolate", "candy"],
  Alcohol: ["wine", "beer", "cocktail", "liquor"],
  Unknown: ["unknown ingredient"],
};

const MAIN_FOOD_SUGGESTIONS = ["two tacos", "eggs cooked in butter", "Chex Mix", "pork belly", "pepperoni pizza", "steak", "burger", "Impossible Burger", "tofu stir fry", "string cheese", "bacon", "asparagus"];

type FoodRule = {
  patterns: string[];
  fatLevel?: HiddenFatLevel;
  mammalExposureScore?: number;
  attrs?: Partial<Omit<HiddenFoodAttributes, "fatLevel" | "alphaGalRiskLevel" | "mammalExposureScore" | "mammalDerivedIngredient">>;
};

const FOOD_RULES: FoodRule[] = [
  { patterns: ["pork belly"], fatLevel: "very-high", mammalExposureScore: 10, attrs: { containsMammalianTissue: true } },
  { patterns: ["ribeye"], fatLevel: "high", mammalExposureScore: 8, attrs: { containsMammalianTissue: true } },
  { patterns: ["bacon"], fatLevel: "high", mammalExposureScore: 7, attrs: { containsMammalianTissue: true, containsProcessedFood: true } },
  { patterns: ["ground beef", "burger patty", "meatballs"], fatLevel: "high", mammalExposureScore: 5, attrs: { containsMammalianTissue: true, containsProcessedFood: true } },
  { patterns: ["pork chop"], fatLevel: "moderate", mammalExposureScore: 4, attrs: { containsMammalianTissue: true } },
  { patterns: ["pork tenderloin", "eye of round"], fatLevel: "lean", mammalExposureScore: 3, attrs: { containsMammalianTissue: true } },
  { patterns: ["sirloin", "steak"], fatLevel: "moderate", mammalExposureScore: 5, attrs: { containsMammalianTissue: true } },
  { patterns: ["pepperoni", "sausage", "ham"], fatLevel: "high", mammalExposureScore: 6, attrs: { containsMammalianTissue: true, containsProcessedFood: true } },
  { patterns: ["bison", "rabbit", "goat", "elk", "moose", "venison", "lamb"], fatLevel: "moderate", mammalExposureScore: 4, attrs: { containsMammalianTissue: true } },
  { patterns: ["butter"], fatLevel: "very-high", mammalExposureScore: 1, attrs: { containsDairy: true } },
  { patterns: ["ice cream"], fatLevel: "high", mammalExposureScore: 2, attrs: { containsDairy: true, containsProcessedFood: true } },
  { patterns: ["hard cheese", "soft cheese", "shredded cheese", "string cheese", "cheese"], fatLevel: "high", mammalExposureScore: 2, attrs: { containsDairy: true } },
  { patterns: ["sour cream", "yogurt", "milk"], fatLevel: "moderate", mammalExposureScore: 1, attrs: { containsDairy: true } },
  { patterns: ["gelatin", "marshmallow", "marshmallows", "gummies", "jell-o", "jello", "gelatin capsule"], fatLevel: "unknown", mammalExposureScore: 2, attrs: { containsGelatin: true, containsProcessedFood: true } },
  { patterns: ["egg", "omelet"], fatLevel: "moderate", mammalExposureScore: 0, attrs: { containsEgg: true } },
  { patterns: ["chicken", "turkey"], fatLevel: "lean", mammalExposureScore: 0, attrs: { containsPoultry: true } },
  { patterns: ["salmon", "tuna", "cod", "fish", "shrimp", "crab", "lobster", "scallop"], fatLevel: "lean", mammalExposureScore: 0, attrs: { containsSeafood: true } },
  { patterns: ["tofu", "beans", "lentils", "asparagus", "broccoli", "lettuce", "salsa", "guac", "vegetable", "fruit"], fatLevel: "lean", mammalExposureScore: 0, attrs: { containsPlantFood: true } },
  { patterns: ["impossible", "beyond burger", "veggie burger", "imitation"], fatLevel: "moderate", mammalExposureScore: 0, attrs: { containsPlantFood: true, containsProcessedFood: true } },
  { patterns: ["chex mix", "chips", "crackers", "pretzels", "cookies", "cake", "candy"], fatLevel: "moderate", mammalExposureScore: 0, attrs: { containsProcessedFood: true } },
  { patterns: ["wine", "beer", "cocktail", "liquor"], fatLevel: "unknown", mammalExposureScore: 0, attrs: { containsAlcohol: true } },
];

const SYMPTOM_GROUPS: { title: string; tone: BadgeTone; symptoms: { type: SymptomType; icon: string }[] }[] = [
  { title: "Skin", tone: "mammal", symptoms: [
    { type: "Hives", icon: "▦" },
    { type: "Itching", icon: "✦" },
    { type: "Facial itching", icon: "☺" },
    { type: "Eyelid itching", icon: "◐" },
    { type: "Scalp itching", icon: "≋" },
  ] },
  { title: "GI", tone: "grain", symptoms: [
    { type: "Reflux", icon: "↑" },
    { type: "Bloating", icon: "○" },
    { type: "Gas pressure", icon: "↔" },
    { type: "Cramping", icon: "⌁" },
    { type: "Nausea", icon: "◇" },
    { type: "Diarrhea", icon: "↓" },
    { type: "Appetite loss", icon: "∅" },
    { type: "Early satiety", icon: "½" },
  ] },
  { title: "Face / Throat", tone: "dairy", symptoms: [
    { type: "Ear/throat itching", icon: "!" },
  ] },
  { title: "Other", tone: "neutral", symptoms: [
    { type: "Other", icon: "?" },
  ] },
];

const blankData: AppData = {
  dramaticMode: true,
  foods: [],
  symptoms: [],
  medications: [],
};

function createSampleData(): AppData {
  return {
    dramaticMode: true,
    foods: [
      {
        id: crypto.randomUUID(),
        dateTime: "2026-01-15T18:30",
        foodName: "Demo burger plate",
        tags: ["Beef", "Dairy", "Grain/Starch", "Vegetable"],
        overallPortion: "1 plate",
        mealType: "Dinner",
        notes: "Fictional sample entry for demo purposes only.",
        components: [
          { id: crypto.randomUUID(), tag: "Beef", item: "burger patty", amount: "1 patty", fatLevel: "High" },
          { id: crypto.randomUUID(), tag: "Dairy", item: "cheddar cheese", amount: "1 slice", fatLevel: "High", dairySubtype: "Hard cheese" },
          { id: crypto.randomUUID(), tag: "Grain/Starch", item: "bun", amount: "1", fatLevel: "Moderate" },
          { id: crypto.randomUUID(), tag: "Vegetable", item: "lettuce and tomato", amount: "small serving", fatLevel: "Lean" },
        ],
      },
      {
        id: crypto.randomUUID(),
        dateTime: "2026-01-16T12:15",
        foodName: "Demo tofu bowl",
        tags: ["Tofu", "Rice", "Vegetable"],
        overallPortion: "1 bowl",
        mealType: "Lunch",
        notes: "Fictional sample entry for demo purposes only.",
        components: [
          { id: crypto.randomUUID(), tag: "Tofu", item: "firm tofu", amount: "1/2 cup", fatLevel: "Lean" },
          { id: crypto.randomUUID(), tag: "Rice", item: "brown rice", amount: "1 cup", fatLevel: "Lean" },
          { id: crypto.randomUUID(), tag: "Vegetable", item: "broccoli", amount: "1 cup", fatLevel: "Lean" },
        ],
      },
    ],
    symptoms: [
      {
        id: crypto.randomUUID(),
        dateTime: "2026-01-16T02:00",
        symptomTypes: ["Hives", "Itching"],
        severity: 5,
        symptomSeverities: { Hives: 5, Itching: 6 },
        locations: ["Waistband", "Generalized"],
        hivesDetails: { locationsAffected: ["Waistband", "Generalized"], raisedWelts: true, migrating: false, pressureRelated: true, itchSeverity: 6 },
        notes: "Fictional sample symptom for demo purposes only.",
      },
    ],
    medications: [
      {
        id: crypto.randomUUID(),
        dateTime: "2026-01-16T02:15",
        medication: "Other",
        dose: "demo dose",
        effectiveness: 4,
        notes: "Fictional sample medication entry.",
      },
    ],
  };
}

function nowLocal(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

function normalizeData(raw: any): AppData {
  if (!raw) return blankData;
  const normalizeStoredFat = (value: FatLevel | string | undefined): FatLevel => {
    if (value === "Low") return "Lean";
    if (value === "Medium") return "Moderate";
    if (value === "Lean" || value === "Moderate" || value === "High" || value === "Very High") return value;
    return "Unknown";
  };
  const foods = (raw.foods ?? []).map((food: any) => {
    const tag = (food.category === "Eggs" ? "Egg" : food.category === "Plant-based" ? "Vegetable" : food.category) as FoodTag;
    const tags = Array.isArray(food.tags) ? food.tags : [FOOD_TAGS.includes(tag) ? tag : "Unknown"];
    return {
      id: food.id ?? crypto.randomUUID(),
      dateTime: food.dateTime ?? nowLocal(),
      foodName: food.foodName ?? "",
      tags,
      overallPortion: food.overallPortion ?? food.portionSize ?? "",
      mealType: food.mealType ?? "Dinner",
      notes: food.notes ?? "",
      components: Array.isArray(food.components) && food.components.length
        ? food.components.map((component: FoodComponent) => ({ ...component, fatLevel: normalizeStoredFat(component.fatLevel) }))
        : tags.map((t: FoodTag) => ({ id: crypto.randomUUID(), tag: t, item: food.foodName ?? "", amount: food.portionSize ?? "", fatLevel: normalizeStoredFat(food.fatLevel) })),
    };
  });
  const symptoms = (raw.symptoms ?? []).map((symptom: any) => {
    const symptomTypes = Array.isArray(symptom.symptomTypes) ? symptom.symptomTypes : [symptom.symptomType ?? "Other"];
    const locations = Array.isArray(symptom.locations) ? symptom.locations : [symptom.bodyLocation === "Side" ? "Side/flank" : symptom.bodyLocation ?? "Generalized"];
    return {
      id: symptom.id ?? crypto.randomUUID(),
      dateTime: symptom.dateTime ?? nowLocal(),
      symptomTypes,
      severity: symptom.severity ?? 5,
      symptomSeverities: symptom.symptomSeverities ?? Object.fromEntries(symptomTypes.map((type: SymptomType) => [type, symptom.severity ?? 5])),
      locations,
      hivesDetails: symptom.hivesDetails ?? (symptomTypes.includes("Hives") ? { locationsAffected: locations, raisedWelts: false, migrating: false, pressureRelated: !!symptom.pressureRelated, itchSeverity: symptom.severity ?? 5 } : undefined),
      giDetails: symptom.giDetails,
      allergyDetails: symptom.allergyDetails,
      photo: symptom.photo,
      notes: symptom.notes ?? "",
    };
  });
  return { dramaticMode: raw.dramaticMode ?? true, foods, symptoms, medications: raw.medications ?? [] };
}

function sortByTime<T extends { dateTime: string }>(items: T[]) {
  return [...items].sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

function hoursBetween(start: string, end: string) {
  return (new Date(end).getTime() - new Date(start).getTime()) / 36e5;
}

function exposureRows(food: FoodEntry) {
  const components = food.components.length ? food.components : food.tags.map((tag) => ({ id: `${food.id}-${tag}`, tag, item: food.foodName, amount: food.overallPortion, fatLevel: "Unknown" as FatLevel }));
  return components.map((component) => ({
    foodId: food.id,
    foodName: food.foodName,
    dateTime: food.dateTime,
    mealType: food.mealType,
    tag: component.tag,
    item: component.item || food.foodName,
    amount: component.amount || food.overallPortion,
    fatLevel: component.fatLevel,
    dairySubtype: component.dairySubtype,
    hidden: inferHiddenAttributes(component, food),
  }));
}

function blankHiddenAttributes(): HiddenFoodAttributes {
  return {
    containsMammalianTissue: false,
    containsDairy: false,
    containsGelatin: false,
    containsEgg: false,
    containsPoultry: false,
    containsSeafood: false,
    containsPlantFood: false,
    containsAlcohol: false,
    containsProcessedFood: false,
    mammalDerivedIngredient: false,
    fatLevel: "unknown",
    alphaGalRiskLevel: "none",
    mammalExposureScore: 0,
  };
}

function normalizeFatLevel(value: FatLevel | undefined): HiddenFatLevel {
  if (value === "Lean" || value === "Low") return "lean";
  if (value === "Medium" || value === "Moderate") return "moderate";
  if (value === "High") return "high";
  if (value === "Very High") return "very-high";
  return "unknown";
}

function strongestFatLevel(...levels: HiddenFatLevel[]) {
  const rank: Record<HiddenFatLevel, number> = { unknown: 0, lean: 1, moderate: 2, high: 3, "very-high": 4 };
  return levels.reduce((best, level) => rank[level] > rank[best] ? level : best, "unknown" as HiddenFatLevel);
}

function ruleMatches(rule: FoodRule, text: string) {
  return rule.patterns.some((pattern) => text.includes(pattern));
}

function inferHiddenAttributes(component: FoodComponent, food?: FoodEntry): HiddenFoodAttributes {
  const hidden = blankHiddenAttributes();
  const text = `${food?.foodName ?? ""} ${food?.notes ?? ""} ${component.tag} ${component.item} ${component.dairySubtype ?? ""}`.toLowerCase();
  const matchingRules = FOOD_RULES.filter((rule) => ruleMatches(rule, text));
  matchingRules.forEach((rule) => {
    Object.assign(hidden, rule.attrs ?? {});
    hidden.fatLevel = strongestFatLevel(hidden.fatLevel, rule.fatLevel ?? "unknown");
    hidden.mammalExposureScore = Math.max(hidden.mammalExposureScore, rule.mammalExposureScore ?? 0);
  });

  if (["Beef", "Pork", "Lamb", "Venison"].includes(component.tag)) hidden.containsMammalianTissue = true;
  if (component.tag === "Dairy" || component.dairySubtype) hidden.containsDairy = true;
  if (component.tag === "Egg") hidden.containsEgg = true;
  if (component.tag === "Chicken" || component.tag === "Turkey") hidden.containsPoultry = true;
  if (component.tag === "Fish" || component.tag === "Shellfish") hidden.containsSeafood = true;
  if (["Vegetable", "Fruit", "Grain/Starch", "Potato", "Rice", "Legume", "Tofu", "Imitation Meat", "Nuts/Seeds"].includes(component.tag)) hidden.containsPlantFood = true;
  if (component.tag === "Alcohol") hidden.containsAlcohol = true;
  if (component.tag === "Processed Snack" || component.tag === "Sweet/Dessert" || component.tag === "Imitation Meat") hidden.containsProcessedFood = true;

  const overrideFat = normalizeFatLevel(component.fatLevel);
  if (component.dairySubtype === "Butter" || component.dairySubtype === "Cream") hidden.fatLevel = strongestFatLevel(hidden.fatLevel, "very-high");
  if (component.dairySubtype === "Ice cream" || component.dairySubtype?.includes("cheese")) hidden.fatLevel = strongestFatLevel(hidden.fatLevel, "high");
  if (component.dairySubtype === "Milk" || component.dairySubtype === "Yogurt" || component.dairySubtype === "Sour cream") hidden.fatLevel = strongestFatLevel(hidden.fatLevel, "moderate");
  if (overrideFat !== "unknown") hidden.fatLevel = overrideFat;
  if (hidden.containsMammalianTissue && hidden.mammalExposureScore === 0) hidden.mammalExposureScore = hidden.fatLevel === "very-high" ? 10 : hidden.fatLevel === "high" ? 7 : hidden.fatLevel === "moderate" ? 4 : 3;
  if ((hidden.containsDairy || hidden.containsGelatin) && hidden.mammalExposureScore === 0) hidden.mammalExposureScore = hidden.containsDairy ? 1 : 2;
  hidden.mammalDerivedIngredient = hidden.containsMammalianTissue || hidden.containsDairy || hidden.containsGelatin;
  hidden.alphaGalRiskLevel = hidden.containsMammalianTissue
    ? (hidden.fatLevel === "very-high" || hidden.fatLevel === "high" ? "high" : "elevated")
    : hidden.mammalDerivedIngredient ? "possible" : "none";
  return hidden;
}

function hashText(value: string) {
  return [...value].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 17);
}

function pickByHash<T>(items: T[], seed: number, offset = 0) {
  return items[(seed + offset) % items.length];
}

function foodCaseNote(food: FoodEntry) {
  const exposures = exposureRows(food);
  const seed = hashText(`${food.id}-${food.foodName}-${food.dateTime}-${exposures.map((item) => `${item.tag}:${item.item}:${item.amount}:${item.fatLevel}:${item.dairySubtype ?? ""}`).join("|")}`);
  const highFat = exposures.filter((item) => item.fatLevel === "High");
  const mammal = exposures.filter((item) => MAMMALIAN.has(item.tag));
  const dairy = exposures.filter((item) => item.tag === "Dairy");
  const grain = exposures.filter((item) => item.tag === "Grain/Starch" || item.tag === "Rice" || item.tag === "Potato");
  const plants = exposures.filter((item) => item.tag === "Vegetable" || item.tag === "Fruit" || item.tag === "Legume");
  const snack = exposures.find((item) => item.tag === "Processed Snack");
  const lead = mammal[0] ?? dairy[0] ?? highFat[0] ?? snack ?? exposures[0];
  const leadName = lead?.item || food.foodName;
  const amount = lead?.amount && lead.amount !== "amount not entered" ? ` ${lead.amount}` : "";
  const dairySubtypes = [...new Set(dairy.map((item) => item.dairySubtype).filter(Boolean))].join(" and ");
  const clauses: string[] = [];

  if (mammal.length && dairy.length) {
    clauses.push(pickByHash([
      `${leadName}${amount} brought backup, and dairy showed up with paperwork.`,
      `${food.foodName} has both mammal and dairy on the call sheet, which is not exactly a quiet ensemble cast.`,
      `${leadName}${amount} is sharing the plate with dairy, so the interview room just got crowded.`,
      `Mammal plus dairy is a bold little coalition for something calling itself dinner.`,
      `${food.foodName} appears to be running a joint operation between the mammal desk and the dairy desk.`,
    ], seed));
  } else if (mammal.length) {
    clauses.push(pickByHash([
      `${leadName}${amount} is not being subtle about the mammal portion of the evening.`,
      `${food.foodName} has entered the mammal docket with very little attempt at disguise.`,
      `${leadName}${amount} is giving "yes, I am the relevant mammal product" in full courtroom lighting.`,
      `Mammal exposure logged: ${leadName}${amount}, sitting there like the main character.`,
      `${leadName}${amount} is doing a suspiciously confident walk past the evidence board.`,
    ], seed));
  } else if (dairy.length) {
    clauses.push(pickByHash([
      `${leadName}${amount} entered as dairy, which means the cheese desk wants a word.`,
      `${food.foodName} is dairy-forward enough to require its own tiny deposition.`,
      `${leadName}${amount} is now on the dairy board, underlined twice but not convicted.`,
      `Dairy exposure logged: ${leadName}${amount}, arriving with a briefcase and a calcium agenda.`,
      `${leadName}${amount} claims to be innocent, which is exactly what dairy would say.`,
    ], seed));
  } else if (snack) {
    clauses.push(pickByHash([
      `${snack.item || food.foodName} has the exact energy of a snack with an unusually confident alibi.`,
      `${food.foodName} has processed-snack vibes and the crunch pattern has been documented.`,
      `${snack.item || food.foodName} is giving suspicious crunch, professionally speaking.`,
      `Processed snack logged: ${snack.item || food.foodName}, which is already acting casual under questioning.`,
      `${food.foodName} entered the room making snack noises and avoiding eye contact.`,
    ], seed));
  } else if (plants.length && exposures.length === plants.length) {
    clauses.push(pickByHash([
      `${leadName}${amount} looks wholesome, but the log is not handing out sainthood before cross-examination.`,
      `${food.foodName} appears plant-based, which is noted without immediately throwing a parade.`,
      `${leadName}${amount} is probably innocent, but this app has trust issues and a timestamp.`,
      `Plant-heavy entry logged. The vegetables may relax, but only slightly.`,
      `${food.foodName} has wholesome optics. The investigation remains emotionally unavailable.`,
    ], seed));
  } else {
    clauses.push(pickByHash([
      `${food.foodName} has been logged for the record, suspicious vibes pending further evidence.`,
      `${food.foodName} is on the board now, and the board has questions.`,
      `${food.foodName} has been entered into evidence with a neutral face and a judgmental clipboard.`,
      `${food.foodName} is not currently accused of anything, but it is absolutely in the room.`,
      `${food.foodName} has received a case number and no promises.`,
    ], seed));
  }

  if (highFat.length) {
    clauses.push(pickByHash([
      `High fat is waving from the back seat like it owns the delayed-reaction timeline.`,
      `The fat content is doing that thing where it says nothing and somehow becomes more suspicious.`,
      `High-fat components remain in questioning, mostly because they keep asking for a lawyer.`,
      `The oily subplot has been noted with raised eyebrows and a fresh pen.`,
      `Fat level: not convicted, definitely loitering near the evidence board.`,
    ], seed, 1));
  }

  if (dairySubtypes) {
    clauses.push(pickByHash([
      `${dairySubtypes} has been added to the dairy witness list.`,
      `${dairySubtypes} is giving a statement under the fluorescent lights.`,
      `Dairy subtype logged: ${dairySubtypes}, because apparently dairy needed a family tree.`,
      `${dairySubtypes} is not just "cheese-ish"; the dossier has standards.`,
      `The dairy detail says ${dairySubtypes}, and yes, that specificity is the whole point.`,
    ], seed, 2));
  }

  if (grain.length && (mammal.length || dairy.length)) {
    clauses.push(pickByHash([
      `The carb situation may be an accomplice, a getaway vehicle, or just holding the taco together.`,
      `Grain/starch is present and pretending it was only there for structural support.`,
      `The starch contingent claims it was merely a platform. Cute.`,
      `Carbs have entered the chat with plausible deniability and crumbs on the floor.`,
      `Grain/starch is filed under "probably not the mastermind, still at the scene."`,
    ], seed, 3));
  }

  if (plants.length && (mammal.length || dairy.length || highFat.length)) {
    clauses.push(pickByHash([
      `The vegetable garnish is not enough to launder this plate's reputation.`,
      `Vegetables were present, but this is an investigation, not a wellness commercial.`,
      `Plant matter is attempting to look innocent beside much louder company.`,
      `The green stuff may be innocent; it is also surrounded by questionable associates.`,
      `Vegetables noted. Nobody gets immunity for standing near salsa.`,
    ], seed, 4));
  }

  if (food.mealType === "Late-Night Snack") {
    clauses.push(pickByHash([
      `Late-night timing has been circled with the official suspicious pen.`,
      `Because of course this happened at night, when the timeline likes to get theatrical.`,
      `Late-night snack status: entered quietly, logged loudly.`,
    ], seed, 5));
  }

  return pickByHash([
    clauses.slice(0, 2).join(" "),
    clauses.filter((_, index) => index !== 1).slice(0, 2).join(" "),
    clauses.slice(-2).join(" "),
    `${clauses[0]} ${clauses[clauses.length - 1]}`,
    clauses.slice(0, 3).join(" "),
  ].filter(Boolean), seed, 6);
}

function analyzeSymptom(symptom: SymptomEntry, foods: FoodEntry[]) {
  return [2, 4, 8, 12].map((hours) => {
    const foodsInWindow = foods.filter((food) => {
      const diff = hoursBetween(food.dateTime, symptom.dateTime);
      return diff >= 0 && diff <= hours;
    });
    const exposures = foodsInWindow.flatMap(exposureRows);
    return {
      hours,
      foods: foodsInWindow,
      exposures,
      mammalianCount: exposures.filter((item) => item.hidden.containsMammalianTissue).length,
      dairyCount: exposures.filter((item) => item.hidden.containsDairy).length,
      gelatinCount: exposures.filter((item) => item.hidden.containsGelatin).length,
      mammalDerivedCount: exposures.filter((item) => item.hidden.mammalDerivedIngredient).length,
      eggCount: exposures.filter((item) => item.hidden.containsEgg).length,
      poultryCount: exposures.filter((item) => item.hidden.containsPoultry).length,
      seafoodCount: exposures.filter((item) => item.hidden.containsSeafood).length,
      plantCount: exposures.filter((item) => item.hidden.containsPlantFood).length,
      alcoholCount: exposures.filter((item) => item.hidden.containsAlcohol).length,
      processedCount: exposures.filter((item) => item.hidden.containsProcessedFood).length,
      dairySubtypes: countBy(exposures.filter((item) => item.tag === "Dairy" && item.dairySubtype).map((item) => item.dairySubtype as string)),
      highFatDairy: exposures.filter((item) => item.hidden.containsDairy && (item.hidden.fatLevel === "high" || item.hidden.fatLevel === "very-high")).length,
      highFatMammal: exposures.filter((item) => item.hidden.containsMammalianTissue && (item.hidden.fatLevel === "high" || item.hidden.fatLevel === "very-high")).length,
      highFatCount: exposures.filter((item) => item.hidden.fatLevel === "high" || item.hidden.fatLevel === "very-high").length,
      veryHighFatCount: exposures.filter((item) => item.hidden.fatLevel === "very-high").length,
      grainCount: exposures.filter((item) => item.tag === "Grain/Starch" || item.tag === "Rice" || item.tag === "Potato").length,
      processedSnackCount: exposures.filter((item) => item.tag === "Processed Snack").length,
      mammalExposureScore: exposures.reduce((sum, item) => sum + item.hidden.mammalExposureScore, 0),
      pressureRelated: !!symptom.hivesDetails?.pressureRelated,
    };
  });
}

function countBy(values: string[]) {
  return values.reduce<Record<string, number>>((acc, value) => {
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {});
}

function repeatedCorrelations(foods: FoodEntry[], symptoms: SymptomEntry[]) {
  const counts = new Map<string, { label: string; count: number; tone: BadgeTone }>();
  symptoms.forEach((symptom) => {
    const window = analyzeSymptom(symptom, foods).find((item) => item.hours === 12);
    window?.exposures.forEach((item) => {
      const labels: string[] = [];
      if (item.hidden.containsMammalianTissue) labels.push("Mammalian tissue exposure");
      if (item.hidden.containsDairy) labels.push("Dairy exposure");
      if (item.hidden.containsGelatin) labels.push("Gelatin exposure");
      if (item.hidden.mammalDerivedIngredient) labels.push("Mammal-derived ingredients overall");
      if (item.hidden.containsEgg) labels.push("Egg exposure");
      if (item.hidden.containsPoultry) labels.push("Poultry exposure");
      if (item.hidden.containsSeafood) labels.push("Seafood exposure");
      if (item.hidden.containsPlantFood) labels.push("Plant food exposure");
      if (item.hidden.containsProcessedFood) labels.push("Processed foods");
      if (item.dairySubtype) labels.push(`Dairy: ${item.dairySubtype}`);
      if (item.hidden.containsDairy && (item.hidden.fatLevel === "high" || item.hidden.fatLevel === "very-high")) labels.push("High-fat dairy");
      if (item.hidden.containsMammalianTissue && (item.hidden.fatLevel === "high" || item.hidden.fatLevel === "very-high")) labels.push("High-fat mammalian food");
      if (item.hidden.fatLevel === "very-high") labels.push("Very high-fat foods");
      labels.forEach((label) => {
        const existing = counts.get(label) ?? { label, count: 0, tone: item.hidden.containsDairy ? "dairy" : item.hidden.containsMammalianTissue ? "mammal" : (item.hidden.fatLevel === "high" || item.hidden.fatLevel === "very-high") ? "fat" : item.hidden.containsPlantFood ? "plant" : "neutral" };
        existing.count += 1;
        counts.set(label, existing);
      });
    });
    if (symptom.hivesDetails?.pressureRelated) {
      const existing = counts.get("Skin pressure-related incidents") ?? { label: "Skin pressure-related incidents", count: 0, tone: "pressure" as BadgeTone };
      existing.count += 1;
      counts.set("Skin pressure-related incidents", existing);
    }
  });
  return [...counts.values()].filter((item) => item.count > 1).sort((a, b) => b.count - a.count);
}

function exposureInsights(foods: FoodEntry[], symptoms: SymptomEntry[]) {
  const hiveSymptoms = symptoms.filter((symptom) => symptom.symptomTypes.includes("Hives"));
  const targetSymptoms = hiveSymptoms.length ? hiveSymptoms : symptoms;
  const rate = (label: string, predicate: (window: ReturnType<typeof analyzeSymptom>[number]) => boolean) => {
    const total = targetSymptoms.length;
    const count = targetSymptoms.filter((symptom) => predicate(analyzeSymptom(symptom, foods).find((item) => item.hours === 12)!)).length;
    return { label, count, total, percent: total ? Math.round((count / total) * 100) : 0 };
  };
  const insights = [
    rate("Mammalian tissue exposure", (window) => window.mammalianCount > 0),
    rate("Dairy exposure", (window) => window.dairyCount > 0),
    rate("Gelatin exposure", (window) => window.gelatinCount > 0),
    rate("Mammal-derived ingredients overall", (window) => window.mammalDerivedCount > 0),
    rate("High-fat foods", (window) => window.highFatCount > 0),
    rate("High-fat mammalian foods", (window) => window.highFatMammal > 0),
    rate("Processed foods", (window) => window.processedCount > 0),
    rate("Egg exposure", (window) => window.eggCount > 0),
    rate("Poultry exposure", (window) => window.poultryCount > 0),
    rate("Seafood exposure", (window) => window.seafoodCount > 0),
    rate("Plant foods", (window) => window.plantCount > 0),
  ];
  return { basis: hiveSymptoms.length ? "hive incidents" : "logged incidents", insights };
}

function detectSuggestions(foodName: string, notes: string, tags: FoodTag[]) {
  const text = `${foodName} ${notes}`.toLowerCase();
  const suggestions = new Set<FoodTag>();
  KEYWORDS.forEach(({ tag, words, alternative }) => {
    if (words.some((word) => text.includes(word)) && !tags.includes(tag)) suggestions.add(tag);
    if (alternative && words.some((word) => text.includes(word)) && !tags.includes(alternative)) suggestions.add(alternative);
  });
  return [...suggestions];
}

function isUrgent(details?: AllergyWarningDetails) {
  return !!details && (details.lipSwelling || details.tongueSwelling || details.throatTightness || details.troubleBreathing);
}

function tagListId(tag: FoodTag) {
  return `suggest-${tag.replace(/[^a-z0-9]/gi, "-").toLowerCase()}`;
}

function download(name: string, type: string, content: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function csvEscape(value: unknown) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

function createCsv(data: AppData) {
  const rows = [
    ["type", "dateTime", "name", "tagsOrSymptoms", "componentOrLocation", "amountOrSeverity", "detail", "derivedExposure", "notes"],
    ...data.foods.flatMap((food) =>
      exposureRows(food).map((item) => ["food", food.dateTime, food.foodName, item.tag, item.item, item.amount, `${item.fatLevel} override; inferred ${item.hidden.fatLevel} fat${item.dairySubtype ? `; ${item.dairySubtype}` : ""}`, exposureSummary(item.hidden), food.notes])
    ),
    ...data.symptoms.flatMap((symptom) =>
      symptom.symptomTypes.map((type) => ["symptom", symptom.dateTime, type, symptom.locations.join("; "), symptom.symptomSeverities[type] ?? symptom.severity, "", symptom.hivesDetails?.pressureRelated ? "skin pressure-related" : "", "", symptom.notes])
    ),
    ...data.medications.map((item) => ["medication", item.dateTime, item.medication, "", item.dose, item.effectiveness, "", "", item.notes]),
  ];
  return rows.map((row) => row.map(csvEscape).join(",")).join("\n");
}

function createAnalysisExport(data: AppData) {
  return {
    ...data,
    derivedFoods: data.foods.map((food) => ({
      ...food,
      derivedComponents: exposureRows(food).map((item) => ({
        foodId: item.foodId,
        foodName: item.foodName,
        dateTime: item.dateTime,
        mealType: item.mealType,
        tag: item.tag,
        item: item.item,
        amount: item.amount,
        dairySubtype: item.dairySubtype,
        userFatOverride: item.fatLevel,
        hiddenAttributes: item.hidden,
      })),
    })),
  };
}

function exposureSummary(hidden: HiddenFoodAttributes) {
  return [
    hidden.containsMammalianTissue && "mammalian tissue",
    hidden.containsDairy && "dairy",
    hidden.containsGelatin && "gelatin",
    hidden.mammalDerivedIngredient && "mammal-derived",
    hidden.containsEgg && "egg",
    hidden.containsPoultry && "poultry",
    hidden.containsSeafood && "seafood",
    hidden.containsPlantFood && "plant",
    hidden.containsAlcohol && "alcohol",
    hidden.containsProcessedFood && "processed",
    `alpha-gal risk: ${hidden.alphaGalRiskLevel}`,
  ].filter(Boolean).join("; ");
}

function createPlainReport(data: AppData) {
  const lines = [
    "Food, Symptom, and Medication Tracking Report",
    `Generated: ${new Date().toLocaleString()}`,
    "",
    "Important context",
    "This report is observational and does not diagnose a medical condition.",
    "Data in this report was entered locally by the user of this browser.",
    "",
    "Food timeline",
    ...sortByTime(data.foods).flatMap((f) => [
      `${formatDateTime(f.dateTime)} - ${f.foodName}; portion: ${f.overallPortion || "not entered"}; meal: ${f.mealType}; tags: ${f.tags.join(", ")}; notes: ${f.notes || "none"}`,
      ...exposureRows(f).map((c) => `  Component: ${c.tag}; item: ${c.item}; amount: ${c.amount || "not entered"}; user fat override: ${c.fatLevel}; inferred fat: ${c.hidden.fatLevel}${c.dairySubtype ? `; dairy subtype: ${c.dairySubtype}` : ""}; derived exposure: ${exposureSummary(c.hidden)}`),
    ]),
    "",
    "Symptom timeline",
    ...sortByTime(data.symptoms).map(
      (s) =>
        `${formatDateTime(s.dateTime)} - symptoms: ${s.symptomTypes.map((type) => `${type} ${s.symptomSeverities[type] ?? s.severity}/10`).join(", ")}; locations: ${s.locations.join(", ")}; skin pressure-related: ${
          s.hivesDetails?.pressureRelated ? "yes" : "no"
        }; photo: ${s.photo ? "included in app" : "none"}; notes: ${s.notes || "none"}`
    ),
    "",
    "Medication use",
    ...sortByTime(data.medications).map((m) => `${formatDateTime(m.dateTime)} - ${m.medication}; dose: ${m.dose}; effectiveness: ${m.effectiveness}/10; notes: ${m.notes || "none"}`),
    "",
    "Pattern analysis",
    ...sortByTime(data.symptoms).flatMap((symptom) => [
      `${formatDateTime(symptom.dateTime)} - ${symptom.symptomTypes.join(", ")}`,
      ...analyzeSymptom(symptom, data.foods).map(
        (w) =>
          `  Prior ${w.hours}h: ${w.foods.length} food(s); exposures ${w.exposures.length}; mammalian tissue ${w.mammalianCount}; dairy ${w.dairyCount}; gelatin ${w.gelatinCount}; mammal-derived ${w.mammalDerivedCount}; high-fat foods ${w.highFatCount}; high-fat dairy ${w.highFatDairy}; high-fat mammalian ${w.highFatMammal}; processed ${w.processedCount}; eggs ${w.eggCount}; poultry ${w.poultryCount}; seafood ${w.seafoodCount}; plant foods ${w.plantCount}.`
      ),
    ]),
    "",
    "Interpretation note",
    "The timing windows and repeated associations above identify correlations only. They do not establish causation.",
  ];
  return lines.join("\n");
}

function App() {
  const [data, setData] = useState<AppData>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return normalizeData(saved ? JSON.parse(saved) : blankData);
  });
  const [activeTab, setActiveTab] = useState<"home" | "food" | "symptoms" | "meds" | "analysis" | "report">("home");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const suspectCount = data.foods.flatMap(exposureRows).filter((item) => MAMMALIAN.has(item.tag) || item.tag === "Dairy" || item.fatLevel === "High").length;
  const seriousSymptoms = data.symptoms.filter((symptom) => symptom.severity >= 7).length;
  const correlations = useMemo(() => repeatedCorrelations(data.foods, data.symptoms), [data.foods, data.symptoms]);
  const language = data.dramaticMode
    ? { title: "Mammal Crime Unit", subtitle: "Track meals by ingredient, flares by cluster, and suspiciously delayed pork behavior.", homeTab: "Dashboard", foodTab: "Suspect Foods", symptomTab: "Incident Reports", medsTab: "Relief Attempts", analysisTab: "Evidence Board", reportTab: "Doctor Dossier", addFood: "Book the Meal", addSymptom: "File Incident", addMed: "Log Countermeasure" }
    : { title: "Food & Symptom Tracker", subtitle: "Track foods, symptoms, medications, and delayed reaction patterns.", homeTab: "Dashboard", foodTab: "Food", symptomTab: "Symptoms", medsTab: "Medications", analysisTab: "Analysis", reportTab: "Doctor Report", addFood: "Add Food", addSymptom: "Add Symptom", addMed: "Add Medication" };

  return (
    <main>
      <header className={`hero hero-${activeTab}`}>
        <div>
          <p className="eyebrow">{data.dramaticMode ? "Case file AG-0502" : "Medical tracking log"}</p>
          <h1>{language.title}</h1>
          <p>{language.subtitle}</p>
        </div>
        <label className="modeToggle"><input type="checkbox" checked={data.dramaticMode} onChange={(event) => setData((current) => ({ ...current, dramaticMode: event.target.checked }))} /><span>Dramatic Mode</span></label>
      </header>

      <section className="quickStats" aria-label="Summary">
        <Stat label={data.dramaticMode ? "Meals logged" : "Food entries"} value={data.foods.length} />
        <Stat label={data.dramaticMode ? "Incidents" : "Symptoms"} value={data.symptoms.length} />
        <Stat label={data.dramaticMode ? "Ingredient clues" : "Potential exposures"} value={suspectCount} />
        <Stat label="7+ severity" value={seriousSymptoms} />
      </section>
      <section className="appNotice" aria-label="Privacy and medical disclaimer">
        <p><strong>Privacy:</strong> Entries are stored only in this browser using local storage. They are not uploaded to a server by this demo app.</p>
        <p><strong>Not medical advice:</strong> This tracker is for organizing observations and reports. It does not diagnose, treat, or replace professional medical care.</p>
        <div className="noticeActions">
          <button type="button" onClick={() => setData(createSampleData())}>Load Sample Data</button>
          <button type="button" className="dangerButton" onClick={() => { if (window.confirm("Delete all locally stored tracker data in this browser?")) { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(OLD_STORAGE_KEY); setData(blankData); } }}>Delete All Local Data</button>
        </div>
      </section>
      {data.dramaticMode && <CastStrip />}

      <nav className="tabs" aria-label="Sections">
        {[["home", language.homeTab], ["food", language.foodTab], ["symptoms", language.symptomTab], ["meds", language.medsTab], ["analysis", language.analysisTab], ["report", language.reportTab]].map(([id, label]) => (
          <button key={id} className={activeTab === id ? "active" : ""} onClick={() => setActiveTab(id as typeof activeTab)}>{label}</button>
        ))}
      </nav>

      {activeTab === "home" && <HomePanel data={data} correlations={correlations} dramatic={data.dramaticMode} setActiveTab={setActiveTab} />}
      {activeTab === "food" && <FoodPanel data={data} setData={setData} label={language.addFood} dramatic={data.dramaticMode} />}
      {activeTab === "symptoms" && <SymptomPanel data={data} setData={setData} label={language.addSymptom} dramatic={data.dramaticMode} />}
      {activeTab === "meds" && <MedicationPanel data={data} setData={setData} label={language.addMed} dramatic={data.dramaticMode} />}
      {activeTab === "analysis" && <AnalysisPanel data={data} correlations={correlations} dramatic={data.dramaticMode} />}
      {activeTab === "report" && <ReportPanel data={data} />}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return <div className="stat"><strong>{value}</strong><span>{label}</span></div>;
}

function CastStrip() {
  return (
    <section className="castStrip" aria-label="Dramatic mode characters">
      <div><span className="avatar detective">D</span><strong>Detective</strong><small>keeps the timeline honest</small></div>
      <div><span className="avatar suspect">M</span><strong>Mammal Suspect</strong><small>flagged, not convicted</small></div>
      <div><span className="avatar dairy">Y</span><strong>Dairy Witness</strong><small>possibly relevant testimony</small></div>
      <div><span className="avatar fat">F</span><strong>High-Fat Accomplice</strong><small>watches delayed windows</small></div>
    </section>
  );
}

function HomePanel({ data, correlations, dramatic, setActiveTab }: { data: AppData; correlations: ReturnType<typeof repeatedCorrelations>; dramatic: boolean; setActiveTab: React.Dispatch<React.SetStateAction<"home" | "food" | "symptoms" | "meds" | "analysis" | "report">> }) {
  const lastFood = sortByTime(data.foods)[0];
  const lastSymptom = sortByTime(data.symptoms)[0];
  return (
    <section className="panel dashboard">
      <div className="dashboardGrid">
        <article className="dashTile">
          <strong>{dramatic ? "Latest suspect" : "Latest food"}</strong>
          <span>{lastFood ? `${lastFood.foodName} · ${formatDateTime(lastFood.dateTime)}` : "No food logged yet"}</span>
          <button onClick={() => setActiveTab("food")}>{dramatic ? "Book food" : "Add food"}</button>
        </article>
        <article className="dashTile">
          <strong>{dramatic ? "Latest incident" : "Latest symptom"}</strong>
          <span>{lastSymptom ? `${lastSymptom.symptomTypes.join(", ")} · ${formatDateTime(lastSymptom.dateTime)}` : "No symptoms logged yet"}</span>
          <button onClick={() => setActiveTab("symptoms")}>{dramatic ? "File incident" : "Add symptom"}</button>
        </article>
        <article className="dashTile">
          <strong>{dramatic ? "Evidence highlights" : "Pattern highlights"}</strong>
          <span>{correlations[0] ? `${correlations[0].label}: ${correlations[0].count} appearances` : "Not enough repeated patterns yet"}</span>
          <button onClick={() => setActiveTab("analysis")}>{dramatic ? "Open board" : "View analysis"}</button>
        </article>
      </div>
    </section>
  );
}

function FoodPanel({ data, setData, label, dramatic }: { data: AppData; setData: React.Dispatch<React.SetStateAction<AppData>>; label: string; dramatic: boolean }) {
  const [entry, setEntry] = useState<Omit<FoodEntry, "id">>({ dateTime: nowLocal(), foodName: "", tags: [], components: [], overallPortion: "", mealType: "Dinner", notes: "" });
  const [saveStatus, setSaveStatus] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const suggestions = detectSuggestions(entry.foodName, entry.notes, entry.tags);
  const toggleTag = (tag: FoodTag) => {
    setEntry((current) => {
      const selected = current.tags.includes(tag);
      const tags = selected ? current.tags.filter((item) => item !== tag) : [...current.tags, tag];
      const components = selected
        ? current.components.filter((item) => item.tag !== tag)
        : [...current.components, { id: crypto.randomUUID(), tag, item: "", amount: "", fatLevel: "Unknown" as FatLevel, dairySubtype: tag === "Dairy" ? "Other dairy" as DairySubtype : undefined }];
      return { ...current, tags, components };
    });
  };
  const updateComponent = (id: string, patch: Partial<FoodComponent>) => setEntry((current) => ({ ...current, components: current.components.map((item) => item.id === id ? { ...item, ...patch } : item) }));
  const addComponent = (tag: FoodTag) => setEntry((current) => ({ ...current, components: [...current.components, { id: crypto.randomUUID(), tag, item: "", amount: "", fatLevel: "Unknown", dairySubtype: tag === "Dairy" ? "Other dairy" : undefined }] }));
  const removeComponent = (id: string) => setEntry((current) => ({ ...current, components: current.components.filter((item) => item.id !== id) }));
  const saveFood = () => {
    const fallbackName = entry.components.find((component) => component.item.trim())?.item || entry.tags.join(", ");
    const foodName = entry.foodName.trim() || fallbackName.trim();
    if (!foodName) {
      setSaveStatus("Add a food name or at least one tag before booking the meal.");
      return;
    }
    const tags = entry.tags.length ? entry.tags : ["Unknown" as FoodTag];
    const components = entry.components.length
      ? entry.components.map((component) => ({ ...component, item: component.item.trim() || foodName, amount: component.amount.trim() || entry.overallPortion }))
      : tags.map((tag) => ({ id: crypto.randomUUID(), tag, item: foodName, amount: entry.overallPortion, fatLevel: "Unknown" as FatLevel }));
    const savedFood = { ...entry, foodName, tags, components, id: editingId ?? crypto.randomUUID() };
    setData((current) => ({
      ...current,
      foods: editingId ? current.foods.map((food) => food.id === editingId ? savedFood : food) : [savedFood, ...current.foods],
    }));
    setEntry({ dateTime: nowLocal(), foodName: "", tags: [], components: [], overallPortion: "", mealType: entry.mealType, notes: "" });
    setSaveStatus(`${editingId ? "Updated" : "Saved"} "${foodName}".`);
    setEditingId(null);
  };
  const add = (event: React.FormEvent) => {
    event.preventDefault();
    saveFood();
  };
  return (
    <section className="panel">
      <form onSubmit={add} className="formGrid">
        <Field label="Date/time"><input type="datetime-local" value={entry.dateTime} onChange={(e) => setEntry({ ...entry, dateTime: e.target.value })} /></Field>
        <Field label={dramatic ? "Meal under investigation" : "Food name"}><input list="main-food-suggestions" value={entry.foodName} onChange={(e) => setEntry({ ...entry, foodName: e.target.value })} placeholder="Two tacos, eggs cooked in butter..." /></Field>
        <Field label="Overall portion"><input value={entry.overallPortion} onChange={(e) => setEntry({ ...entry, overallPortion: e.target.value })} placeholder="2 tacos, 1 plate, 1 cup" /></Field>
        <Field label="Meal type"><Select value={entry.mealType} options={MEAL_TYPES} onChange={(mealType) => setEntry({ ...entry, mealType: mealType as MealType })} /></Field>
        <Field label="Notes" wide><textarea value={entry.notes} onChange={(e) => setEntry({ ...entry, notes: e.target.value })} placeholder="Ingredients, cooking fat, restaurant, sauce, hidden dairy..." /></Field>
        <div className="wide">
          <SectionLabel>{dramatic ? "Tag the suspects" : "Food tags"}</SectionLabel>
          <ChipGrid>{FOOD_TAGS.map((tag) => <TagChip key={tag} tag={tag} selected={entry.tags.includes(tag)} onClick={() => toggleTag(tag)} dramatic={dramatic} />)}</ChipGrid>
          {suggestions.length > 0 && <div className="suggestions"><strong>Suggested from keywords:</strong>{suggestions.map((tag) => <button type="button" key={tag} onClick={() => toggleTag(tag)}>{TAG_META[tag].icon} Add {tag}</button>)}</div>}
        </div>
        {entry.tags.map((tag) => (
          <DetailDrawer key={tag} title={`${TAG_META[tag].icon} ${tag} details`} action={<button type="button" onClick={() => addComponent(tag)}>Add item</button>}>
            {entry.components.filter((item) => item.tag === tag).map((component) => (
              <div className="componentRow" key={component.id}>
                <input list={tagListId(tag)} aria-label={`${tag} item`} value={component.item} onChange={(e) => updateComponent(component.id, { item: e.target.value })} placeholder={tag === "Dairy" ? "sour cream, shredded cheese" : "item"} />
                <input aria-label={`${tag} amount`} value={component.amount} onChange={(e) => updateComponent(component.id, { amount: e.target.value })} placeholder="amount" />
                {tag === "Dairy" && <Select value={component.dairySubtype ?? "Other dairy"} options={DAIRY_SUBTYPES} onChange={(dairySubtype) => updateComponent(component.id, { dairySubtype: dairySubtype as DairySubtype })} />}
                <Select value={component.fatLevel} options={FAT_LEVELS} onChange={(fatLevel) => updateComponent(component.id, { fatLevel: fatLevel as FatLevel })} />
                <button type="button" className="iconButton" onClick={() => removeComponent(component.id)} aria-label="Remove component">×</button>
              </div>
            ))}
          </DetailDrawer>
        ))}
        {saveStatus && <div className={saveStatus.startsWith("Saved") || saveStatus.startsWith("Updated") ? "saveStatus success wide" : "saveStatus wide"}>{saveStatus}</div>}
        <div className="formActions wide">
          {editingId && <button type="button" onClick={() => { setEditingId(null); setEntry({ dateTime: nowLocal(), foodName: "", tags: [], components: [], overallPortion: "", mealType: entry.mealType, notes: "" }); setSaveStatus("Edit canceled."); }}>Cancel Edit</button>}
          <button className="primary" type="button" onClick={saveFood}>{editingId ? "Save Changes" : label}</button>
        </div>
        <datalist id="main-food-suggestions">{MAIN_FOOD_SUGGESTIONS.map((item) => <option key={item} value={item} />)}</datalist>
        {FOOD_TAGS.map((tag) => <datalist key={tag} id={tagListId(tag)}>{COMPONENT_SUGGESTIONS[tag].map((item) => <option key={item} value={item} />)}</datalist>)}
      </form>
      <Timeline
        items={sortByTime(data.foods)}
        empty="No foods logged yet."
        render={(food: FoodEntry) => (
          <FoodCard
            key={food.id}
            food={food}
            setData={setData}
            dramatic={dramatic}
            onEdit={() => {
              setEntry({
                dateTime: food.dateTime,
                foodName: food.foodName,
                tags: [...food.tags],
                components: food.components.map((component) => ({ ...component })),
                overallPortion: food.overallPortion,
                mealType: food.mealType,
                notes: food.notes,
              });
              setEditingId(food.id);
              setSaveStatus(`Editing "${food.foodName}".`);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
      />
    </section>
  );
}

function SymptomPanel({ data, setData, label, dramatic }: { data: AppData; setData: React.Dispatch<React.SetStateAction<AppData>>; label: string; dramatic: boolean }) {
  const [entry, setEntry] = useState<Omit<SymptomEntry, "id">>({ dateTime: nowLocal(), symptomTypes: [], severity: 5, symptomSeverities: {}, locations: [], notes: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const hasHives = entry.symptomTypes.includes("Hives");
  const hasGi = entry.symptomTypes.some((type) => GI_SYMPTOMS.has(type));
  const hasWarning = entry.symptomTypes.some((type) => FACE_THROAT_SYMPTOMS.has(type)) || entry.locations.some((location) => ["Face", "Eyelids", "Ear/throat"].includes(location));
  const toggleSymptom = (type: SymptomType) => setEntry((current) => {
    const selected = current.symptomTypes.includes(type);
    const symptomTypes = selected ? current.symptomTypes.filter((item) => item !== type) : [...current.symptomTypes, type];
    const symptomSeverities = { ...current.symptomSeverities };
    if (selected) delete symptomSeverities[type]; else symptomSeverities[type] = current.severity;
    return { ...current, symptomTypes, symptomSeverities, hivesDetails: symptomTypes.includes("Hives") ? current.hivesDetails ?? defaultHives(current.locations, current.severity) : undefined };
  });
  const toggleLocation = (location: BodyLocation) => setEntry((current) => {
    const locations = current.locations.includes(location) ? current.locations.filter((item) => item !== location) : [...current.locations, location];
    return { ...current, locations, hivesDetails: current.hivesDetails ? { ...current.hivesDetails, locationsAffected: locations } : current.hivesDetails };
  });
  const updateHives = (patch: Partial<HivesDetails>) => setEntry((current) => ({ ...current, hivesDetails: { ...defaultHives(current.locations, current.severity), ...current.hivesDetails, ...patch } }));
  const updateGi = (patch: Partial<GiDetails>) => setEntry((current) => ({ ...current, giDetails: { ...defaultGi(), ...current.giDetails, ...patch } }));
  const updateAllergy = (patch: Partial<AllergyWarningDetails>) => setEntry((current) => ({ ...current, allergyDetails: { ...defaultAllergy(), ...current.allergyDetails, ...patch } }));
  const handlePhoto = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setEntry((current) => ({ ...current, photo: String(reader.result) }));
    reader.readAsDataURL(file);
  };
  const add = (event: React.FormEvent) => {
    event.preventDefault();
    if (!entry.symptomTypes.length) return;
    const savedSymptom = { ...entry, locations: entry.locations.length ? entry.locations : ["Generalized"], id: editingId ?? crypto.randomUUID() };
    setData((current) => ({
      ...current,
      symptoms: editingId ? current.symptoms.map((symptom) => symptom.id === editingId ? savedSymptom : symptom) : [savedSymptom, ...current.symptoms],
    }));
    setEntry({ dateTime: nowLocal(), symptomTypes: [], severity: 5, symptomSeverities: {}, locations: [], notes: "" });
    setEditingId(null);
  };
  return (
    <section className="panel">
      <form onSubmit={add} className="formGrid">
        <Field label="Date/time"><input type="datetime-local" value={entry.dateTime} onChange={(e) => setEntry({ ...entry, dateTime: e.target.value })} /></Field>
        <Field label={`Main severity: ${entry.severity}/10`}><input type="range" min="0" max="10" value={entry.severity} onChange={(e) => setEntry({ ...entry, severity: Number(e.target.value) })} /></Field>
        <div className="wide">
          <SectionLabel>{dramatic ? "Incident types" : "Symptoms"}</SectionLabel>
          <div className="symptomGroups">
            {SYMPTOM_GROUPS.map((group) => (
              <section className={`symptomGroup ${group.tone}`} key={group.title}>
                <strong>{group.title}</strong>
                <ChipGrid>{group.symptoms.map(({ type, icon }) => <ChoiceChip key={type} label={type} icon={icon} tone={group.tone} selected={entry.symptomTypes.includes(type)} onClick={() => toggleSymptom(type)} />)}</ChipGrid>
              </section>
            ))}
          </div>
        </div>
        {entry.symptomTypes.length > 1 && <DetailDrawer title="Symptom-specific severity">{entry.symptomTypes.map((type) => <Field key={type} label={`${type}: ${entry.symptomSeverities[type] ?? entry.severity}/10`}><input type="range" min="0" max="10" value={entry.symptomSeverities[type] ?? entry.severity} onChange={(e) => setEntry((current) => ({ ...current, symptomSeverities: { ...current.symptomSeverities, [type]: Number(e.target.value) } }))} /></Field>)}</DetailDrawer>}
        <div className="wide"><SectionLabel>Locations</SectionLabel><ChipGrid>{BODY_LOCATIONS.map((location) => <ChoiceChip key={location} label={location} selected={entry.locations.includes(location)} onClick={() => toggleLocation(location)} />)}</ChipGrid></div>
        {hasHives && <DetailDrawer title="Hives details">
          <div className="wide"><SectionLabel>Locations affected</SectionLabel><ChipGrid>{BODY_LOCATIONS.map((location) => <ChoiceChip key={location} label={location} selected={(entry.hivesDetails?.locationsAffected ?? []).includes(location)} onClick={() => updateHives({ locationsAffected: toggleList(entry.hivesDetails?.locationsAffected ?? [], location) })} />)}</ChipGrid></div>
          <Toggle label="Raised welts" checked={!!entry.hivesDetails?.raisedWelts} onChange={(raisedWelts) => updateHives({ raisedWelts })} />
          <Toggle label="Moving/migrating" checked={!!entry.hivesDetails?.migrating} onChange={(migrating) => updateHives({ migrating })} />
          <Toggle label="Pressure-related" checked={!!entry.hivesDetails?.pressureRelated} onChange={(pressureRelated) => updateHives({ pressureRelated })} />
          <Field label={`Itch severity: ${entry.hivesDetails?.itchSeverity ?? entry.severity}/10`}><input type="range" min="0" max="10" value={entry.hivesDetails?.itchSeverity ?? entry.severity} onChange={(e) => updateHives({ itchSeverity: Number(e.target.value) })} /></Field>
          <Field label="Photo"><input type="file" accept="image/*" onChange={(e) => handlePhoto(e.target.files?.[0])} /></Field>
        </DetailDrawer>}
        {hasGi && <DetailDrawer title="GI details">
          {entry.symptomTypes.includes("Reflux") && <Field label={`Reflux: ${entry.giDetails?.refluxSeverity ?? 0}/10`}><input type="range" min="0" max="10" value={entry.giDetails?.refluxSeverity ?? 0} onChange={(e) => updateGi({ refluxSeverity: Number(e.target.value) })} /></Field>}
          {entry.symptomTypes.includes("Bloating") && <Field label={`Bloating: ${entry.giDetails?.bloatingSeverity ?? 0}/10`}><input type="range" min="0" max="10" value={entry.giDetails?.bloatingSeverity ?? 0} onChange={(e) => updateGi({ bloatingSeverity: Number(e.target.value) })} /></Field>}
          {entry.symptomTypes.includes("Gas pressure") && <Field label={`Gas pressure: ${entry.giDetails?.gasPressureSeverity ?? 0}/10`}><input type="range" min="0" max="10" value={entry.giDetails?.gasPressureSeverity ?? 0} onChange={(e) => updateGi({ gasPressureSeverity: Number(e.target.value) })} /></Field>}
          {(entry.symptomTypes.includes("Appetite loss") || entry.symptomTypes.includes("Early satiety")) && <Field label={`Appetite level: ${entry.giDetails?.appetiteLevel ?? 5}/10`}><input type="range" min="0" max="10" value={entry.giDetails?.appetiteLevel ?? 5} onChange={(e) => updateGi({ appetiteLevel: Number(e.target.value) })} /></Field>}
          {entry.symptomTypes.includes("Appetite loss") && <Toggle label="Food aversion" checked={!!entry.giDetails?.foodAversion} onChange={(foodAversion) => updateGi({ foodAversion })} />}
          {entry.symptomTypes.includes("Early satiety") && <Toggle label="Early satiety" checked={!!entry.giDetails?.earlySatiety} onChange={(earlySatiety) => updateGi({ earlySatiety })} />}
          {(entry.symptomTypes.includes("Cramping") || entry.symptomTypes.includes("Nausea") || entry.symptomTypes.includes("Diarrhea")) && <p className="drawerNote">Use symptom-specific severity above for cramping, nausea, or diarrhea.</p>}
        </DetailDrawer>}
        {hasWarning && <DetailDrawer title="Allergy warning details">
          <Toggle label="Lip swelling" checked={!!entry.allergyDetails?.lipSwelling} onChange={(lipSwelling) => updateAllergy({ lipSwelling })} />
          <Toggle label="Tongue swelling" checked={!!entry.allergyDetails?.tongueSwelling} onChange={(tongueSwelling) => updateAllergy({ tongueSwelling })} />
          <Toggle label="Throat tightness" checked={!!entry.allergyDetails?.throatTightness} onChange={(throatTightness) => updateAllergy({ throatTightness })} />
          <Toggle label="Trouble breathing" checked={!!entry.allergyDetails?.troubleBreathing} onChange={(troubleBreathing) => updateAllergy({ troubleBreathing })} />
          {isUrgent(entry.allergyDetails) && <div className="urgent">Urgent symptoms selected. Consider emergency care now, especially for breathing trouble, throat tightness, or tongue/lip swelling.</div>}
        </DetailDrawer>}
        <Field label="Notes" wide><textarea value={entry.notes} onChange={(e) => setEntry({ ...entry, notes: e.target.value })} placeholder="Timing, pressure points, sleep disruption, suspected exposure..." /></Field>
        <div className="formActions wide">
          {editingId && <button type="button" onClick={() => { setEditingId(null); setEntry({ dateTime: nowLocal(), symptomTypes: [], severity: 5, symptomSeverities: {}, locations: [], notes: "" }); }}>Cancel Edit</button>}
          <button className="primary" type="submit">{editingId ? "Save Changes" : label}</button>
        </div>
      </form>
      <Timeline
        items={sortByTime(data.symptoms)}
        empty="No symptoms logged yet."
        render={(symptom: SymptomEntry) => (
          <SymptomCard
            key={symptom.id}
            symptom={symptom}
            setData={setData}
            dramatic={dramatic}
            onEdit={() => {
              setEntry({
                dateTime: symptom.dateTime,
                symptomTypes: [...symptom.symptomTypes],
                severity: symptom.severity,
                symptomSeverities: { ...symptom.symptomSeverities },
                locations: [...symptom.locations],
                hivesDetails: symptom.hivesDetails ? { ...symptom.hivesDetails, locationsAffected: [...symptom.hivesDetails.locationsAffected] } : undefined,
                giDetails: symptom.giDetails ? { ...symptom.giDetails } : undefined,
                allergyDetails: symptom.allergyDetails ? { ...symptom.allergyDetails } : undefined,
                photo: symptom.photo,
                notes: symptom.notes,
              });
              setEditingId(symptom.id);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
      />
    </section>
  );
}

function defaultHives(locations: BodyLocation[], severity: number): HivesDetails {
  return { locationsAffected: locations, raisedWelts: false, migrating: false, pressureRelated: false, itchSeverity: severity };
}
function defaultGi(): GiDetails {
  return { refluxSeverity: 0, bloatingSeverity: 0, gasPressureSeverity: 0, appetiteLevel: 5, foodAversion: false, earlySatiety: false };
}
function defaultAllergy(): AllergyWarningDetails {
  return { lipSwelling: false, tongueSwelling: false, throatTightness: false, troubleBreathing: false };
}
function toggleList<T>(list: T[], item: T) {
  return list.includes(item) ? list.filter((value) => value !== item) : [...list, item];
}

function MedicationPanel({ data, setData, label, dramatic }: { data: AppData; setData: React.Dispatch<React.SetStateAction<AppData>>; label: string; dramatic: boolean }) {
  const [entry, setEntry] = useState<Omit<MedicationEntry, "id">>({ dateTime: nowLocal(), medication: "Benadryl", dose: "", effectiveness: 5, notes: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const add = (event: React.FormEvent) => {
    event.preventDefault();
    const savedMedication = { ...entry, id: editingId ?? crypto.randomUUID() };
    setData((current) => ({
      ...current,
      medications: editingId ? current.medications.map((med) => med.id === editingId ? savedMedication : med) : [savedMedication, ...current.medications],
    }));
    setEntry({ ...entry, dose: "", notes: "", dateTime: nowLocal() });
    setEditingId(null);
  };
  return (
    <section className="panel">
      <form onSubmit={add} className="formGrid">
        <Field label="Date/time"><input type="datetime-local" value={entry.dateTime} onChange={(e) => setEntry({ ...entry, dateTime: e.target.value })} /></Field>
        <Field label={dramatic ? "Countermeasure" : "Medication"}><Select value={entry.medication} options={MEDICATIONS} onChange={(medication) => setEntry({ ...entry, medication: medication as MedicationName })} /></Field>
        <Field label="Dose"><input value={entry.dose} onChange={(e) => setEntry({ ...entry, dose: e.target.value })} placeholder="25 mg, 1 tablet" /></Field>
        <Field label={`Effectiveness: ${entry.effectiveness}/10`}><input type="range" min="0" max="10" value={entry.effectiveness} onChange={(e) => setEntry({ ...entry, effectiveness: Number(e.target.value) })} /></Field>
        <Field label="Notes" wide><textarea value={entry.notes} onChange={(e) => setEntry({ ...entry, notes: e.target.value })} placeholder="How long until relief, side effects, repeat dose..." /></Field>
        <div className="formActions wide">
          {editingId && <button type="button" onClick={() => { setEditingId(null); setEntry({ dateTime: nowLocal(), medication: "Benadryl", dose: "", effectiveness: 5, notes: "" }); }}>Cancel Edit</button>}
          <button className="primary" type="submit">{editingId ? "Save Changes" : label}</button>
        </div>
      </form>
      <Timeline
        items={sortByTime(data.medications)}
        empty="No medications logged yet."
        render={(med: MedicationEntry) => (
          <MedicationCard
            key={med.id}
            med={med}
            setData={setData}
            dramatic={dramatic}
            onEdit={() => {
              setEntry({ dateTime: med.dateTime, medication: med.medication, dose: med.dose, effectiveness: med.effectiveness, notes: med.notes });
              setEditingId(med.id);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
      />
    </section>
  );
}

function AnalysisPanel({ data, correlations, dramatic }: { data: AppData; correlations: ReturnType<typeof repeatedCorrelations>; dramatic: boolean }) {
  const insightSet = exposureInsights(data.foods, data.symptoms);
  return (
    <section className="panel analysis">
      <div className="notice"><strong>{dramatic ? "Detective note:" : "Clinical note:"}</strong> These are timing correlations only. This app does not diagnose alpha-gal syndrome, chronic urticaria, allergy, or any other condition.</div>
      <div className="insightGrid">
        {insightSet.insights.filter((insight) => insight.total > 0 && insight.count > 0).slice(0, 8).map((insight) => (
          <article className="insight" key={insight.label}>
            <strong>{insight.percent}%</strong>
            <span>{insight.label} occurred before {insight.count} of {insight.total} {insightSet.basis}.</span>
          </article>
        ))}
      </div>
      <h2>{dramatic ? "Evidence Board" : "Pattern Analysis"}</h2>
      {sortByTime(data.symptoms).map((symptom) => (
        <article className="card" key={symptom.id}>
          <div className="cardHeader"><div><strong>{symptom.symptomTypes.join(", ")}</strong><span>{formatDateTime(symptom.dateTime)} · severity {symptom.severity}/10 · {symptom.locations.join(", ")}</span></div></div>
          <div className="windowGrid">
            {analyzeSymptom(symptom, data.foods).map((window) => (
              <div className="window" key={window.hours}>
                <strong>Prior {window.hours}h</strong>
                <span>{window.foods.length} foods · {window.exposures.length} exposures</span>
                <div className="chips">
                  {window.mammalianCount > 0 && <Badge tone="mammal">mammal {window.mammalianCount}</Badge>}
                  {window.dairyCount > 0 && <Badge tone="dairy">dairy {window.dairyCount}</Badge>}
                  {window.gelatinCount > 0 && <Badge tone="mammal">gelatin {window.gelatinCount}</Badge>}
                  {window.mammalDerivedCount > 0 && <Badge tone="mammal">mammal-derived {window.mammalDerivedCount}</Badge>}
                  {window.highFatDairy > 0 && <Badge tone="fat">high-fat dairy {window.highFatDairy}</Badge>}
                  {window.highFatMammal > 0 && <Badge tone="fat">high-fat mammal {window.highFatMammal}</Badge>}
                  {window.veryHighFatCount > 0 && <Badge tone="fat">very high fat {window.veryHighFatCount}</Badge>}
                  {window.grainCount > 0 && <Badge tone="grain">grain/starch {window.grainCount}</Badge>}
                  {window.processedCount > 0 && <Badge tone="fat">processed {window.processedCount}</Badge>}
                  {window.eggCount > 0 && <Badge tone="neutral">egg {window.eggCount}</Badge>}
                  {window.poultryCount > 0 && <Badge tone="neutral">poultry {window.poultryCount}</Badge>}
                  {window.seafoodCount > 0 && <Badge tone="neutral">seafood {window.seafoodCount}</Badge>}
                  {window.plantCount > 0 && <Badge tone="plant">plant {window.plantCount}</Badge>}
                  {window.pressureRelated && <Badge tone="pressure">skin pressure-related</Badge>}
                  {Object.entries(window.dairySubtypes).map(([subtype, count]) => <Badge key={subtype} tone="dairy">{subtype} {count}</Badge>)}
                </div>
                <ul>
                  {window.exposures.map((item, index) => <li key={`${item.foodId}-${index}`}>{item.tag}: {item.item} <small>{item.amount || "amount not entered"}{item.dairySubtype ? `, ${item.dairySubtype}` : ""} · {item.hidden.fatLevel} fat</small></li>)}
                  {window.exposures.length === 0 && <li><small>No exposures logged in this window.</small></li>}
                </ul>
              </div>
            ))}
          </div>
        </article>
      ))}
      <h2>{dramatic ? "Repeat Suspects" : "Repeated Correlations"}</h2>
      <div className="repeatList">
        {correlations.map((item) => <div className="repeat" key={item.label}><strong>{item.label}</strong><span>{item.count} symptom-window appearances</span><div className="chips"><Badge tone={item.tone}>{item.label}</Badge></div></div>)}
        {correlations.length === 0 && <p className="empty">No repeated correlations yet. The case file awaits more evidence.</p>}
      </div>
    </section>
  );
}

function ReportPanel({ data }: { data: AppData }) {
  const printReport = () => window.print();
  return (
    <section className="panel reportPanel">
      <div className="actions">
        <button className="primary" onClick={printReport}>Print / Save PDF</button>
        <button onClick={() => download("doctor-report.txt", "text/plain", createPlainReport(data))}>Export Plain Text</button>
        <button onClick={() => download("food-symptom-tracker.json", "application/json", JSON.stringify(createAnalysisExport(data), null, 2))}>Export JSON</button>
        <button onClick={() => download("food-symptom-tracker.csv", "text/csv", createCsv(data))}>Export CSV</button>
      </div>
      <article className="doctorReport">
        <h2>Food, Symptom, and Medication Tracking Report</h2>
        <p><strong>Purpose:</strong> Observational tracking for physician review. This report does not diagnose a medical condition.</p>
        <p><strong>Privacy:</strong> Data shown here was entered locally in this browser. This demo app does not upload entries to a server.</p>
        <ReportSection title="Food Timeline">{sortByTime(data.foods).map((food) => <FoodCard key={food.id} food={food} professional />)}</ReportSection>
        <ReportSection title="Symptom Timeline">{sortByTime(data.symptoms).map((symptom) => <SymptomCard key={symptom.id} symptom={symptom} professional />)}</ReportSection>
        <ReportSection title="Medication Use">{sortByTime(data.medications).map((med) => <MedicationCard key={med.id} med={med} professional />)}</ReportSection>
        <ReportSection title="Pattern Analysis">
          {sortByTime(data.symptoms).map((symptom) => <div className="reportBlock" key={symptom.id}><strong>{formatDateTime(symptom.dateTime)} - {symptom.symptomTypes.join(", ")}</strong>{analyzeSymptom(symptom, data.foods).map((w) => <p key={w.hours}>Prior {w.hours} hours: {w.foods.length} foods; {w.exposures.length} component exposures; mammalian tissue {w.mammalianCount}; dairy {w.dairyCount}; gelatin {w.gelatinCount}; mammal-derived {w.mammalDerivedCount}; high-fat foods {w.highFatCount}; high-fat dairy {w.highFatDairy}; high-fat mammalian {w.highFatMammal}; processed {w.processedCount}; eggs {w.eggCount}; poultry {w.poultryCount}; seafood {w.seafoodCount}; plant foods {w.plantCount}.</p>)}</div>)}
        </ReportSection>
      </article>
    </section>
  );
}

function ReportSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="reportSection"><h3>{title}</h3>{children}</section>;
}
function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return <label className={wide ? "field wide" : "field"}><span>{label}</span>{children}</label>;
}
function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="sectionLabel">{children}</div>;
}
function Select({ value, options, onChange }: { value: string; options: string[]; onChange: (value: string) => void }) {
  return <select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option}>{option}</option>)}</select>;
}
function Timeline<T>({ items, render, empty }: { items: T[]; render: (item: T) => React.ReactNode; empty: string }) {
  return <div className="timeline">{items.length ? items.map(render) : <p className="empty">{empty}</p>}</div>;
}
function ChipGrid({ children }: { children: React.ReactNode }) {
  return <div className="chipGrid">{children}</div>;
}
function TagChip({ tag, selected, onClick, dramatic }: { tag: FoodTag; selected: boolean; onClick: () => void; dramatic: boolean }) {
  const meta = TAG_META[tag];
  return <button type="button" className={`choiceChip ${selected ? "selected" : ""} ${meta.tone}`} onClick={onClick}><span>{meta.icon}</span><strong>{meta.label}</strong>{dramatic && <small>{meta.dramatic}</small>}</button>;
}
function ChoiceChip({ label, selected, onClick, icon, tone }: { label: string; selected: boolean; onClick: () => void; icon?: string; tone?: BadgeTone }) {
  return <button type="button" className={`choiceChip compact ${tone ?? ""} ${selected ? "selected" : ""}`} onClick={onClick}>{icon && <span>{icon}</span>}<strong>{label}</strong></button>;
}
function DetailDrawer({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return <section className="detailDrawer wide"><div className="drawerHeader"><strong>{title}</strong>{action}</div>{children}</section>;
}
function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="toggle"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span>{label}</span></label>;
}

function FoodCard({ food, setData, dramatic, professional, onEdit }: { food: FoodEntry; setData?: React.Dispatch<React.SetStateAction<AppData>>; dramatic?: boolean; professional?: boolean; onEdit?: () => void }) {
  return (
    <article className="card">
      <div className="cardHeader">
        <div><strong>{food.foodName}</strong><span>{formatDateTime(food.dateTime)} · {food.mealType} · {food.overallPortion || "portion not entered"}</span></div>
        {!professional && <CardActions onEdit={onEdit} onDelete={() => setData?.((current) => ({ ...current, foods: current.foods.filter((item) => item.id !== food.id) }))} />}
      </div>
      <div className="chips">{food.tags.map((tag) => <Badge key={tag} tone={TAG_META[tag]?.tone ?? "neutral"}>{professional ? tag : `${TAG_META[tag]?.icon ?? ""} ${tag}`}</Badge>)}</div>
      <div className="componentList">{exposureRows(food).map((item, index) => <small key={index}>{item.tag}: {item.item || "item not entered"} · {item.amount || "amount not entered"} · {item.fatLevel} fat{item.dairySubtype ? ` · ${item.dairySubtype}` : ""}</small>)}</div>
      {dramatic && !professional && <p className="aside">{foodCaseNote(food)}</p>}
      {food.notes && <p>{food.notes}</p>}
    </article>
  );
}

function SymptomCard({ symptom, setData, dramatic, professional, onEdit }: { symptom: SymptomEntry; setData?: React.Dispatch<React.SetStateAction<AppData>>; dramatic?: boolean; professional?: boolean; onEdit?: () => void }) {
  return (
    <article className="card">
      <div className="cardHeader">
        <div><strong>{symptom.symptomTypes.join(", ")}</strong><span>{formatDateTime(symptom.dateTime)} · {symptom.locations.join(", ")}</span></div>
        {!professional && <CardActions onEdit={onEdit} onDelete={() => setData?.((current) => ({ ...current, symptoms: current.symptoms.filter((item) => item.id !== symptom.id) }))} />}
      </div>
      <div className="severity"><span style={{ width: `${symptom.severity * 10}%` }} /></div>
      <div className="chips">
        <Badge tone={symptom.severity >= 7 ? "fat" : "neutral"}>severity {symptom.severity}/10</Badge>
        {symptom.symptomTypes.map((type) => <Badge key={type} tone="neutral">{type} {symptom.symptomSeverities[type] ?? symptom.severity}/10</Badge>)}
        {symptom.hivesDetails?.pressureRelated && <Badge tone="pressure">{dramatic && !professional ? "skin pressure ambush" : "skin pressure-related"}</Badge>}
      </div>
      {isUrgent(symptom.allergyDetails) && <div className="urgent">Urgent warning details were selected for this incident.</div>}
      {symptom.photo && <img className="symptomPhoto" src={symptom.photo} alt="Uploaded symptom reference" />}
      {symptom.notes && <p>{symptom.notes}</p>}
    </article>
  );
}

function MedicationCard({ med, setData, dramatic, professional, onEdit }: { med: MedicationEntry; setData?: React.Dispatch<React.SetStateAction<AppData>>; dramatic?: boolean; professional?: boolean; onEdit?: () => void }) {
  return (
    <article className="card">
      <div className="cardHeader">
        <div><strong>{med.medication}</strong><span>{formatDateTime(med.dateTime)} · {med.dose || "dose not entered"}</span></div>
        {!professional && <CardActions onEdit={onEdit} onDelete={() => setData?.((current) => ({ ...current, medications: current.medications.filter((item) => item.id !== med.id) }))} />}
      </div>
      <div className="chips"><Badge tone="neutral">{dramatic && !professional ? "relief rating" : "effectiveness"} {med.effectiveness}/10</Badge></div>
      {med.notes && <p>{med.notes}</p>}
    </article>
  );
}

type BadgeTone = "mammal" | "dairy" | "fat" | "pressure" | "neutral" | "plant" | "grain";
function Badge({ children, tone }: { children: React.ReactNode; tone: BadgeTone }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
function DeleteButton({ onClick }: { onClick: () => void }) {
  return <button className="iconButton" aria-label="Delete entry" title="Delete entry" onClick={onClick} type="button">×</button>;
}
function CardActions({ onEdit, onDelete }: { onEdit?: () => void; onDelete: () => void }) {
  return (
    <div className="cardActions">
      {onEdit && <button className="editButton" aria-label="Edit entry" title="Edit entry" onClick={onEdit} type="button">Edit</button>}
      <DeleteButton onClick={onDelete} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
