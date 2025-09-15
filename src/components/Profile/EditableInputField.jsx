"use client";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import DatePicker from "react-datepicker";

export default function EditableInputField({
  label,
  field,
  type = "text",
  options = [],
  tempProfile,
  profile,
  editSection,
  currentSection,
  handleInputChange,
  handleNestedInputChange,
}) {
  const isNested = field.includes(".");
  const value = isNested
    ? field.split(".").reduce((obj, key) => obj?.[key], tempProfile)
    : tempProfile?.[field] || "";

  const handleChange = (val) => {
    if (isNested) {
      handleNestedInputChange(field, val);
    } else {
      handleInputChange(field, val);
    }
  };

  const isEditable = editSection === currentSection;
  const isHeight = field === "personalDetails.height";
  const isRange = type === "range";
  const isHeightRange = field === "partnerPreferences.heightRange";
  const isDateField = field.includes("dob") || type === "date";

  return (
    <div className="flex flex-col w-full">
      <label className="md:font-medium font-bold text-gray-600 mb-1 text-sm md:text-base">
        {label}
      </label>

      {isEditable ? (
        isHeight ? (
          // Personal Height
          <div className="flex flex-wrap gap-3">
            <div className="flex flex-col w-[45%] sm:w-[100px]">
              <Input
                type="number"
                value={value?.feet || ""}
                onChange={(e) =>
                  handleChange({ ...value, feet: e.target.value })
                }
                placeholder="Feet"
                className="h-10 rounded-md border px-3 text-sm shadow-sm"
              />
              <span className="text-xs text-gray-500 mt-1">Feet</span>
            </div>
            <div className="flex flex-col w-[45%] sm:w-[100px]">
              <Input
                type="number"
                value={value?.inches || ""}
                onChange={(e) =>
                  handleChange({ ...value, inches: e.target.value })
                }
                placeholder="Inches"
                className="h-10 rounded-md border px-3 text-sm shadow-sm"
              />
              <span className="text-xs text-gray-500 mt-1">Inches</span>
            </div>
          </div>
        ) : field === "aboutMe" ? (
          <div className="flex flex-col">
            <textarea
              value={value}
              onChange={(e) => handleChange(e.target.value)}
              rows={10}
              className="w-[200%] md:w-[180%] rounded-md border px-3 py-2 text-xs md:text-sm shadow-sm resize-none"
              placeholder="Write something about yourself (20 to 100 words)..."
            />
            <p className="text-xs text-gray-500 mt-1">
              Word count:{" "}
              {value?.trim()?.split(/\s+/).filter(Boolean).length || 0}/100
            </p>
            {value?.trim()?.split(/\s+/).filter(Boolean).length < 20 && (
              <p className="text-2xs w-[200%] text-red-500">
                Minimum 20 words required.
              </p>
            )}
            {value?.trim()?.split(/\s+/).filter(Boolean).length > 100 && (
              <p className="text-xs text-red-500">Maximum 100 words allowed.</p>
            )}
          </div>
        ) : isDateField ? (
          <div className="w-full md:w-1/2">
            <DatePicker
              selected={value ? new Date(value) : null}
              onChange={(date) => handleChange(date.toISOString())}
              dateFormat="dd/MM/yyyy"
              showYearDropdown
              showMonthDropdown
              scrollableYearDropdown
              yearDropdownItemNumber={100}
              placeholderText="Select Date"
              maxDate={
                new Date(new Date().setFullYear(new Date().getFullYear() - 21))
              }
              className="w-full h-10 rounded-md border px-3 text-sm shadow-sm"
            />
          </div>
        ) : isHeightRange ? (
          <div className="grid grid-cols-2 gap-4">
            {/* Min Feet */}
            <div className="flex flex-col">
              <label className="text-sm text-gray-500 mb-1">Min Feet</label>
              <Input
                type="number"
                value={value?.min?.feet || ""}
                min={1}
                max={9}
                onChange={(e) =>
                  handleChange({
                    ...value,
                    min: {
                      ...value.min,
                      feet: Number(e.target.value),
                    },
                  })
                }
                placeholder="Min Feet"
              />
            </div>

            {/* Min Inches */}
            <div className="flex flex-col">
              <label className="text-sm text-gray-500 mb-1">Min Inches</label>
              <Input
                type="number"
                value={value?.min?.inches || ""}
                onInput={(e) => {
                  if (e.target.value.length > 2) {
                    e.target.value = e.target.value.slice(0, 2);
                  }
                  if (
                    e.target.value &&
                    (Number(e.target.value) < 1 || Number(e.target.value) > 12)
                  ) {
                    e.target.value = "";
                  }
                }}
                onChange={(e) =>
                  handleChange({
                    ...value,
                    min: {
                      ...value.min,
                      inches: Number(e.target.value),
                    },
                  })
                }
                placeholder="Min Inches"
              />
            </div>

            {/* Max Feet */}
            <div className="flex flex-col">
              <label className="text-sm text-gray-500 mb-1">Max Feet</label>
              <Input
                type="number"
                value={value?.max?.feet || ""}
                onChange={(e) =>
                  handleChange({
                    ...value,
                    max: {
                      ...value.max,
                      feet: Number(e.target.value),
                    },
                  })
                }
                placeholder="Max Feet"
              />
            </div>

            {/* Max Inches */}
            <div className="flex flex-col">
              <label className="text-sm text-gray-500 mb-1">Max Inches</label>
              <Input
                type="number"
                value={value?.max?.inches || ""}
                onChange={(e) =>
                  handleChange({
                    ...value,
                    max: {
                      ...value.max,
                      inches: Number(e.target.value),
                    },
                  })
                }
                placeholder="Max Inches"
              />
            </div>
          </div>
        ) : isRange ? (
          // Generic Range (Min/Max Numbers)
          <div className="flex flex-wrap gap-3">
            <div className="flex flex-col w-[45%] sm:w-[120px]">
              <Input
                type="number"
                value={value?.min || ""}
                onInput={(e) => {
                  if (e.target.value.length > 2) {
                    e.target.value = e.target.value.slice(0, 2);
                  }
                }}
                onChange={(e) =>
                  handleChange({ ...value, min: e.target.value })
                }
                placeholder="Min"
                className="h-10 rounded-md border px-3 text-sm shadow-sm"
              />
              <span className="text-xs text-gray-500 mt-1">Min</span>
            </div>
            <div className="flex flex-col w-[45%] sm:w-[120px]">
              <Input
                type="number"
                value={value?.max || ""}
                onInput={(e) => {
                  if (e.target.value.length > 2) {
                    e.target.value = e.target.value.slice(0, 2);
                  }
                }}
                onChange={(e) =>
                  handleChange({ ...value, max: e.target.value })
                }
                placeholder="Max"
                className="h-10 rounded-md border px-3 text-sm shadow-sm"
              />
              <span className="text-xs text-gray-500 mt-1">Max</span>
            </div>
          </div>
        ) : options.length > 0 ? (
          <Select onValueChange={handleChange} value={value}>
            <SelectTrigger className="md:w-1/2 w-full h-10 rounded-md border px-3 text-sm shadow-sm">
              <SelectValue placeholder={`Select ${label}`} />
            </SelectTrigger>
            <SelectContent className="bg-white shadow-md border border-gray-200 rounded-md">
              {options.map((option) => (
                <SelectItem
                  key={option}
                  value={option}
                  className="hover:bg-pink-100 focus:bg-pink-200"
                >
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Input
            type={type}
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            className="w-full h-10 rounded-md border px-3 text-sm shadow-sm"
          />
        )
      ) : (
        <p className="text-gray-700 mt-1 text-sm">
          {isHeight
            ? value
              ? `${value.feet || 0} feet ${value.inches || 0} inches`
              : "Not updated"
            : isHeightRange
            ? value?.min?.feet != null && value?.max?.feet != null
              ? `${value.min.feet}ft ${value.min.inches || 0}in - ${
                  value.max.feet
                }ft ${value.max.inches || 0}in`
              : "Not updated"
            : isRange
            ? `${value?.min || 0} to ${value?.max || 0}`
            : field.includes("dob") && value
            ? new Date(value).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })
            : value || "Not updated"}
        </p>
      )}
    </div>
  );
}
