import mongoose, { Document, Schema, Types } from "mongoose"; // Import Types for ObjectId

export interface IAddress {
   _id?: Types.ObjectId | string; // Union: Mongoose ObjectId or string (for frontend)
   type?: string;
   recipient_name?: string;
   recipient_phone?: string;
   address_line?: string;
   ward?: string;
   district?: string;
   city?: string;
   is_default?: boolean;
   postal_code?: string;
   country?: string;
}

export interface IUser extends Document {
   username: string;
   email: string;
   password: string;
   full_name?: string;
   phone?: string;
   avatar_url?: string;
   date_of_birth?: Date;
   gender?: string;
   role?: string;
   addresses?: IAddress[];
   created_date: Date;
   updated_date?: Date;
   last_login?: Date;
   is_active: boolean;
}

// Sub-schema for Address (unchanged)
const addressSchema = new Schema<IAddress>(
   {
      type: { type: String, default: "home" },
      recipient_name: { type: String, required: true },
      recipient_phone: { type: String, required: true },
      address_line: { type: String, required: true },
      ward: { type: String },
      district: { type: String },
      city: { type: String, required: true },
      postal_code: { type: String, required: true },
      country: { type: String, default: "Vietnam" },
      is_default: { type: Boolean, default: false },
   },
   {
      _id: true, // Mongoose generates ObjectId for _id
   }
);

// Main User schema (unchanged)
const userSchema = new Schema<IUser>(
   {
      username: { type: String, required: true, unique: true, trim: true },
      email: {
         type: String,
         required: true,
         unique: true,
         lowercase: true,
         trim: true,
      },
      password: { type: String, required: true },
      full_name: { type: String },
      phone: { type: String },
      avatar_url: { type: String },
      date_of_birth: { type: Date },
      gender: { type: String, enum: ["male", "female", "other"] },
      role: {
         type: String,
         enum: ["customer", "admin", "seller"],
         default: "customer",
      },
      addresses: [addressSchema],
      created_date: { type: Date, default: Date.now },
      updated_date: { type: Date },
      last_login: { type: Date },
      is_active: { type: Boolean, default: true },
   },
   {
      timestamps: false, // Manual dates
   }
);

// Pre-save for updated_date
userSchema.pre("save", function (next) {
   this.updated_date = new Date();
   next();
});

const User = mongoose.model<IUser>("User", userSchema, "users");
export default User;
