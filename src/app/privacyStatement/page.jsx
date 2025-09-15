// app/privacy-policy/page.tsx
import React from "react";

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto p-4 text-gray-800">
      <h1 className="text-xl md:text-3xl font-bold text-center mb-6">Privacy Policy</h1>
      <div className=" space-y-2 md:space-y-6 text-xs md:text-base">
        <p><strong>Effective Date:</strong> [15-04-2025]</p>
        <p><strong>Last Updated:</strong> [26-05-2025]</p>
        <p>Pahadiphere.com - a service by PahadiPhere Matrimony Private Limited (“we”, “our”, “us”) is committed to protecting the privacy and personal data of our users. This Privacy Policy outlines how we collect, use, disclose, and protect your information when you visit or use our website and services.</p>
        <p>By accessing or using Pahadiphere.com, you consent to the terms of this Privacy Policy.</p>
        <hr />

        <h2 className="text-base md:text-xl font-semibold mt-2 md:mt-4">1. Information We Collect</h2>
        <h3 className="font-semibold mt-2 text-xs md:text-base">a. Personal Information</h3>
        <ul className="list-disc pl-6 text-xs md:text-base">
          <li>Name, gender, date of birth, religion, caste, and community details</li>
          <li>Contact information (email address, phone number, postal address)</li>
          <li>Profile photographs and other media voluntarily uploaded</li>
          <li>Educational qualifications and professional background</li>
          <li>Preferences for a life partner</li>
          <li>Government ID proofs for age/gender verification (when required)</li>
        </ul>
        <h3 className="font-semibold mt-2 text-xs md:text-base">b. Usage Information</h3>
        <ul className="list-disc pl-6 text-xs md:text-base">
          <li>IP address, browser type, access times, pages viewed</li>
          <li>Device information (device ID, OS version)</li>
          <li>Search behavior and match preferences</li>
          <li>Communication logs with other users (via chat/messages)</li>
        </ul>

        <h2 className="text-base md:text-xl font-semibold mt-2 md:mt-4">2. How We Use Your Information</h2>
        <ul className="list-disc pl-6 text-xs md:text-base">
          <li>To create and manage your account</li>
          <li>To match you with potential partners</li>
          <li>To communicate with you (including via email, SMS, WhatsApp)</li>
          <li>To respond to your inquiries and requests</li>
          <li>To improve our services and user experience</li>
          <li>To comply with legal obligations and law enforcement requests</li>
          <li>To prevent fraud, abuse, or unauthorized use of our platform</li>
        </ul>

        <h2 className="text-base md:text-xl font-semibold mt-2 md:mt-4">3. Disclosure of Information</h2>
        <ul className="list-disc pl-6 text-xs md:text-base">
          <li>With verified users: To facilitate matchmaking as per your preferences</li>
          <li>With service providers: Who assist in payment processing, hosting, analytics, or customer support (bound by confidentiality agreements)</li>
          <li>As required by law: In response to court orders, law enforcement, or legal processes</li>
          <li>In business transfers: If Pahadiphere.com is acquired or merged with another company</li>
        </ul>

        <h2 className="text-base md:text-xl font-semibold mt-2 md:mt-4">4. Data Security</h2>
        <p>We implement appropriate technical and organizational measures to protect your data against:</p>
        <ul className="list-disc pl-6 text-xs md:text-base">
          <li>Unauthorized access</li>
          <li>Loss, misuse, or alteration</li>
          <li>Disclosure of sensitive personal data</li>
        </ul>
        <p>However, no method of transmission over the internet or method of electronic storage is 100% secure. We encourage you to use strong passwords and take reasonable steps to protect your own data.</p>

        <h2 className="text-base md:text-xl font-semibold mt-2 md:mt-4">5. Your Rights and Choices</h2>
        <ul className="list-disc pl-6 text-xs md:text-base">
          <li>Access and update your profile and personal information</li>
          <li>Delete or deactivate your account</li>
          <li>Withdraw consent for data processing</li>
          <li>Opt-out of marketing communications</li>
        </ul>
        <p>To exercise these rights, please contact us at : info@pahadiphere.com</p>

        <h2 className="text-base md:text-xl font-semibold mt-2 md:mt-4">6. Retention of Data</h2>
        <p>We retain your information for as long as your account is active or as needed to:</p>
        <ul className="list-disc pl-6 text-xs md:text-base">
          <li>Fulfill the purposes outlined in this policy</li>
          <li>Comply with legal and regulatory requirements</li>
          <li>Resolve disputes and enforce agreements</li>
        </ul>
        <p>If your account is inactive for over [3] months, we may contact you or remove your data in accordance with applicable regulations.</p>

        <h2 className="text-base md:text-xl font-semibold mt-2 md:mt-4">7. Children’s Privacy</h2>
        <p>Pahadiphere.com is intended only for users aged 18 years or older for women and 21 years or older for men, as per Indian marriage laws. We do not knowingly collect data from individuals below the legal age. Accounts found in violation will be terminated immediately.</p>

        <h2 className="text-base md:text-xl font-semibold mt-2 md:mt-4">8. Cookies and Tracking Technologies</h2>
        <ul className="list-disc pl-6 text-xs md:text-base">
          <li>Personalize your experience</li>
          <li>Analyze site traffic</li>
          <li>Save login information and preferences</li>
        </ul>
        <p>You may disable cookies via your browser settings, but doing so may affect functionality.</p>

        <h2 className="text-base md:text-xl font-semibold mt-2 md:mt-4">9. Third-Party Links</h2>
        <p>Our site may contain links to third-party websites. We are not responsible for the privacy practices of such external sites. We encourage you to review their privacy policies before providing any personal data.</p>

        <h2 className="text-base md:text-xl font-semibold mt-2 md:mt-4">10. Changes to This Policy</h2>
        <p>We may update this Privacy Policy from time to time. When we do, we will update the “Last Updated” date at the top of the policy and notify you via email or platform notification. Continued use of our services after updates constitutes acceptance of the changes.</p>

        <h2 className="text-base md:text-xl font-semibold mt-2 md:mt-4">11. Contact Us</h2>
        <p>
          📧 Email: support@pahadiphere.com<br />
          📞 Phone: [9821155094 / 7453917342]
        </p>

        <p>By registering or using our services, you agree to the terms of this Privacy Policy.</p>
      </div>
    </div>
  );
}
