import { Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import SectionHeader from "../components/SectionHeader.jsx";

const ContactPage = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    setForm({ name: "", email: "", phone: "", message: "" });
  };

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-[36px] px-6 py-8 md:px-10 md:py-12">
        <SectionHeader
          eyebrow="Contact"
          title="Reach the tournament support desk"
          description="Send tournament questions, support requests, or partnership messages to the organizing team."
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="grid gap-4">
            <div className="rounded-[26px] bg-white/85 p-5">
              <div className="flex items-center gap-3">
                <Mail className="text-[var(--primary)]" size={20} />
                <p className="font-semibold">Email Support</p>
              </div>
              <p className="mt-3 text-sm text-[var(--muted)]">mukulsingh2608@gmail.com</p>
            </div>
            <div className="rounded-[26px] bg-white/85 p-5">
              <div className="flex items-center gap-3">
                <Phone className="text-[var(--accent)]" size={20} />
                <p className="font-semibold">Phone</p>
              </div>
              <p className="mt-3 text-sm text-[var(--muted)]">+91 6202144859</p>
            </div>
            <div className="rounded-[26px] bg-white/85 p-5">
              <div className="flex items-center gap-3">
                <MapPin className="text-[#1d4ed8]" size={20} />
                <p className="font-semibold">Venue Office</p>
              </div>
              <p className="mt-3 text-sm text-[var(--muted)]">
                Government Engineering College West Chmaparan, Campus Ground:galle
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="rounded-[30px] bg-white/85 p-6 shadow-sm">
            <div className="grid gap-4 md:grid-cols-2">
              <input
                className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
                placeholder="Your Name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
              <input
                className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
                placeholder="Email"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
              <input
                className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3 md:col-span-2"
                placeholder="Phone"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
              />
              <textarea
                className="min-h-40 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 md:col-span-2"
                placeholder="How can we help?"
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
              />
            </div>
            {submitted ? (
              <p className="mt-4 text-sm text-green-700">
                Thanks, your message has been recorded. The organizing team can connect this form to live delivery when needed.
              </p>
            ) : null}
            <button
              type="submit"
              className="mt-6 rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-semibold text-white"
            >
              Send Message
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
