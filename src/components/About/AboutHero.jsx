// components/AboutUs/AboutHero.jsx
import React from "react";

const AboutHero = () => {
  return (
    <section className="bg-gradient-to-r from-pink-100 to-pink-200 py-16 text-center px-4">
      <h2 className="text-sm text-pink-500 font-semibold">#1 WEDDING WEBSITE</h2>
      <h1 className="text-5xl font-bold text-slate-800 mb-4">About us</h1>
      <p className="text-lg text-slate-600 max-w-2xl mx-auto">
        Most Trusted and premium Matrimony Service in the World.
      </p>

      <div className="mt-10 flex justify-center flex-wrap gap-6">
        {[
          { icon: "🌞", title: "Genuine profiles" },
          { icon: "🧘", title: "Most trusted" },
          { icon: "💍", title: "2000+ weddings" },
        ].map(({ icon, title }, i) => (
          <div
            key={i}
            className="bg-white shadow-md p-6 rounded-lg w-64 text-center"
          >
            <div className="text-4xl mb-2">{icon}</div>
            <h3 className="font-semibold text-lg mb-1">{title}</h3>
            <p className="text-sm text-gray-500">
              The most trusted wedding matrimony brand
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default AboutHero;
