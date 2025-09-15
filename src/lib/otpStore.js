// /lib/otpStore.js
let otpStore = {};

export const storeOtp = (phone, otp) => {
  otpStore[phone] = otp;
};

export const getOtp = (phone) => otpStore[phone];

export const deleteOtp = (phone) => {
  delete otpStore[phone];
};
