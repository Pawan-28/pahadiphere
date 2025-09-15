"use client";

import { useForm } from "react-hook-form";
import { useEffect } from "react";

export default function PersonalDetailsForm({ onNext, initialData }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: initialData?.personalDetails || {},
  });

  useEffect(() => {
    if (initialData?.personalDetails) {
      reset(initialData.personalDetails);
    }
  }, [initialData, reset]);

  const onSubmit = (data) => {
    onNext({ personalDetails: data });
  };

  return (
    <div className="max-w-5xl mx-auto p-6 bg-pink-50 shadow-none lg:shadow-lg rounded-2xl lg:mt-10 border-0 lg:border-1  lg:border-pink-500 ">
      <h2 className="text-2xl font-semibold text-pink-700 mb-5 lg:mb-10 text-center">
        Personal Details
      </h2>
      <form onSubmit={handleSubmit(onSubmit)} className="md:space-x-2 lg:space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Caste */}
          <div>
            <label className="block text-sm font-medium text-pink-700">Caste*</label>
            <select
              {...register("caste", { required: true })}
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            >
              <option value="">Select Caste</option>
              <option value="Brahmin(Kumauni)">Brahmin(Kumauni)</option>
              <option value="Rajput(Kumauni)">Rajput(Kumauni)</option>
              <option value="Brahmin(Garhwali)">Brahmin(Garhwali)</option>
              <option value="Rajput(Garhwali)">Rajput(Garhwali)</option>
              <option value="Other">Other</option>
            </select>
            {errors.caste && <p className="text-red-500 text-sm">Caste is required</p>}
          </div>

          {/* Skin Color */}
          <div>
            <label className="block text-sm font-medium text-pink-700">Skin Complexion*</label>
            <select
              {...register("skinColor", { required: true })}
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            >
              <option value="">Select</option>
              <option value="Very Fair">Very Fair</option>
              <option value="Fair">Fair</option>
              <option value="Light">Light</option>
              <option value="Medium">Medium</option>
              <option value="Tan">Tan</option>
              <option value="Brown">Brown</option>
              <option value="Dark Brown">Dark Brown</option>
              <option value="Deep">Deep</option>
            </select>
            {errors.skinColor && <p className="text-red-500 text-sm">Skin Color is required</p>}
          </div>

          {/* Manglik */}
          <div>
            <label className="block text-sm font-medium text-pink-700">Manglik</label>
            <select
              {...register("manglik")}
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            >
              <option value="">Select</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
              <option value="Don't Know">Don't Know</option>
            </select>
            {errors.manglik && <p className="text-red-500 text-sm">Manglik is required</p>}
          </div>

          {/* Gotra */}
          <div>
            <label className="block text-sm font-medium text-pink-700">Gotra</label>
            <input
              type="text"
              {...register("gotra")}
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
              placeholder="Enter Gotra"
            />
          </div>

          {/* Height */}
          <div>
            <label className="block text-sm font-medium text-pink-700">Height (feet and inches)*</label>
            <div className="flex gap-2">
              <input
                type="number"
                {...register("height.feet", {
                  required: "Feet is required",
                  min: { value: 1, message: "Feet must be at least 1" },
                  max: { value: 9, message: "Feet must be at most 9" },
                })}
                className="w-1/2 border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
                placeholder="Feet"
              />
              <input
                type="number"
                {...register("height.inches", {
                  required: "Inches is required",
                  min: { value: 1, message: "Inches must be at least 1" },
                  max: { value: 12, message: "Inches must be at most 12" },
                })}
                className="w-1/2 border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
                placeholder="Inches"
              />
            </div>
            {(errors.height?.feet || errors.height?.inches) && (
              <div>
                {errors.height?.feet && (
                  <p className="text-red-500 text-sm">{errors.height.feet.message}</p>
                )}
                {errors.height?.inches && (
                  <p className="text-red-500 text-sm">{errors.height.inches.message}</p>
                )}
              </div>
            )}
          </div>

          {/* Weight */}
          <div>
            <label className="block text-sm font-medium text-pink-700">Weight (kg)</label>
            <input
              type="number"
              {...register("weight")}
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
              placeholder="Weight in kg"
            />
          </div>

          {/* Blood Group */}
          {/* <div>
            <label className="block text-sm font-medium text-pink-700">Blood Group</label>
            <input
              type="text"
              {...register("bloodGroup")}
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
              placeholder="e.g. A+, B-, O+"
            />
          </div> */}
          <div>
            <label className="block text-sm font-medium text-pink-700">Blood Group</label>
            <select
              {...register("bloodGroup")}
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            >
              <option value="">Select</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
            </select>
            {errors.bloodGroup && <p className="text-red-500 text-sm">Skin Color is required</p>}
          </div>
        </div>

        <div className="pt-6 text-right">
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
