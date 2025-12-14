// src/components/TeamSection.jsx
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fadeUp, sectionTitle } from "../config/motionConfig";

const API_BASE = "http://localhost:5000";

const fallbackTeam = [
  { id: "team-1", name: "Mr. Raju Yadav", role: "Post-Basic | From Bihar", photoUrl: "" },
  { id: "team-2", name: "Mr. Sushil Yadav", role: "Post-Basic | From U.P.", photoUrl: "" },
  { id: "team-3", name: "Mr. Shiv Kumar", role: "Post-Basic | From Bihar, Rajgir", photoUrl: "" },
  { id: "team-4", name: "Mr. Amresh Kumar Pal", role: "Post-Basic | From Mirzapur", photoUrl: "" },
  { id: "team-5", name: "Mr. Raj Bijendra Yadav (Biltu)", role: "Post-Basic | From Bihar", photoUrl: "" },
  { id: "team-6", name: "Mr. Gopal Sharan", role: "Post-Basic | From Bihar", photoUrl: "" },
  { id: "team-7", name: "Mr. Saroj Kumar", role: "Post-Basic | From Bihar", photoUrl: "" },
  { id: "team-8", name: "Mr. Rajkishor Prasad", role: "Post-Basic | From Bihar", photoUrl: "" },
];

const TeamSection = () => {
  const [team, setTeam] = useState(fallbackTeam);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/team/company`);
        const data = await res.json();
        if (!alive) return;
        if (res.ok && Array.isArray(data.members)) {
          setTeam(data.members);
        }
      } catch {
        // fallback already set
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  return (
    <section
      id="team"
      className="py-16 md:py-20 border-b border-slate-200 bg-white"
    >
      <div className="max-w-6xl mx-auto px-4">
        {sectionTitle("Our Team", "Our Life Spark Associates Company Dedicated Team Member")}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          custom={0}
          className="grid sm:grid-cols-2 md:grid-cols-3 gap-5"
        >
          {team.map((member) => (
            <motion.div
              key={member.id || member.name}
              whileHover={{ y: -4, scale: 1.01 }}
              className="rounded-3xl bg-white border border-slate-200 p-4 flex flex-col items-center gap-2 shadow-sm"
            >
              <div className="h-16 w-16 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
                {member.photoUrl ? (
                  <img
                    src={member.photoUrl}
                    alt={member.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-tr from-emerald-400 via-cyan-400 to-blue-500 flex items-center justify-center text-[10px] font-semibold text-white">
                    Photo
                  </div>
                )}
              </div>
              <p className="text-sm font-semibold text-slate-900 text-center">
                {member.name}
              </p>
              <p className="text-[11px] text-slate-600 text-center">
                {member.role}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default TeamSection;
