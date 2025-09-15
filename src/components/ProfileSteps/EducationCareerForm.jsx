"use client";

import { useForm } from "react-hook-form";
import { useEffect } from "react";

export default function EducationCareerForm({ onNext, initialData }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: initialData?.educationCareer || {},
  });

  useEffect(() => {
    if (initialData?.educationCareer) {
      reset(initialData.educationCareer);
    }
  }, [initialData, reset]);

  const onSubmit = (data) => {
    onNext({ educationCareer: data });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-pink-50 shadow-none lg:shadow-lg rounded-2xl lg:mt-10  lg:border border-0 lg:border-pink-500">
      <h2 className="text-2xl font-semibold text-pink-700 mb-5 lg:mb-10 text-center">
        Education & Career Details
      </h2>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="md:space-x-2 lg:space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Education */}
          <div>
            <label className="block text-sm font-medium text-pink-700">
              Education*
            </label>
            <select
              {...register("education", { required: true })}
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            >
              <option value="">Select</option>
              <option value="Bachelors">Bachelors</option>
              <option value="Doctorate">Doctorate</option>
              <option value="Masters">Masters</option>
              <option value="Diploma">Diploma</option>
              <option value="Undergraduate">Undergraduate</option>
              <option value="Associates Degree">Associate's Degree</option>
              <option value="Honours Degree">Honours Degree</option>
              <option value="Trade School">Trade School</option>
              <option value="Intermediate">Intermediate</option>
              <option value="High School">High School</option>
              <option value="Less than High School">
                Less than High School
              </option>
              <option value="Illiterate">Illiterate</option>
            </select>
            {errors.education && (
              <p className="text-red-500 text-sm">Education is required</p>
            )}
          </div>

          {/* Occupation */}
          <div>
            <label className="block text-sm font-medium text-pink-700">
              Occupation*
            </label>
            <select
              {...register("occupation", { required: true })}
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            >
              <option value="">Select</option>
              <option value="Govt Job">Govt Job</option>
              <option value="Private Job">Private Job</option>
              <option value="Business">Business</option>
              <option value="Self-employed">Self-employed</option>
            </select>
            {errors.occupation && (
              <p className="text-red-500 text-sm">Occupation is required</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-pink-700">
              Education Discipline*
            </label>
            <input
              type="text"
              {...register("educationDescription", { required: true })}
              placeholder="Computer Science, IT, Electronics, etc."
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.educationDescription && (
              <p className="text-red-500 text-sm">
                Education discipline is required
              </p>
            )}
          </div>

          {/* Company */}
          <div>
            <label className="block text-sm font-medium text-pink-700">
              Company*
            </label>
            <input
              type="text"
              {...register("company", { required: true })}
              placeholder="Company name"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.company && (
              <p className="text-red-500 text-sm">Company is required</p>
            )}
          </div>

          {/* Job Title */}
          <div>
            <label className="block text-sm font-medium text-pink-700">
              Job Title*
            </label>
            <input
              type="text"
              {...register("jobTitle", { required: true })}
              placeholder="e.g. Software Engineer"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.jobTitle && (
              <p className="text-red-500 text-sm">Job Title is required</p>
            )}
          </div>

          {/* Income */}
          <div>
            <label className="block text-sm font-medium text-pink-700">
              Annual Income Range*
            </label>
            <select
              {...register("incomeRange", { required: true })}
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            >
              <option value="">Select</option>
              <option value="50000-100000">Rs. 50,000 - 1,00,000</option>
              <option value="100000-150000">Rs. 1,00,000 - 1,50,000</option>
              <option value="150000-200000">Rs. 1,50,000 - 2,00,000</option>
              <option value="200000-250000">Rs. 2,00,000 - 2,50,000</option>
              <option value="250000-300000">Rs. 2,50,000 - 3,00,000</option>
              <option value="300000-350000">Rs. 3,00,000 - 3,50,000</option>
              <option value="350000-400000">Rs. 3,50,000 - 4,00,000</option>
              <option value="400000-450000">Rs. 4,00,000 - 4,50,000</option>
              <option value="450000-500000">Rs. 4,50,000 - 5,00,000</option>
              <option value="500000-550000">Rs. 5,00,000 - 5,50,000</option>
              <option value="550000-600000">Rs. 5,50,000 - 6,00,000</option>
              <option value="600000-650000">Rs. 6,00,000 - 6,50,000</option>
              <option value="650000-700000">Rs. 6,50,000 - 7,00,000</option>
              <option value="700000-750000">Rs. 7,00,000 - 7,50,000</option>
              <option value="750000-800000">Rs. 7,50,000 - 8,00,000</option>
              <option value="800000-850000">Rs. 8,00,000 - 8,50,000</option>
              <option value="850000-900000">Rs. 8,50,000 - 9,00,000</option>
              <option value="900000-950000">Rs. 9,00,000 - 9,50,000</option>
              <option value="950000-1000000">Rs. 9,50,000 - 10,00,000</option>
              <option value="1000000-1050000">Rs. 10,00,000 - 10,50,000</option>
              <option value="1050000-1100000">Rs. 10,50,000 - 11,00,000</option>
              <option value="1100000-1150000">Rs. 11,00,000 - 11,50,000</option>
              <option value="1150000-1200000">Rs. 11,50,000 - 12,00,000</option>
              <option value="1200000-1250000">Rs. 12,00,000 - 12,50,000</option>
              <option value="1250000-1300000">Rs. 12,50,000 - 13,00,000</option>
              <option value="1300000-1350000">Rs. 13,00,000 - 13,50,000</option>
              <option value="1350000-1400000">Rs. 13,50,000 - 14,00,000</option>
              <option value="1400000-1450000">Rs. 14,00,000 - 14,50,000</option>
              <option value="1450000-1500000">Rs. 14,50,000 - 15,00,000</option>
              <option value="1500000-1550000">Rs. 15,00,000 - 15,50,000</option>
              <option value="1550000-1600000">Rs. 15,50,000 - 16,00,000</option>
              <option value="1600000-1650000">Rs. 16,00,000 - 16,50,000</option>
              <option value="1650000-1700000">Rs. 16,50,000 - 17,00,000</option>
              <option value="1700000-1750000">Rs. 17,00,000 - 17,50,000</option>
              <option value="1750000-1800000">Rs. 17,50,000 - 18,00,000</option>
              <option value="1800000-1850000">Rs. 18,00,000 - 18,50,000</option>
              <option value="1850000-1900000">Rs. 18,50,000 - 19,00,000</option>
              <option value="1900000-1950000">Rs. 19,00,000 - 19,50,000</option>
              <option value="1950000-2000000">Rs. 19,50,000 - 20,00,000</option>
              <option value="2000000-Above">Above Rs. 20,00,000</option>
            </select>
            {errors.incomeRange && (
              <p className="text-red-500 text-sm">Education is required</p>
            )}
          </div>
          {/* <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-pink-700">
              Annual Income Range*
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                {...register("incomeRange.min", { required: true })}
                placeholder="Min e.g. ₹5,00,000"
                className="w-1/2 border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3 lg:mt-2 bg-white"
              />
              <input
                type="text"
                {...register("incomeRange.max", { required: true })}
                placeholder="Max e.g. ₹15,00,000"
                className="w-1/2 border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3 lg:mt-2 bg-white"
              />
            </div>
            {(errors.incomeRange?.min || errors.incomeRange?.max) && (
              <p className="text-red-500 text-sm mt-1">
                Both min and max income are required
              </p>
            )}
          </div> */}

          <div>
            <label className="block text-sm font-medium text-pink-700">
              Job Location*
            </label>
            <input
              type="text"
              {...register("jobLocation", { required: true })}
              placeholder="e.g. Dehradun"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.jobLocation && (
              <p className="text-red-500 text-sm">Job location is required</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-pink-700">
              Hobbies/Interest
            </label>
            <input
              type="text"
              {...register("hobbies", { required: false })}
              placeholder="e.g. Cricket"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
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
