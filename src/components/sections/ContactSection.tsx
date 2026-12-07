import { useState, type FormEvent } from "react";
import { SIGNATURE_CREATIONS } from "@/data/bakery-gallery";

export function ContactSection() {
  const [name, setName] = useState("");
  const [occasion, setOccasion] = useState("Birthday Celebration");
  const [creation, setCreation] = useState(SIGNATURE_CREATIONS[0]?.title ?? "");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-border bg-[#FFF4E8] py-20 text-foreground md:py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 sm:px-8 lg:grid-cols-12 lg:px-12">
        <div className="lg:col-span-5">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.26em] text-[#C58A52]">
            BESPOKE ORDERS &amp; INQUIRIES
          </p>
          <h2
            id="contact-heading"
            className="mt-3 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
          >
            Bring Sweetness To Your Moment.
          </h2>
          <p className="mt-4 font-sans text-sm leading-relaxed text-muted-foreground sm:text-base">
            Planning a celebration cake, pastry box, or tasting table? Share
            your event details and preferred creations below.
          </p>

          <div className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div>
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C58A52]">
                Bakery Atelier Hours
              </p>
              <p className="mt-1 font-sans text-sm text-foreground">
                Tuesday – Sunday · 8:00 AM – 8:00 PM
              </p>
            </div>
            <div className="border-t border-border pt-4">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C58A52]">
                Custom Cake Lead Time
              </p>
              <p className="mt-1 font-sans text-sm text-muted-foreground">
                Handcrafted tiered celebration cakes are prepared strictly to
                order in small daily batches.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            {submitted ? (
              <div role="status" className="space-y-4 py-6">
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-[#C58A52]">
                  Inquiry Preview Ready
                </p>
                <h3 className="font-serif text-2xl font-semibold text-foreground">
                  Thank you, {name || "Friend"}.
                </h3>
                <p className="font-sans text-sm leading-relaxed text-muted-foreground">
                  Your demo inquiry for{" "}
                  <strong className="text-foreground">{creation}</strong> (
                  {occasion}) has been prepared locally in this frontend demo.
                  {notes ? ` Notes: "${notes}"` : ""}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="inline-flex items-center rounded-full bg-[#3B211A] px-5 py-2.5 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF4E8] transition-colors hover:bg-[#1B100D]"
                >
                  Edit Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-sans text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aarav Mehta"
                      className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-2.5 font-sans text-sm text-foreground placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-occasion"
                      className="block font-sans text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
                    >
                      Occasion
                    </label>
                    <select
                      id="contact-occasion"
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-2.5 font-sans text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <option>Birthday Celebration</option>
                      <option>Wedding &amp; Engagement</option>
                      <option>Anniversary Dinner</option>
                      <option>Pastry Gift Box</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-creation"
                    className="block font-sans text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
                  >
                    Favourite Signature Creation
                  </label>
                  <select
                    id="contact-creation"
                    value={creation}
                    onChange={(e) => setCreation(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-2.5 font-sans text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {SIGNATURE_CREATIONS.map((item) => (
                      <option key={item.id} value={item.title}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-notes"
                    className="block font-sans text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
                  >
                    Tasting &amp; Design Notes
                  </label>
                  <textarea
                    id="contact-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share guest count, preferred flavours, or message card details..."
                    className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-2.5 font-sans text-sm text-foreground placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center rounded-full bg-[#3B211A] px-6 py-3.5 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#FFF4E8] shadow-sm transition-colors hover:bg-[#1B100D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto"
                >
                  Prepare Order Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
