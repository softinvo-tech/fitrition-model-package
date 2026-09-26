import mongoose, { Model, Schema, Types } from "mongoose";

export const PRODUCT_TYPES = [
  // Kept for existing catalogue records. Use the more specific values below for new products.
  "health_supplement",
  "supplement",
  "protein",
  "ayurveda",
  "fmcg",
  "electrolytes",
  "fitness_equipment",
  "fitness_accessory",
  "fitness_apparel",
  "other",
] as const;

export const DIETARY_TYPES = [
  "vegetarian",
  "vegan",
  "eggetarian",
  "non_vegetarian",
  "not_applicable",
] as const;

export type ProductType = (typeof PRODUCT_TYPES)[number];
export type DietaryType = (typeof DIETARY_TYPES)[number];

export interface IProductPackaging {
  form?: string;
  quantity?: number;
  unit?: string;
  packCount?: number;
}

export interface INutritionFact {
  nutrient: string;
  amount: number;
  unit: string;
  dailyValuePercent?: number;
}

export interface IConsumableDetails {
  ingredients: string[];
  allergens: string[];
  flavours: string[];
  servingSize?: string;
  servingsPerContainer?: number;
  nutritionFacts: INutritionFact[];
  usageDirections?: string;
  warnings?: string;
  storageInstructions?: string;
  shelfLifeMonths?: number;
  batchNumber?: string;
  manufacturedAt?: Date;
  expiresAt?: Date;
}

export interface IAyurvedaDetails {
  formulation?: string;
  keyHerbs: string[];
  benefits: string[];
  dosage?: string;
  contraindications?: string;
}

export interface IEquipmentDetails {
  equipmentType?: string;
  material?: string;
  color?: string;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  itemWeightKg?: number;
  maximumUserWeightKg?: number;
  warrantyMonths?: number;
  includedItems: string[];
  assemblyRequired?: boolean;
  resistanceLevels?: number;
  maximumLoadKg?: number;
}

export interface ISupplementDetails {
  supplementCategory?: string;
  form?: string;
  proteinPerServingGrams?: number;
  caloriesPerServing?: number;
  activeIngredients: string[];
  targetGoals: string[];
  recommendedFor: string[];
}

export interface IApparelDetails {
  audience?: "men" | "women" | "unisex" | "kids";
  fabric?: string;
  fit?: string;
  availableSizes: string[];
  availableColors: string[];
  sizeChartUrl?: string;
  careInstructions?: string;
}

export interface IAccessoryDetails {
  accessoryType?: string;
  material?: string;
  color?: string;
  compatibleWith: string[];
  warrantyMonths?: number;
  includedItems: string[];
}

export interface IShippingDetails {
  weightGrams?: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
}

export interface IRegulatoryDetails {
  countryOfOrigin?: string;
  manufacturer?: string;
  marketedBy?: string;
  fssaiLicense?: string;
  ayushLicense?: string;
  certifications: string[];
}

export interface IProduct {
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  productType: ProductType;
  category: string;
  subcategory?: string;
  brand?: string;
  tags: string[];
  sku: string;
  barcode?: string;
  hsnCode?: string;
  images: string[];
  price: number;
  originalPrice: number;
  gstRate: number;
  unit: string;
  packaging?: IProductPackaging;
  stock: number;
  lowStockThreshold: number;
  dietaryType: DietaryType;
  isVegetarian?: boolean;
  consumableDetails?: IConsumableDetails;
  supplementDetails?: ISupplementDetails;
  ayurvedaDetails?: IAyurvedaDetails;
  equipmentDetails?: IEquipmentDetails;
  apparelDetails?: IApparelDetails;
  accessoryDetails?: IAccessoryDetails;
  shipping?: IShippingDetails;
  regulatory?: IRegulatoryDetails;
  attributes: Map<string, string>;
  averageRating: number;
  reviewCount: number;
  isFeatured: boolean;
  isReturnable: boolean;
  returnWindowDays: number;
  isActive: boolean;
  createdBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const packagingSchema = new Schema<IProductPackaging>(
  {
    form: { type: String, trim: true, maxlength: 80 },
    quantity: { type: Number, min: 0 },
    unit: { type: String, trim: true, maxlength: 30 },
    packCount: { type: Number, min: 1 },
  },
  { _id: false }
);

const nutritionFactSchema = new Schema<INutritionFact>(
  {
    nutrient: { type: String, required: true, trim: true, maxlength: 100 },
    amount: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true, trim: true, maxlength: 30 },
    dailyValuePercent: { type: Number, min: 0 },
  },
  { _id: false }
);

const consumableDetailsSchema = new Schema<IConsumableDetails>(
  {
    ingredients: { type: [String], default: [] },
    allergens: { type: [String], default: [] },
    flavours: { type: [String], default: [] },
    servingSize: { type: String, trim: true, maxlength: 100 },
    servingsPerContainer: { type: Number, min: 0 },
    nutritionFacts: { type: [nutritionFactSchema], default: [] },
    usageDirections: { type: String, trim: true, maxlength: 2000 },
    warnings: { type: String, trim: true, maxlength: 2000 },
    storageInstructions: { type: String, trim: true, maxlength: 1000 },
    shelfLifeMonths: { type: Number, min: 0 },
    batchNumber: { type: String, trim: true, maxlength: 100 },
    manufacturedAt: { type: Date },
    expiresAt: { type: Date },
  },
  { _id: false }
);

const ayurvedaDetailsSchema = new Schema<IAyurvedaDetails>(
  {
    formulation: { type: String, trim: true, maxlength: 200 },
    keyHerbs: { type: [String], default: [] },
    benefits: { type: [String], default: [] },
    dosage: { type: String, trim: true, maxlength: 1000 },
    contraindications: { type: String, trim: true, maxlength: 2000 },
  },
  { _id: false }
);

const equipmentDetailsSchema = new Schema<IEquipmentDetails>(
  {
    equipmentType: { type: String, trim: true, maxlength: 100 },
    material: { type: String, trim: true, maxlength: 100 },
    color: { type: String, trim: true, maxlength: 80 },
    lengthCm: { type: Number, min: 0 },
    widthCm: { type: Number, min: 0 },
    heightCm: { type: Number, min: 0 },
    itemWeightKg: { type: Number, min: 0 },
    maximumUserWeightKg: { type: Number, min: 0 },
    warrantyMonths: { type: Number, min: 0 },
    includedItems: { type: [String], default: [] },
    assemblyRequired: { type: Boolean },
    resistanceLevels: { type: Number, min: 0 },
    maximumLoadKg: { type: Number, min: 0 },
  },
  { _id: false }
);

const supplementDetailsSchema = new Schema<ISupplementDetails>(
  {
    supplementCategory: { type: String, trim: true, maxlength: 100 },
    form: { type: String, trim: true, maxlength: 80 },
    proteinPerServingGrams: { type: Number, min: 0 },
    caloriesPerServing: { type: Number, min: 0 },
    activeIngredients: { type: [String], default: [] },
    targetGoals: { type: [String], default: [] },
    recommendedFor: { type: [String], default: [] },
  },
  { _id: false }
);

const apparelDetailsSchema = new Schema<IApparelDetails>(
  {
    audience: { type: String, enum: ["men", "women", "unisex", "kids"] },
    fabric: { type: String, trim: true, maxlength: 200 },
    fit: { type: String, trim: true, maxlength: 80 },
    availableSizes: { type: [String], default: [] },
    availableColors: { type: [String], default: [] },
    sizeChartUrl: { type: String, trim: true },
    careInstructions: { type: String, trim: true, maxlength: 2000 },
  },
  { _id: false }
);

const accessoryDetailsSchema = new Schema<IAccessoryDetails>(
  {
    accessoryType: { type: String, trim: true, maxlength: 100 },
    material: { type: String, trim: true, maxlength: 100 },
    color: { type: String, trim: true, maxlength: 80 },
    compatibleWith: { type: [String], default: [] },
    warrantyMonths: { type: Number, min: 0 },
    includedItems: { type: [String], default: [] },
  },
  { _id: false }
);

const shippingSchema = new Schema<IShippingDetails>(
  {
    weightGrams: { type: Number, min: 0 },
    lengthCm: { type: Number, min: 0 },
    widthCm: { type: Number, min: 0 },
    heightCm: { type: Number, min: 0 },
  },
  { _id: false }
);

const regulatorySchema = new Schema<IRegulatoryDetails>(
  {
    countryOfOrigin: { type: String, trim: true, maxlength: 100 },
    manufacturer: { type: String, trim: true, maxlength: 200 },
    marketedBy: { type: String, trim: true, maxlength: 200 },
    fssaiLicense: { type: String, trim: true, maxlength: 50 },
    ayushLicense: { type: String, trim: true, maxlength: 100 },
    certifications: { type: [String], default: [] },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, trim: true, maxlength: 500 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    productType: { type: String, enum: PRODUCT_TYPES, required: true, default: "fmcg", index: true },
    category: { type: String, required: true, trim: true, index: true },
    subcategory: { type: String, trim: true, index: true },
    brand: { type: String, trim: true, index: true },
    tags: { type: [String], default: [], index: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    barcode: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
      set: (value: string | undefined) => value || undefined,
    },
    hsnCode: { type: String, trim: true },
    images: { type: [String], default: [] },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, required: true, min: 0 },
    gstRate: { type: Number, min: 0, max: 100, default: 0 },
    unit: { type: String, required: true, trim: true },
    packaging: { type: packagingSchema, default: undefined },
    stock: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, min: 0, default: 5 },
    dietaryType: { type: String, enum: DIETARY_TYPES, default: "not_applicable" },
    isVegetarian: { type: Boolean },
    consumableDetails: { type: consumableDetailsSchema, default: undefined },
    supplementDetails: { type: supplementDetailsSchema, default: undefined },
    ayurvedaDetails: { type: ayurvedaDetailsSchema, default: undefined },
    equipmentDetails: { type: equipmentDetailsSchema, default: undefined },
    apparelDetails: { type: apparelDetailsSchema, default: undefined },
    accessoryDetails: { type: accessoryDetailsSchema, default: undefined },
    shipping: { type: shippingSchema, default: undefined },
    regulatory: { type: regulatorySchema, default: undefined },
    attributes: { type: Map, of: String, default: {} },
    averageRating: { type: Number, min: 0, max: 5, default: 0 },
    reviewCount: { type: Number, min: 0, default: 0 },
    isFeatured: { type: Boolean, default: false, index: true },
    isReturnable: { type: Boolean, default: false },
    returnWindowDays: { type: Number, min: 0, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true, optimisticConcurrency: true }
);

productSchema.index({ name: "text", description: "text", brand: "text", category: "text", tags: "text" });
productSchema.index({ productType: 1, category: 1, subcategory: 1, isActive: 1 });

productSchema.pre("validate", function () {
  if (this.originalPrice < this.price) {
    this.invalidate("originalPrice", "Original price cannot be lower than price");
  }
  if (this.dietaryType === "vegetarian" || this.dietaryType === "vegan") this.isVegetarian = true;
  if (this.dietaryType === "non_vegetarian") this.isVegetarian = false;
  if (!this.isReturnable) this.returnWindowDays = 0;
});

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", productSchema);
