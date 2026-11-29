import React from "react";
import { MessageCircle, ArrowLeft } from "lucide-react";

const DescChat = () => {
  return (
    <section className="flex h-full min-h-0 w-full flex-1 items-center justify-center bg-[#11151B] px-6 text-center">
      <div className="max-w-md">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-[#2A313B] bg-[#161B22] text-[#717C8A]">
          <MessageCircle size={24} strokeWidth={1.8} />
        </div>

        <h1 className="text-lg font-bold text-[#E6EAF0]">
          Your messages
        </h1>

        <p className="mt-1 text-xs text-[#9AA4B2]">
          Select a developer from the list to start messaging.
        </p>
      </div>
    </section>
  );
};

export default DescChat;