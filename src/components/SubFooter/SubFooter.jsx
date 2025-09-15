"use client";

import React, { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import {
  BadgeCheck,
  Heart,
  Users,
  Smile,
  Globe,
} from "lucide-react";

const AnimatedCounter = ({ target }) => {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const { ref, inView } = useInView({ triggerOnce: false });

  useEffect(() => {
    if (inView && !hasAnimated) {
      let current = 0;
      const duration = 1500;
      const increment = Math.ceil(target / (duration / 10));

      const interval = setInterval(() => {
        current += increment;
        if (current >= target) {
          clearInterval(interval);
          current = target;
          setHasAnimated(true);
        }
        setCount(current);
      }, 10);
    }

    if (!inView) {
      setHasAnimated(false);
      setCount(0);
    }
  }, [inView, hasAnimated, target]);

  return (
    <div ref={ref} className="text-4xl font-medium text-pink-500">
      {count.toLocaleString()}+
    </div>
  );
};

const stats = [
  {
    label: "Trusted by Brides & Grooms",
    value: 40000,
    icon: <BadgeCheck className="text-pink-700 w-16 h-16 mb-4" />,
  },
  {
    label: "Success Stories",
    value: 1000,
    icon: <Heart className="text-pink-700 w-16 h-16 mb-4" />,
  },
  {
    label: "Garhwali Profiles",
    value: 15000,
    icon: <Users className="text-pink-700 w-16 h-16 mb-4" />,
  },
  {
    label: "Kumaoni Profiles",
    value: 15000,
    icon: <Smile className="text-pink-700 w-16 h-16 mb-4" />,
  },
  {
    label: "Diverse Profiles",
    value: 10000,
    icon: <Globe className="text-pink-700 w-16 h-16 mb-4" />,
  },
];

const SubFooter = () => {
  return (
    <section className="bg-gradient-to-r from-pink-50 via-white to-pink-50 py-16">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-10 text-center">
        {stats.map((item, index) => (
          <div
            key={index}
            className="flex flex-col items-center rounded-2xl p-6 shadow-2xl md:shadow-none hover:shadow-2xl transition"
          >
            {item.icon}
            <AnimatedCounter target={item.value} />
            <p className="mt-2 text-sm font-medium text-gray-600">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default SubFooter;
