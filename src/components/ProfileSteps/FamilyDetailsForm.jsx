// components/ProfileSteps/FamilyDetailsForm.jsx
"use client";

import { useForm } from "react-hook-form";

export default function FamilyDetailsForm({ onNext, initialData }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: initialData?.familyDetails || {
      siblings: { brothers: "", sisters: "" },
    },
  });

  const onSubmit = (data) => {
    onNext({ familyDetails: data });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-pink-50 shadow-none lg:shadow-lg rounded-2xl lg:mt-10 lg:border border-0 lg:border-pink-500">
      <h2 className="text-2xl font-semibold text-pink-700 mb-10 text-center">
        Family Details
      </h2>
      <form onSubmit={handleSubmit(onSubmit)} className="md:space-x-2 lg:space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Father Name */}
          <div>
            <label className="block text-sm font-medium text-pink-700">Father's Name*</label>
            <input
              type="text"
              {...register("fatherName", { required: true })}
              placeholder="Enter father's name"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.fatherName && <p className="text-red-500 text-sm">This field is required</p>}
          </div>

          {/* Mother Name */}
          <div>
            <label className="block text-sm font-medium text-pink-700">Mother's Name*</label>
            <input
              type="text"
              {...register("motherName", { required: true })}
              placeholder="Enter mother's name"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.motherName && <p className="text-red-500 text-sm">This field is required</p>}
          </div>

          {/* Father Occupation */}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-pink-700">Father's Occupation*</label>
            <input
              type="text"
              {...register("fatherOccupation", { required: true })}
              placeholder="e.g. Teacher, Businessman"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.fatherOccupation && <p className="text-red-500 text-sm">This field is required</p>}
          </div>

          {/* Siblings: Brothers */}
          <div>
            <label className="block text-sm font-medium text-pink-700">Number of Brothers*</label>
            <input
              type="number"
              min="0"
              {...register("siblings.brothers", { required: true })}
              placeholder="e.g. 1"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.siblings?.brothers && (
              <p className="text-red-500 text-sm">This field is required</p>
            )}
          </div>

          {/* Siblings: Sisters */}
          <div>
            <label className="block text-sm font-medium text-pink-700">Number of Sisters*</label>
            <input
              type="number"
              min="0"
              {...register("siblings.sisters", { required: true })}
              placeholder="e.g. 2"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.siblings?.sisters && (
              <p className="text-red-500 text-sm">This field is required</p>
            )}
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
