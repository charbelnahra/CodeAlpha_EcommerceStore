import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Lock,
  User,
  ShoppingBag,
  CreditCard,
  Mail,
  Database,
  Eye,
} from "lucide-react";

const sections = [
  {
    icon: <Database size={20} />,
    title: "1. Information We Collect",
    content: (
      <>
        <p>
          When you use Shteri, we may collect information that you provide
          directly, including:
        </p>
        <ul>
          <li>Your name and email address.</li>
          <li>Account login information.</li>
          <li>Shipping and billing addresses.</li>
          <li>Order and purchase history.</li>
          <li>Product reviews and feedback.</li>
          <li>Information you provide when contacting customer support.</li>
        </ul>
        <p>
          We may also collect technical information such as your browser type,
          device information, and interactions with our website.
        </p>
      </>
    ),
  },
  {
    icon: <ShoppingBag size={20} />,
    title: "2. How We Use Your Information",
    content: (
      <>
        <p>We use collected information to:</p>
        <ul>
          <li>Create and manage customer accounts.</li>
          <li>Process and manage orders.</li>
          <li>Coordinate shipping and delivery.</li>
          <li>Process payments and payment-related requests.</li>
          <li>Send order confirmations and important notifications.</li>
          <li>Respond to questions and customer support requests.</li>
          <li>Improve our website, products, and services.</li>
          <li>Protect our platform against fraud and unauthorized access.</li>
        </ul>
      </>
    ),
  },
  {
    icon: <CreditCard size={20} />,
    title: "3. Payments and Transactions",
    content: (
      <p>
        Payments made through Shteri may be handled by third-party payment
        providers. Payment information is processed according to the applicable
        provider's privacy and security practices. We do not intentionally store
        complete payment card details on our platform.
      </p>
    ),
  },
  {
    icon: <User size={20} />,
    title: "4. Sharing Your Information",
    content: (
      <>
        <p>
          We do not sell your personal information. We may share relevant
          information when necessary with:
        </p>
        <ul>
          <li>Payment providers to process transactions.</li>
          <li>Delivery providers to fulfill orders.</li>
          <li>Technology and hosting providers that support our platform.</li>
          <li>Authorities when required by applicable law.</li>
        </ul>
        <p>
          Such sharing is limited to what is reasonably necessary for the
          relevant service or legal requirement.
        </p>
      </>
    ),
  },
  {
    icon: <Lock size={20} />,
    title: "5. Data Security",
    content: (
      <p>
        We take reasonable measures to protect personal information against
        unauthorized access, alteration, disclosure, or destruction. However, no
        online platform or electronic storage system can guarantee absolute
        security.
      </p>
    ),
  },
  {
    icon: <Eye size={20} />,
    title: "6. Cookies and Website Technologies",
    content: (
      <p>
        Shteri may use cookies or similar technologies to support essential
        website functionality, remember preferences, maintain sessions, and
        understand how visitors interact with the platform. You can manage
        cookies through your browser settings. Disabling certain cookies may
        affect website functionality.
      </p>
    ),
  },
  {
    icon: <User size={20} />,
    title: "7. Your Privacy Rights",
    content: (
      <>
        <p>Depending on applicable laws, you may have the right to:</p>
        <ul>
          <li>Request access to your personal information.</li>
          <li>Request correction of inaccurate information.</li>
          <li>Request deletion of your personal information.</li>
          <li>Ask questions about how your information is used.</li>
        </ul>
        <p>
          Some information may need to be retained where required for legal,
          security, or transaction-related purposes.
        </p>
      </>
    ),
  },
  {
    icon: <ShieldCheck size={20} />,
    title: "8. Data Retention",
    content: (
      <p>
        We retain personal information for as long as reasonably necessary to
        provide our services, manage accounts and transactions, resolve
        disputes, and meet applicable legal obligations.
      </p>
    ),
  },
  {
    icon: <Mail size={20} />,
    title: "9. Contact Us",
    content: (
      <p>
        If you have questions, concerns, or requests regarding this Privacy
        Policy, please contact the Shteri team through our available customer
        support channels.
      </p>
    ),
  },
];

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#222222]">
      {/* Hero */}
      <section className="bg-[#222222] px-6 py-20 text-center text-white sm:py-24">
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#C69B55]/15 text-[#C69B55]">
            <ShieldCheck size={32} />
          </div>

          <span className="mt-6 block text-xs font-semibold uppercase tracking-[0.3em] text-[#C69B55]">
            Your privacy matters
          </span>

          <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">
            Privacy Policy
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-gray-300">
            Your trust matters to us. Learn how Shteri collects, uses, protects,
            and manages your personal information.
          </p>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-5xl px-6 pt-14">
        <div className="rounded-2xl border border-[#EAE5DC] bg-white p-7 sm:p-9">
          <h2 className="text-xl font-semibold">Introduction</h2>
          <p className="mt-4 text-sm leading-8 text-gray-600">
            Welcome to Shteri. This Privacy Policy explains how we handle
            information when you visit or use our online shopping platform. By
            using Shteri, you acknowledge that you have read this policy.
          </p>
          <p className="mt-4 text-sm leading-8 text-gray-600">
            This policy applies to information collected through our website,
            customer accounts, and shopping services.
          </p>
        </div>
      </section>

      {/* Policy Sections */}
      <section className="mx-auto max-w-5xl px-6 py-12">
        <div className="space-y-5">
          {sections.map((section) => (
            <article
              key={section.title}
              className="rounded-2xl border border-[#EAE5DC] bg-white p-7 transition hover:shadow-md sm:p-9"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0EDE7] text-[#A47B3C]">
                  {section.icon}
                </div>

                <h2 className="text-lg font-semibold">{section.title}</h2>
              </div>

              <div className="mt-5 space-y-4 text-sm leading-8 text-gray-600 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
                {section.content}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section className="mx-auto max-w-5xl px-6 pb-20">
        <div className="rounded-2xl bg-[#F0EDE7] p-8 text-center sm:p-10">
          <h2 className="text-xl font-semibold">
            Have questions about your privacy?
          </h2>
          <p className="mt-3 text-sm leading-7 text-gray-600">
            We're happy to help you understand how your information is handled.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-full bg-[#222222] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#A47B3C]"
          >
            Back to Home
          </Link>
        </div>
      </section>
    </div>
  );
}
