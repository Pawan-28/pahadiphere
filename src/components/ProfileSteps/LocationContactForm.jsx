// components/ProfileSteps/LocationContactForm.jsx
"use client";

import { useForm } from "react-hook-form";

export default function LocationContactForm({ onNext, initialData }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: initialData?.locationContact || {},
  });

  const onSubmit = (data) => {
    onNext({ locationContact: data });
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-pink-50 shadow-none lg:shadow-lg rounded-2xl lg:mt-10 lg:border border-0 lg:border-pink-500">
      <h2 className="text-2xl font-semibold text-pink-700 mb-5 lg:mb-10 text-center">
        Location & Contact Details
      </h2>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="md:space-x-2 lg:space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* City */}
          <div>
            <label className="block text-sm font-medium text-pink-700">
              Current City*
            </label>
            <input
              type="text"
              {...register("city", { required: true })}
              placeholder="e.g. Delhi, Mumbai"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.city && (
              <p className="text-red-500 text-sm">This field is required</p>
            )}
          </div>

          {/* Native Place */}
          <div>
            <label className="block text-sm font-medium text-pink-700">
              Native Place*
            </label>
            <input
              type="text"
              {...register("nativePlace", { required: true })}
              placeholder="e.g. Haldwani, Almora"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.nativePlace && (
              <p className="text-red-500 text-sm">This field is required</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-pink-700">
              Hometown in Uttarakhand*
            </label>
            <input
              type="text"
              {...register("hometownUttarakhand", { required: true })}
              placeholder="e.g. Dehradun"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.hometownUttarakhand && (
              <p className="text-red-500 text-sm">Hometown is required</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-pink-700">
              District in Uttarakhand*
            </label>
            <select
              {...register("districtUttarakhand", { required: true })}
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            >
              <option value="">Select</option>
              <option value="Almora">Almora</option>
              <option value="Bageshwar">Bageshwar</option>
              <option value="Chamoli">Chamoli</option>
              <option value="Champawat">Champawat</option>
              <option value="Dehradun">Dehradun</option>
              <option value="Haridwar">Haridwar</option>
              <option value="Nainital">Nainital</option>
              <option value="Pauri Garhwal">Pauri Garhwal</option>
              <option value="Pithoragarh">Pithoragarh</option>
              <option value="Rudraprayag">Rudraprayag</option>
              <option value="Tehri Garhwal">Tehri Garhwal</option>
              <option value="Udham Singh Nagar">Udham Singh Nagar</option>
              <option value="Uttarkashi">Uttarkashi</option>
            </select>
            {errors.districtUttarakhand && (
              <p className="text-red-500 text-sm">District is required</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-pink-700">
              Own House Location*
            </label>
            <input
              type="text"
              {...register("ownHouseLocation", { required: true })}
              placeholder="e.g. Own house location"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.ownHouseLocation && (
              <p className="text-red-500 text-sm">
                Own house location is required
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-pink-700">
              Time/Place of Birth*
            </label>
            <input
              type="text"
              {...register("pob", { required: true })}
              placeholder="e.g. 01-01-1995"
              className="w-full border-pink-300 focus:ring-pink-500 focus:border-pink-500 rounded-md shadow-sm lg:text-base text-sm px-2 py-1 mt-1 md:px-2 md:py-3  lg:mt-2 bg-white"
            />
            {errors.pob && (
              <p className="text-red-500 text-sm">
                Time/Place of birth is required
              </p>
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
