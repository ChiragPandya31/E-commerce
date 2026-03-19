import BackButton from "../components/ui/BackButton";
import { Mail, Phone, MapPin } from "lucide-react";

export default function Contact() {
  return (
    <div className="bg-gradient-to-b from-[#FAF8F4] to-[#F3F6FB] min-h-screen">
      <div className="max-w-6xl mx-auto px-3 py-6">
        <BackButton />

        {/* HEADER */}
        <div className="mt-6 mb-16">
          <h1 className="text-4xl font-semibold mt-2 mb-4">Contact Us</h1>
          <p className="text-gray-600 max-w-2xl leading-relaxed">
            Questions, feedback, or support, we'd love to hear from you.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-14">
          {/* INFO */}
          <div className="space-y-6">
            <Info icon={<Mail />} label="Email" />
            <a
              href="mailto:support@myshop.com"
              className="text-slate-600 hover:underline mx-10"
            >
              support@myshop.com
            </a>

            <Info icon={<Phone />} label="Phone" value="+91 90000 00000" />
            <Info
              icon={<MapPin />}
              label="Address"
              value="505 Business Street, Gujarat, India"
            />
          </div>

          {/* FORM */}
          <div className="bg-white border border-[#EEF1F5] rounded-3xl p-8 shadow-sm">
            <h2 className="text-lg font-semibold mb-6">Send us a message</h2>

            <form className="space-y-4">
              <Input placeholder="Your name" />
              <Input type="email" placeholder="Your email" />
              <textarea
                rows="4"
                placeholder="Your message"
                className="w-full px-4 py-3 border rounded-lg bg-white resize-none
                focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />

              <button
                type="button"
                className="w-full bg-blue-600 text-white py-3 rounded-lg
                hover:bg-blue-700 transition"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ icon, label, value }) {
  return (
    <div className="flex items-start gap-4">
      <div className="text-blue-600 mt-1">{icon}</div>
      <div>
        <p className="font-medium">{label}</p>
        <p className="text-gray-600">{value}</p>
      </div>
    </div>
  );
}

function Input(props) {
  return (
    <input
      {...props}
      className="w-full px-4 py-3 border rounded-lg bg-white
        focus:outline-none focus:ring-2 focus:ring-blue-500/30"
    />
  );
}
