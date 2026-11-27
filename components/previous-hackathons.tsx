import { Award, Quote, Sparkles, Trophy } from "lucide-react";

const PREVIOUS_HACKATHONS = [
  {
    edition: "Smart India Hackathon (SIH) 2024 · National Winner",
    team: "Team Manifest Coders (CIT)",
    lead: "Led by Ezhil Srikanth M · Ministry of Railways",
    summary:
      "Built an AI-powered railway complaint management and passenger assistance platform. Advancing from SIH 2023 finalists, the CIT team won the 2024 Grand Finale competing alongside IITs and central universities.",
    cardClass: "bg-[#f0f7ff] border-[#cfe2ff]",
    badgeClass: "bg-white text-[#1246b5] border-[#bfdbfe]",
  },
  {
    edition: "Smart India Hackathon · National Honours",
    team: "Team Coding Krew (CIT)",
    lead: "Led by Rudra Prasad M.L. · Ministry of Defence",
    summary:
      "Engineered a secure communication and infrastructure solution for a national defence problem statement, showcasing CIT's rapid prototyping and systems engineering depth.",
    cardClass: "bg-[#effcf5] border-[#c6f1da]",
    badgeClass: "bg-white text-[#047857] border-[#a7f3d0]",
  },
  {
    edition: "CIT Campus Innovation Sprints & CoE Showcases",
    team: "Shri. Parthasarathy Auditorium & CIT CoEs",
    lead: "AI/ML · Robotics · Drone Tech · Semiconductor · IoT",
    summary:
      "Student teams across CIT departments collaborate through 24-to-36 hour build sprints supported by CIT Centres of Excellence, faculty mentors, and industry jury reviews.",
    cardClass: "bg-[#fffbeb] border-[#fde68a]",
    badgeClass: "bg-white text-[#b45309] border-[#fcd34d]",
  },
];

const CIT_QUOTES = [
  {
    quote:
      "The rigorous technical culture, hands-on coding ecosystem, and continuous mentoring at CIT gave us the exact problem-solving edge required to build a national-winning prototype under intense pressure.",
    attribution: "CIT Hackathon Finalists & SIH Winners",
    tint: "bg-[#f5f3ff] border-[#ddd6fe]",
  },
  {
    quote:
      "Solving real-world national problem statements—from AI-powered railway systems to secure defence platforms—pushes students beyond classroom exercises to design deployment-ready engineering.",
    attribution: "CIT Innovation & Hackathon Mentors",
    tint: "bg-[#ecfeff] border-[#cffafe]",
  },
  {
    quote:
      "Surviving consecutive evaluation rounds over marathon coding sprints teaches that seamless team coordination and adaptability are just as important as knowing the tech stack.",
    attribution: "Student Engineering Leads, CIT Kundrathur",
    tint: "bg-[#fff1f2] border-[#fecdd3]",
  },
];

export function PreviousHackathonsSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-[#d7e1ef] bg-white p-6 shadow-xs sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#1246b5]">
              <Trophy className="h-3.5 w-3.5" />
              CIT Hackathon Legacy &amp; Previous Editions
            </div>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-[#091e3a]">
              Previous Hackathons &amp; National Milestones
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#3e526b]">
              Building on Chennai Institute of Technology&apos;s track record at
              national competitions like the Smart India Hackathon (SIH) and
              on-campus Centre of Excellence sprints, Megathon connects student
              builders with mentorship and real problem statements.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#d7e1ef] bg-[#f8fafd]">
              <img
                src="/images/cit-real-techclub.png"
                alt="Students collaborating in Chennai Institute of Technology innovation and tech club labs"
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Previous Hackathon Highlights */}
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {PREVIOUS_HACKATHONS.map((item) => (
            <article
              key={item.team}
              className={`rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${item.cardClass}`}
            >
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${item.badgeClass}`}
              >
                <Award className="h-3 w-3" />
                {item.edition}
              </span>
              <h3 className="mt-3 font-display text-lg font-extrabold text-[#091e3a]">
                {item.team}
              </h3>
              <p className="mt-0.5 text-xs font-semibold text-[#475569]">
                {item.lead}
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-[#334155]">
                {item.summary}
              </p>
            </article>
          ))}
        </div>

        {/* Quotes from CIT Hackathon Culture */}
        <div className="mt-8 border-t border-[#e2e8f0] pt-7">
          <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1246b5]">
            <Sparkles className="h-3.5 w-3.5" />
            Voices from CIT Hackathon Teams &amp; Mentors
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {CIT_QUOTES.map((q) => (
              <blockquote
                key={q.attribution}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 hover:shadow-sm ${q.tint}`}
              >
                <div>
                  <Quote className="h-5 w-5 text-[#1246b5]/60" />
                  <p className="mt-2 text-xs italic leading-relaxed text-[#1e293b]">
                    &ldquo;{q.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-3 text-[11px] font-bold text-[#091e3a]">
                  — {q.attribution}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
