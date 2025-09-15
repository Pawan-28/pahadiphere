// "use client";

// import { useRef } from "react";
// import { Swiper, SwiperSlide } from "swiper/react";
// import { Navigation, Autoplay } from "swiper/modules";
// import "swiper/css";
// import "swiper/css/navigation";

// import { ChevronLeft, ChevronRight } from "lucide-react";
// import { Card } from "@/components/ui/card";

// const stories = [
//   {
//     name: "Rahul & Priya",
//     story:
//       "We met on this platform. After a few months of knowing each other, we tied the knot. Happily married now!",
//     image: "https://images.pexels.com/photos/6133340/pexels-photo-6133340.jpeg",
//   },
//   {
//     name: "Ankit & Neha",
//     story:
//       "A magical connection that started here. We’re now building our life together with love and laughter.",
//     image: "https://images.pexels.com/photos/2959191/pexels-photo-2959191.jpeg",
//   },
//   {
//     name: "Amit & Komal",
//     story:
//       "Distance didn’t matter once we found each other here. This platform made our dream come true.",
//     image: "https://images.pexels.com/photos/3916017/pexels-photo-3916017.jpeg",
//   },
//   {
//     name: "Sahil & Meera",
//     story:
//       "A few chats led to endless conversations. Thank you for helping us meet our perfect match.",
//     image: "https://images.pexels.com/photos/1128783/pexels-photo-1128783.jpeg",
//   },
//   {
//     name: "Varun & Riya",
//     story:
//       "We instantly clicked and decided to meet. Within months, we were engaged! Forever grateful.",
//     image: "https://images.pexels.com/photos/3650450/pexels-photo-3650450.jpeg",
//   },
//   {
//     name: "Deepak & Sneha",
//     story:
//       "A beautiful start to a lifelong journey. We owe it all to this platform!",
//     image: "https://images.pexels.com/photos/5861855/pexels-photo-5861855.jpeg",
//   },
// ];

// export default function SuccessStories() {
//   const swiperRef = useRef(null);

//   return (
//     <div className="relative max-w-7xl mx-auto bg-pink-50 rounded-2xl py-10">
//       <h2 className="text-2xl md:text-4xl font-bold text-pink-700 mb-8 text-center">
//         💞 Thousands of Success Stories
//       </h2>

//       {/* Arrows */}
//       <button
//         onClick={() => swiperRef.current?.slidePrev()}
//         className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow hover:bg-pink-100"
//       >
//         <ChevronLeft className="w-6 h-6 text-pink-600" />
//       </button>

//       <button
//         onClick={() => swiperRef.current?.slideNext()}
//         className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow hover:bg-pink-100"
//       >
//         <ChevronRight className="w-6 h-6 text-pink-600" />
//       </button>

//       {/* Swiper */}
//       <Swiper className="!w-[80%] md:!w-[90%] mx-auto justify-center"
//         modules={[Navigation, Autoplay]}
//         onSwiper={(swiper) => (swiperRef.current = swiper)}
//         autoplay={{ delay: 2000, disableOnInteraction: false }}
//         loop={true}
//         spaceBetween={10}
//         navigation={false}
//         breakpoints={{
//           0: { slidesPerView: 1 },
//           640: { slidesPerView: 3 },
//           1024: { slidesPerView: 4 },
//         }}
//       >
//         {stories.map((story, i) => (
//           <SwiperSlide key={i} className="">
//             <Card className="p-4 shadow-sm border border-pink-200 gap-1 bg-white text-center rounded-xl hover:shadow-md transition h-full md:max-w-72 md:min-w-64">
//               <img
//                 src={story.image}
//                 alt={story.name}
//                 className="w-full h-80 object-cover rounded-xl border-4 border-pink-100"
//               />
//               <h3 className="text-lg font-semibold text-pink-700 mt-2">
//                 {story.name}
//               </h3>
//               <p className="text-sm text-gray-600 italic leading-relaxed">
//                 {story.story}
//               </p>
//             </Card>
//           </SwiperSlide>
//         ))}
//       </Swiper>
//     </div>
//   );
// }

"use client";

import { useRef, useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function SuccessStories() {
  const swiperRef = useRef(null);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStories = async () => {
      try {
        const res = await fetch("/api/admin/successStory");
        const data = await res.json();
        if (Array.isArray(data.data)) {
          setStories(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch success stories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStories();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-10 text-pink-700 text-lg">
        Loading success stories...
      </div>
    );
  }

  if (stories.length === 0) {
    return (
      <div className="text-center py-10 text-gray-500 text-lg">
        No success stories available at the moment.
      </div>
    );
  }

  return (
    <div className="relative max-w-7xl mx-auto bg-pink-50 rounded-2xl py-10">
      <h2 className="text-2xl md:text-4xl font-bold text-pink-700 mb-8 text-center">
        💞 Thousands of Success Stories
      </h2>

      {/* Arrows */}
      <button
        onClick={() => swiperRef.current?.slidePrev()}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow hover:bg-pink-100"
      >
        <ChevronLeft className="w-6 h-6 text-pink-600" />
      </button>

      <button
        onClick={() => swiperRef.current?.slideNext()}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow hover:bg-pink-100"
      >
        <ChevronRight className="w-6 h-6 text-pink-600" />
      </button>

      {/* Swiper */}
      <Swiper
        className="!w-[80%] md:!w-[90%] mx-auto justify-center"
        modules={[Navigation, Autoplay]}
        onSwiper={(swiper) => (swiperRef.current = swiper)}
        autoplay={{ delay: 2000, disableOnInteraction: false }}
        loop={true}
        spaceBetween={10}
        navigation={false}
        breakpoints={{
          0: { slidesPerView: 1 },
          640: { slidesPerView: 2 },
          1024: { slidesPerView: 4 },
        }}
      >
        {stories.map((story, i) => (
          <SwiperSlide key={i}>
            <Card className="p-4 shadow-sm border border-pink-200 gap-1 bg-white text-center rounded-xl hover:shadow-md transition h-full md:max-w-72 md:min-w-64 min-h-[550px] max-h-[550px]">
              <img
                src={story.image ? `${story.image}` : ""}
                alt={story.name}
                className="w-full h-80 object-cover rounded-xl border-4 border-pink-100"
              />
              <h3 className="text-lg font-semibold text-pink-700 mt-2">
                {story.name}
              </h3>
              <p className="text-sm text-gray-600 italic leading-relaxed max-h-[150px] overflow-y-scroll">
                {story.story}
              </p>
            </Card>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
