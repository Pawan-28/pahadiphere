"use client";

import { useEffect, useState } from "react";
import { FaFilter, FaTimes } from "react-icons/fa";

export default function FilterSidebar({ filters, setFilters }) {
  const [filterOptions, setFilterOptions] = useState({
    ageRanges: [],
    castes: [],
    maritalStatuses: [],
  });
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    const fetchFilterOptions = async () => {
      const data = {
        ageRanges: ["21-24", "25-30", "31-35", "36-40"],
        castes: ["Brahmin(Kumauni)", "Rajput(Kumauni)", "Brahmin(Garhwali)", "Rajput(Garhwali)" , "Other"],
        maritalStatuses: ["Unmarried", "Divorced", "Widow", "Widower"],
      };
      setFilterOptions(data);
    };

    fetchFilterOptions();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const renderFilters = () => (
    <div className="space-y-4 text-sm sm:text-base">
      <label className="block">
        <span className="text-gray-700">Age:</span>
        <select
          name="age"
          value={filters.age || ""}
          onChange={handleChange}
          className="w-full mt-1 p-2 border rounded text-sm"
        >
          <option value="">All</option>
          {filterOptions.ageRanges.map((range) => (
            <option key={range} value={range}>
              {range}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-gray-700">Caste:</span>
        <select
          name="caste"
          value={filters.caste || ""}
          onChange={handleChange}
          className="w-full mt-1 p-2 border rounded text-sm"
        >
          <option value="">All</option>
          {filterOptions.castes.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-gray-700">Marital Status:</span>
        <select
          name="maritalStatus"
          value={filters.maritalStatus || ""}
          onChange={handleChange}
          className="w-full mt-1 p-2 border rounded text-sm"
        >
          <option value="">All</option>
          {filterOptions.maritalStatuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-1/4 border border-pink-200 rounded-lg shadow-md h-fit sticky top-32 bg-white p-10">
        <h2 className="text-xl font-semibold mb-6 text-pink-600">Filters</h2>
        {renderFilters()}
      </aside>

      {/* Mobile Filter Button */}
      <div className="fixed bottom-6 left-6 z-[1000] lg:hidden">
        <button
          onClick={() => setMobileFilterOpen(true)}
          className="flex items-center gap-2 bg-pink-500 text-white px-4 py-2 rounded-full shadow-lg hover:bg-pink-600 transition"
        >
          <FaFilter />
          Filters
        </button>
      </div>

      {/* Mobile Filter Drawer */}
      <div
        className={`fixed top-24 right-0 h-full w-4/5 md:w-1/2 bg-white shadow-lg z-[1000] transform transition-transform duration-300 ease-in-out lg:hidden ${
          mobileFilterOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex justify-between items-center p-4 border-b border-pink-200">
          <h2 className="text-lg font-semibold text-pink-600">Filters</h2>
          <button
            onClick={() => setMobileFilterOpen(false)}
            className="text-pink-600 hover:text-pink-800"
          >
            <FaTimes size={20} />
          </button>
        </div>
        <div className="p-4">{renderFilters()}</div>
      </div>
    </>
  );
}
