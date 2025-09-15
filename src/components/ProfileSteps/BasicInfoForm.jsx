"use client";
import { useForm } from "react-hook-form";

export default function BasicInfoForm({ onNext, initialData }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: initialData?.firstName || "",
      lastName: initialData?.lastName || "",
      profileFor: initialData?.profileFor || "",
      basicInfo: {
        gender: initialData?.basicInfo?.gender || "",
        dob: initialData?.basicInfo?.dob?.split("T")[0] || "",
        phone: initialData?.basicInfo?.phone || "",
      },
    },
  });

  const onSubmit = (data) => {
    const transformed = {
      firstName: data.firstName,
      lastName: data.lastName,
      profileFor: data.profileFor,
      basicInfo: {
        gender: data.basicInfo.gender,
        dob: data.basicInfo.dob,
        phone: data.basicInfo.phone,
      },
    };
    onNext(transformed);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-md mx-auto p-6 space-y-4 bg-white rounded-lg shadow"
    >
      <h2 className="text-xl font-semibold">Basic Information</h2>

      <input
        type="text"
        {...register("firstName", { required: true })}
        placeholder="First Name"
        className="input"
      />
      {errors.firstName && <p className="text-red-500 text-sm">First name is required.</p>}

      <input
        type="text"
        {...register("lastName", { required: true })}
        placeholder="Last Name"
        className="input"
      />
      {errors.lastName && <p className="text-red-500 text-sm">Last name is required.</p>}

      <select {...register("profileFor", { required: true })} className="input">
        <option value="">Profile For</option>
        <option value="Self">Self</option>
        <option value="Son">Son</option>
        <option value="Daughter">Daughter</option>
        <option value="Brother">Brother</option>
        <option value="Sister">Sister</option>
      </select>
      {errors.profileFor && <p className="text-red-500 text-sm">Please select a value.</p>}

      <select {...register("basicInfo.gender", { required: true })} className="input">
        <option value="">Gender</option>
        <option value="Male">Male</option>
        <option value="Female">Female</option>
        <option value="Other">Other</option>
      </select>
      {errors.basicInfo?.gender && <p className="text-red-500 text-sm">Gender is required.</p>}

      <input
        type="date"
        {...register("basicInfo.dob", { required: true })}
        className="input"
      />
      {errors.basicInfo?.dob && <p className="text-red-500 text-sm">DOB is required.</p>}

      <input
        type="tel"
        {...register("basicInfo.phone", { required: true })}
        placeholder="Phone Number"
        className="input"
      />
      {errors.basicInfo?.phone && <p className="text-red-500 text-sm">Phone is required.</p>}

      <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700">
        Save & Next
      </button>
    </form>
  );
}
