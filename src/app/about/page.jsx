import React from "react";
import AboutHero from "@/components/About/AboutHero";
import AboutWelcome from "@/components/About/AboutWelcome";
import SuccessStories from "@/components/SuccessStories/SuccessStories";

export default function Page() {
  return (
    <div className="space-y-10 ">
      <AboutHero />
      <AboutWelcome />
      <SuccessStories/>
    </div>
  );
}