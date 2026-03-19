import BackButton from "../components/ui/BackButton";

export default function About() {
  return (
    <div className="bg-gradient-to-b from-[#FAF8F4] to-[#F3F6FB] min-h-screen">
      <div className="max-w-6xl mx-auto px-6 py-16">
        <BackButton />

        {/* HERO */}
        <div className="mt-6 mb-16">
          <h1 className="text-4xl font-semibold mt-2 mb-4">About Us</h1>
          <h1 className="text-xl font-semibold mt-10 mb-4">
            Built for a better shopping experience
          </h1>
          <p className="text-gray-600 max-w-2xl leading-relaxed">
            We focus on building a clean, reliable, and user-friendly e-commerce
            experience where everything from products to checkout feels smooth
            and intentional.
          </p>
        </div>

        {/* CONTENT */}
        <div className="grid md:grid-cols-2 gap-14">
          {/* LEFT */}
          <div>
            <h2 className="text-xl font-semibold mb-3">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed mb-8">
              Our mission is to remove friction from online shopping. We design
              systems that are fast, intuitive, and driven by real data managed
              through a robust admin workflow.
            </p>

            <h2 className="text-xl font-semibold mb-3">What We Offer</h2>
            <p className="text-gray-600 leading-relaxed">
              A modern storefront synced with real-time product and category
              management, secure authentication, and a persistent shopping cart;
              all optimized for usability.
            </p>
          </div>

          {/* RIGHT */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8">
            <h3 className="text-lg font-semibold mb-6">Why Choose Us</h3>

            <ul className="space-y-4 text-gray-700">
              <li className="flex gap-2">
                <span className="text-blue-600">•</span>
                Clean and modern UI
              </li>
              <li className="flex gap-2">
                <span className="text-blue-600">•</span>
                Real-time product updates
              </li>
              <li className="flex gap-2">
                <span className="text-blue-600">•</span>
                Secure user authentication
              </li>
              <li className="flex gap-2">
                <span className="text-blue-600">•</span>
                Optimized cart & checkout flow
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
