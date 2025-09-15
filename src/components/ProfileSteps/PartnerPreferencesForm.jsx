// components/ProfileSteps/PartnerPreferencesForm.jsx
"use client";

import { useForm } from "react-hook-form";

export default function PartnerPreferencesForm({ onNext, initialData }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: initialData?.partnerPreferences || {
      lookingFor: "",
      ageRange: { min: "", max: "" },
    },
  });

  const onSubmit = (data) => {
    onNext({ partnerPreferences: data });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-pink-50 shadow-none lg:shadow-lg rounded-2xl lg:mt-10 lg:border border-0 lg:border-pink-500">
      <h2 className="text-2xl font-semibold text-pink-700 mb-5 lg:mb-10 text-center">
        Partner Preferences
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Looking For */}
        <div>
          <label className="block text-sm font-medium text-pink-700 mb-1">Looking For*</label>
          <select
            {...register("lookingFor", { required: "This field is required" })}
            className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
          >
            <option value="">Select</option>
            <option value="Brahmin">Brahmin</option>
            <option value="Rajput">Rajput</option>
            <option value="Any">Any</option>
          </select>
          {errors.lookingFor && (
            <p className="text-red-500 text-sm mt-1">{errors.lookingFor.message}</p>
          )}
        </div>

        {/* Age Range */}
        <div>
          <label className="block text-sm font-medium text-pink-700 mb-1">Preferred Age Range*</label>
          <div className="flex gap-4">
            <input
              type="number"
              {...register("ageRange.min", {
                required: "Minimum age is required",
                min: { value: 18, message: "Min age must be at least 18" },
              })}
              onInput={e => {
                if (e.target.value.length > 2) {
                  e.target.value = e.target.value.slice(0, 2);
                }
              }}
              placeholder="Min Age"
              className="w-1/2 border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            <input
              type="number"
              {...register("ageRange.max", {
                required: "Maximum age is required",
                min: { value: 18, message: "Max age must be at least 18" },
              })}
              onInput={e => {
                if (e.target.value.length > 2) {
                  e.target.value = e.target.value.slice(0, 2);
                }
              }}
              placeholder="Max Age"
              className="w-1/2 border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
          </div>
          {(errors.ageRange?.min || errors.ageRange?.max) && (
            <p className="text-red-500 text-sm mt-1">
              {errors.ageRange?.min?.message || errors.ageRange?.max?.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <div className="text-right">
          <button
            type="submit"
            className="bg-pink-600 hover:bg-pink-700 text-white font-medium py-2 px-6 rounded-md shadow"
          >
            Save & Next
          </button>
        </div>
      </form>
    </div>
  );
}
