import mongoose, { Schema, Model, Types } from "mongoose";

export type WeekDay =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export interface IAvailabilitySlot {
  startTime: string; // e.g., "08:00"
  endTime: string; // e.g., "09:00"
  available: boolean;
  checked: boolean;
}

export interface IAvailabilityDay {
  day: WeekDay;
  slots: IAvailabilitySlot[];
}

export interface IAvailability {
  doctorId: Types.ObjectId;
  designation: Types.ObjectId;
  availability: IAvailabilityDay[];
  description: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Helper function to generate 24-hour slots
const generate24HourSlots = (): IAvailabilitySlot[] => {
  const slots: IAvailabilitySlot[] = [];
  for (let hour = 0; hour < 24; hour++) {
    const startTime = `${String(hour).padStart(2, "0")}:00`;
    const endTime = `${String((hour + 1) % 24).padStart(2, "0")}:00`;
    slots.push({
      startTime,
      endTime,
      available: false,
      checked: false,
    });
  }
  return slots;
};

const initializeDoctorAvailability = (): IAvailabilityDay[] => {
  const daysOfWeek: WeekDay[] = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  return daysOfWeek.map((day) => ({
    day,
    slots: generate24HourSlots(),
  }));
};

const availabilitySchema = new Schema<IAvailability>(
  {
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    designation: {
      type: Schema.Types.ObjectId,
      ref: "DesinationFee",
      required: true,
    },
    availability: {
      type: [
        {
          day: {
            type: String,
            required: true,
            enum: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
          },
          slots: [
            {
              startTime: {
                type: String,
                required: true,
              }, // e.g., "08:00"
              endTime: {
                type: String,
                required: true,
              }, // e.g., "09:00"
              available: {
                type: Boolean,
                default: false,
              },
              checked: {
                type: Boolean,
                default: false,
              },
            },
          ],
        },
      ],
      default: initializeDoctorAvailability,
    },
    description: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Availability: Model<IAvailability> =
  mongoose.models.Availability ||
  mongoose.model<IAvailability>("Availability", availabilitySchema);
