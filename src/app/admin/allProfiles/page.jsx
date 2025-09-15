// app/admin/all-profiles/page.tsx
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AllProfilesPage() {
  const [profiles, setProfiles] = useState([]);
  const [filteredProfiles, setFilteredProfiles] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const router = useRouter();

  const fetchProfiles = async (pageNumber = 1) => {
    try {
      const res = await axios.get(`/api/admin/allProfiles?page=${pageNumber}`);
      setProfiles(res.data.data);
      setFilteredProfiles(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error("Failed to fetch profiles", err);
    }
  };

  useEffect(() => {
    fetchProfiles(page);
  }, [page]);

  const handleSearch = (value) => {
    setSearch(value);
    const filtered = profiles.filter(
      (p) =>
        p.firstName.toLowerCase().includes(value.toLowerCase()) ||
        p.lastName.toLowerCase().includes(value.toLowerCase()) ||
        p.email.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredProfiles(filtered);
  };

  return (
    <div className="p-4 min-h-screen">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-semibold">All User Profiles</h1>
        <Button onClick={() => router.push("/admin/addProfile")}>Add New Profile</Button>
      </div>

      <Input
        placeholder="Search by name or email"
        value={search}
        onChange={(e) => handleSearch(e.target.value)}
        className="mb-4"
      />

      <div className="overflow-x-auto">
        <table className="w-full border text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Phone</th>
              <th className="px-4 py-2 text-left">Gender</th>
              <th className="px-4 py-2 text-left">Email</th>
              <th className="px-4 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredProfiles.map((profile) => (
              <tr key={profile._id} className="border-b">
                <td className="px-4 py-2">{profile.firstName} {profile.lastName}</td>
                <td className="px-4 py-2">{profile.basicInfo?.phone}</td>
                <td className="px-4 py-2">{profile.basicInfo?.gender}</td>
                <td className="px-4 py-2">{profile.email}</td>
                <td className="px-4 py-2">
                  <Button onClick={() => router.push(`/admin/profile/${profile._id}`)}>View Profile</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between mt-4">
        <Button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Previous
        </Button>
        <span>
          Page {page} of {totalPages}
        </span>
        <Button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
