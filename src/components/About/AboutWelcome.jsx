// components/AboutUs/AboutWelcome.jsx
import React from "react";
import Image from "next/image";

const AboutWelcome = () => {
  return (
    <section className="px-4 sm:px-6 py-16 sm:py-20 bg-[#fdfcf9] relative overflow-hidden">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 items-center">
        {/* Left Image Section */}
        <div className="w-full lg:w-1/2 relative">
          <div className="relative rounded-xl overflow-hidden shadow-lg">
            <Image
              src="https://images.pexels.com/photos/5759233/pexels-photo-5759233.jpeg?auto=compress&cs=tinysrgb&w=600"
              alt="Couple Image 1"
              width={600}
              height={400}
              className="rounded-xl object-cover w-full h-auto"
            />
          </div>

          <div className="absolute -bottom-6 -left-4 sm:-bottom-8 sm:-left-8 border-4 sm:border-8 border-white rounded-xl overflow-hidden shadow-md w-[180px] sm:w-[250px]">
            <Image
              src="https://images.pexels.com/photos/29492597/pexels-photo-29492597/free-photo-of-romantic-haldi-ceremony-moment-captured.jpeg?auto=compress&cs=tinysrgb&w=600"
              alt="Couple Image 2"
              width={250}
              height={180}
              className="object-cover w-full h-auto"
            />
          </div>
        </div>

        {/* Right Text Section */}
        <div className="w-full lg:w-1/2 space-y-6 px-2 sm:px-5">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#5e2a2a] leading-snug">
            WELCOME TO <br />
            <span className="text-[#d62262]">PAHADIPHERE.COM</span>
          </h2>

          <p className="text-gray-600 text-base sm:text-lg">
            It’s not about who we are — it’s about what you all have made us.
          </p>

          <p className="text-gray-500 text-sm space-y-3">
            <span>
              PahadiPhere.com was born not just as a website, but as a humble idea —
              to serve our pahadi samaj, to help our community grow rich in love,
              rooted in culture, and proud in tradition.
            </span>
            <br />
            <span>
              What started as a simple dream to help Garhwali and Kumaoni hearts find
              their soulmates has today grown into a trusted platform where families
              unite, bonds blossom, and traditions are celebrated with pride.
            </span>
            <br />
            <span>
              We don’t just believe in matching people — we believe in matching values,
              emotions, and destinies...
            </span>
            <br />
            <span>
              With more than 2000+ successful love and marriage stories and counting...
            </span>
            <br />
            <span>
              Through every profile, every conversation, and every successful union —
              we see your trust, your hope, and your love.
            </span>
            <br />
            <span>
              This time, we’re ready — ready to serve you better, reach more hearts,
              and build more pahadi love stories...
            </span>
          </p>

          {/* Contact Details */}
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mt-4">
            <div className="flex items-center gap-3">
              <div className="bg-black text-white p-3 rounded-full">📞</div>
              <div>
                <p className="text-sm text-gray-600">Enquiry</p>
                <p className="text-base font-medium">+91 9821155094</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-black text-white p-3 rounded-full">📧</div>
              <div>
                <p className="text-sm text-gray-600">Get Support</p>
                <p className="text-base font-medium">info@pahadiphere.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutWelcome;
