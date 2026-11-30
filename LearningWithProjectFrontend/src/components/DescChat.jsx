import React from "react";
import { MessageCircle } from "lucide-react";

const DescChat = () => {
  return (
    <section className="flex h-full min-h-0 w-full flex-1 items-center justify-center bg-[#000000] px-6 text-center font-body selection:bg-[#E8602E]/30 selection:text-white">
      <div className="max-w-md">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#222634] bg-[#0A0C11] text-[#E8602E] shadow-xl">
          <MessageCircle size={26} strokeWidth={1.8} />
        </div>

        <h1 className="text-xl font-bold font-display tracking-tight text-white">
          Your messages
        </h1>

        <p className="mt-1.5 text-xs text-[#9FA7B6] leading-relaxed">
          Select a developer from the list to start messaging.
        </p>
      </div>
    </section>
  );
};

export default DescChat;