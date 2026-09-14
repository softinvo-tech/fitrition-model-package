# @fitrition/models

Shared Mongoose model schemas for all Fitrition services. Written in TypeScript, compiled to CommonJS JavaScript with type declarations — so it works in **any Node server, whether it is written in JavaScript or TypeScript**.

Contains shared models used across the Fitrition services, including:

`Address`, `Appointment`, `Availability`, `DailyTracker`, `DesignationFee`, `Feedback`, `Goal`, `KYC`, `MedicineTracker`, `Nutritionist`, `Order`, `PhoneOtp`, `Plan`, `Product`, `RecipeRating`, `Recipes`, `Review`, `SavedRecipe`, `Schedule`, `Token`, `User`, `UserGroceryList`, `WalkInMember`, `WalkInSubscription`

Model names and collections are identical to the ones in `fitrition-server`, so every service reads and writes the same MongoDB data.

## Build

```bash
cd fitrition-model-package
npm install
npm run build     # compiles src/*.ts → dist/ (JS + .d.ts)
```

Re-run `npm run build` after changing any schema.

## Install in a service

From a sibling service folder (e.g. `E:\Fitrition\appointment-service`):

```bash
npm install ../fitrition-model-package
```

This adds `"@fitrition/models": "file:../fitrition-model-package"` to the service's `package.json`. The service must also have `mongoose` installed (it is a **peer dependency** — the package deliberately does not bundle its own mongoose, so all models register on the service's single mongoose connection).

Later, if you move this package to its own git repo, services can install it with:

```bash
npm install git+https://github.com/<you>/fitrition-model-package.git
```

## Usage

The consuming service connects to MongoDB itself; models attach to that connection.

**JavaScript service:**

```js
const mongoose = require("mongoose");
const { User, Appointment } = require("@fitrition/models");

mongoose.connect(process.env.MONGODB_URL);

const appointments = await Appointment.find({ status: "Pending" });
```

**TypeScript service:**

```ts
import mongoose from "mongoose";
import { User, Appointment, IAppointment } from "@fitrition/models";

await mongoose.connect(process.env.MONGODB_URL!);

const appointment: IAppointment | null = await Appointment.findOne({
  status: "Pending",
});
```

Every model also exports its TypeScript interface (`IUser`, `IAppointment`, `IPlan`, …) and related union types (`AppointmentStatus`, `AccountType`, …).

## Notes

- The `DesignationFee` model keeps the original registered name `"DesinationFee"` (spelling preserved intentionally) so the existing `desinationfees` collection keeps working.
- All models use a `mongoose.models.X || mongoose.model(...)` guard, so double-registration never throws.
- When a new microservice needs a new schema (chat, store, course, …), add it here in `src/`, export it from `src/index.ts`, and rebuild — every service then shares one source of truth.
