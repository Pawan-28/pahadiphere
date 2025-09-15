"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FaWhatsapp, FaPhoneAlt } from "react-icons/fa";

export default function ContactDetailsModal({ open, onClose }) {
  const adminNumber = "+91 9821155094";

  const handleWhatsApp = () => {
    window.open(`https://wa.me/${adminNumber.replace(/\D/g, "")}`, "_blank");
  };

  const handleCall = () => {
    window.open(`tel:${adminNumber}`, "_self");
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm p-6 rounded-xl bg-white">
        <DialogHeader>
          <DialogTitle className="text-pink-600 text-lg">
            Contact Administrator
          </DialogTitle>
        </DialogHeader>

        <p className="text-gray-700 mt-2">
          Please contact the administrator to get the contact details of this user.
        </p>

        <div className="flex flex-col gap-3 mt-6 sm:justify-center">
          <Button
            onClick={handleCall}
            className="bg-pink-500 hover:bg-pink-600 text-white flex items-center gap-2 flex-1"
          >
            <FaPhoneAlt size={16} />
            Call ({adminNumber})
          </Button>
          <Button
            onClick={handleWhatsApp}
            className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2 flex-1"
          >
            <FaWhatsapp size={18} />
            WhatsApp ({adminNumber})
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
