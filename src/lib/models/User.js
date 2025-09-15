const mongoose = require("mongoose");
const Counter = require("./Counter");
// import Counter from "./Counter";

const heightSubSchema = new mongoose.Schema(
  {
    feet: { type: Number, min: 0 },
    inches: { type: Number, min: 0, max: 11 },
  },
  { _id: false }
);

const ageRangeSchema = new mongoose.Schema(
  {
    min: { type: Number, min: 0 },
    max: { type: Number, min: 0 },
  },
  { _id: false }
);

const heightRangeSchema = new mongoose.Schema(
  {
    min: heightSubSchema,
    max: heightSubSchema,
  },
  { _id: false }
);

const heightSchema = {
  feet: { type: Number },
  inches: { type: Number },
};

const UserSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    profileFor: { type: String, required: true },
    isPremiumUser: { type: Boolean, default: false },
    aboutMe: {
      type: String,
    },

    basicInfo: {
      gender: {
        type: String,
        enum: ["Male", "Female", "Other"],
      },
      dob: Date,
      age: Number,
      phone: { type: String, required: true, unique: true },
    },

    personalDetails: {
      caste: {
        type: String,
        enum: [
          "",
          "Brahmin",
          "Rajput",
          "Brahmin(Kumauni)",
          "Rajput(Kumauni)",
          "Brahmin(Garhwali)",
          "Rajput(Garhwali)",
          "Other",
        ],
      },
      skinColor: {
        type: String,
        enum: [
          "",
          "Very Fair",
          "Fair",
          "Light",
          "Medium",
          "Tan",
          "Brown",
          "Dark Brown",
          "Deep",
        ],
      },
      gotra: String,
      manglik: { type: String, enum: ["", "Yes", "No", "Don't Know"] },
      maritalStatus: {
        type: String,
        enum: ["", "Unmarried", "Divorced", "Widow", "Widower", "Single"],
      },

      height: heightSchema,
      weight: String,
      bloodGroup: String,
    },

    interests: {
      myInterests: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      interestedInMe: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    },

    educationCareer: {
      education: String,
      occupation: {
        type: String,
        enum: ["", "Govt Job", "Private Job", "Business", "Self-employed"],
      },
      company: String,
      jobTitle: String,
      incomeRange: String,
      // {
      //   min: String,
      //   max: String,
      // },

      educationDescription: String,

      hobbies: String,
      jobLocation: String,
    },

    familyDetails: {
      fatherName: String,
      motherName: String,
      fatherOccupation: String,
      siblings: {
        brothers: Number,
        sisters: Number,
      },
    },

    locationContact: {
      city: String,
      nativePlace: String,
      hometownUttarakhand: String,
      districtUttarakhand: String,
      ownHouseLocation: String,
      pob: String,
    },

    partnerPreferences: {
      lookingFor: {
        type: String,
        enum: ["", "Brahmin", "Rajput", "Any"],
      },
      ageRange: ageRangeSchema,
      heightRange: heightRangeSchema,
    },

    media: {
      images: [String],
      selectedImageIndex: { type: Number, default: 0 },
    },

    mobileAccessRequests: [
      {
        requesterId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        requesterName: String,
        requestedAt: { type: Date, default: Date.now },
        status: {
          type: String,
          enum: ["pending", "approved", "rejected"],
          default: "pending",
        },
      },
    ],

    email: { type: String },
    password: { type: String, required: true },
    verified: { type: Boolean, default: false },
    userId: {
      type: String,
      unique: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for full name
UserSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Unified pre-save hook
UserSchema.pre("save", async function (next) {
  // Always mark female users as premium
  if (this.basicInfo?.gender === "Female") {
    this.isPremiumUser = true;
  }

  // Only generate userId for new users
  if (this.isNew && !this.userId) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const counterKey = `user_${year}${month}`;

    try {
      const counter = await Counter.findOneAndUpdate(
        { name: counterKey },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );
      const seqNum = String(counter.seq).padStart(4, "0");
      this.userId = `PP${year}${month}${seqNum}`;
    } catch (err) {
      console.error("Failed to generate userId:", err);
      return next(err);
    }
  }

  next();
});

const User = mongoose.models.User || mongoose.model("User", UserSchema);
module.exports = User;
