import React from "react";
import { FaFacebook, FaInstagram, FaYoutube } from "react-icons/fa";

function page() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-200 via-pink-100 to-pink-200 py-16 px-4">
      {/* Header Section */}
      <div className="text-center mb-16">
        <h1 className="text-5xl font-extrabold text-pink-600 mb-4">📞 Contact Us</h1>
        <p className="text-gray-700 text-lg max-w-3xl mx-auto">
          We’re here to help you take the first step toward a meaningful and beautiful relationship. Whether you have questions, need support, or just want to share your success story — we’d love to hear from you!
        </p>
        <p className="text-pink-500 mt-4 text-lg font-medium max-w-3xl mx-auto">
          हमारा उद्देश्य सिर्फ रिश्ते बनाना नहीं, बल्कि दिलों को जोड़ना है। अगर आपको किसी भी सहायता की ज़रूरत हो, तो बेझिझक हमसे संपर्क करें। <br />
          आपका भरोसा ही हमारी सबसे बड़ी ताकत है।
        </p>
      </div>

      {/* Contact Info Section */}
      <div className="flex flex-col md:flex-row gap-8 justify-center items-start max-w-6xl mx-auto">
        {/* Office Info Card */}
        <div className="bg-white/70 backdrop-blur-lg border border-gray-200 shadow-xl rounded-2xl p-8 w-full md:w-1/2">
          <h2 className="text-2xl text-blue-600 mb-4">📬 General Inquiries & Support</h2>
          <p className="text-gray-700 mb-6 text-sm">
            Have questions about registration, profile verification, or matchmaking? Our team is ready to assist you.
          </p>
          <div className="space-y-4 text-gray-800">
            <div className="flex items-start gap-3">
              <span className="text-xl">✉️</span>
              <span>info@pahadiphere.com</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-xl">📱</span>
              <span>+91-9821155094<br/>+91-7453917342</span>
            </div>
           
            <div className="flex items-start gap-3">
              <span className="text-xl">📍</span>
              <span>
                PahadiPhere.com<br />
                Dehradun, Uttarakhand, India
              </span>
            </div>
          </div>
        </div>

        {/* Customer Relations Card */}
        <div className="bg-white/70 backdrop-blur-lg border border-gray-200 shadow-xl rounded-2xl p-8 w-full md:w-1/2 text-center">
          <div className="flex justify-center mb-4">
            <img
              src="/uploads/CustRel.png"
              alt="Customer Relations"
              className="w-20 h-20"
            />
          </div>
          <h2 className="text-xl font-bold text-gray-800">CUSTOMER RELATIONS</h2>
          <p className="text-gray-700 mt-2 mb-6">
            Most Trusted and Premium Matrimony Service in the World.
          </p>
          <button className="bg-pink-500 hover:bg-pink-600 text-white font-semibold px-6 py-2 rounded-full transition mb-5">
            Get Support
          </button>
          <div className="flex items-start gap-3">
              <span className="text-xl ">🕒</span>
              <span>Support Hours: Monday to Saturday | 11:00 AM – 5:00 PM</span>
            </div>
        </div>
         
      </div>

      {/* Share Your Story Section */}
      <div className="mt-16 text-center max-w-3xl mx-auto">
        <h2 className="text-2xl text-pink-600 font-bold mb-4">💌 Share Your Story</h2>
        <p className="text-gray-700 mb-2">
          Found your perfect match through us? We’d love to celebrate your journey!
        </p>
        <p className="text-gray-700 mb-4">
          Send us your story and pictures at <span className="text-blue-600">info@pahadiphere.com</span>
        </p>
        <div className="flex flex-col items-center">
           <h3 className="text-lg font-semibold text-pink-600 mb-2">📱 Follow Us</h3>
            <div className="flex gap-4 text-pink-500 text-2xl text-center">
              <a href="https://www.facebook.com/people/PahadiJeevansathiCom/61573577404598/?rdid=IoOUcvT0nE7JQwfT" aria-label="Facebook">
                <FaFacebook />
              </a>
              <a href="https://www.instagram.com/pahadiphere/?igsh=czFnbzBlbmVoOTAz" aria-label="Instagram">
                <FaInstagram />
              </a>
              <a href="#" aria-label="YouTube">
                <FaYoutube />
              </a>
            </div>
            </div>
      </div>
    </div>
  );
}

export default page;