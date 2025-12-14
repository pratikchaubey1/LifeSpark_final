import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FiArrowLeft, FiPrinter, FiArrowRight } from "react-icons/fi";

const API_BASE = "http://localhost:5000";

const MotionDiv = motion.div;

function makeMemberId(inviteCode) {
  const cleaned = String(inviteCode || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  return cleaned ? cleaned.slice(-8) : "LS000000";
}

export default function CreateIdCard({
  userName = "Member Name",
  email = "user@example.com",
  inviteCode = "LS-INV-0000",
  photoUrl: initialPhotoUrl = "",
  onGoHome: _onGoHome,
  onBack,
  onContinue,
}) {
  const [effectiveName, setEffectiveName] = useState(userName);
  const [effectiveEmail, setEffectiveEmail] = useState(email);
  const [effectiveInviteCode, setEffectiveInviteCode] = useState(inviteCode);

  const memberId = useMemo(() => makeMemberId(effectiveInviteCode), [effectiveInviteCode]);
  const issuedOn = useMemo(() => new Date().toLocaleDateString(), []);

  const [photoUrl, setPhotoUrl] = useState(initialPhotoUrl);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) return;

    let alive = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        const u = data?.user;
        if (!alive || !u) return;
        setEffectiveName(u.name || userName);
        setEffectiveEmail(u.email || email);
        setEffectiveInviteCode(u.inviteCode || u.id || inviteCode);
      } catch {
        // ignore
      }
    })();

    return () => {
      alive = false;
    };
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // If caller didn't pass a photo URL, pull latest profile photo from /api/kyc.
    if (photoUrl) return;

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) return;

    let alive = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/kyc`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        const fp = data?.kyc?.documents?.profile?.filePath;
        if (alive && fp) setPhotoUrl(`${API_BASE}${fp}`);
      } catch {
        // ignore
      }
    })();

    return () => {
      alive = false;
    };
  }, [photoUrl]);

  const handlePrint = () => window.print();

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-6">
      {/* PRINT STYLE */}
      <style>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .print-area { box-shadow: none !important; }
        }
      `}</style>

      <MotionDiv
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-3xl bg-white border border-gray-200 rounded-2xl shadow-xl p-6 md:p-8"
      >
        {/* HEADER */}
        <div className="flex items-center justify-between mb-6 no-print">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Member Identity Card
            </h1>
            <p className="text-sm text-gray-500">
              Official Membership Identification
            </p>
          </div>

          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-black"
            >
              <FiArrowLeft />
              Back
            </button>
          )}
        </div>

        {/* ID CARD */}
        <div className="flex justify-center">
          <div className="print-area w-full max-w-sm bg-white border-2 border-gray-300 rounded-xl overflow-hidden">
            {/* TOP STRIP */}
            <div className="bg-indigo-600 text-white px-4 py-3 flex items-center justify-between">
              <div className="font-bold text-sm leading-tight">
                LIFE SPARK<br />
                <span className="text-[11px] font-normal">Member ID Card</span>
              </div>
              <div className="text-xs text-right">
                ID No<br />
                <span className="font-mono font-semibold">{memberId}</span>
              </div>
            </div>

            {/* BODY */}
            <div className="p-4">
              <div className="flex gap-4 items-start">
                {/* PHOTO */}
                <div className="h-24 w-20 border border-gray-400 overflow-hidden bg-gray-50 flex items-center justify-center">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <div className="text-xs text-gray-400">PHOTO</div>
                  )}
                </div>

                {/* DETAILS */}
                <div className="flex-1 space-y-2 text-sm">
                  <div>
                    <p className="text-[11px] text-gray-500">Name</p>
                    <p className="font-semibold text-gray-800">{effectiveName}</p>
                  </div>

                  <div>
                    <p className="text-[11px] text-gray-500">Email</p>
                    <p className="text-gray-700 break-all">{effectiveEmail}</p>
                  </div>

                  <div>
                    <p className="text-[11px] text-gray-500">Invite Code</p>
                    <p className="font-mono text-indigo-600">{effectiveInviteCode}</p>
                  </div>
                </div>
              </div>

              {/* FOOTER INFO */}
              <div className="mt-4 pt-3 border-t border-gray-200 flex justify-between text-[11px] text-gray-500">
                <span>Issued: {issuedOn}</span>
                <span>Valid: Lifetime</span>
              </div>
            </div>

            {/* SIGNATURE STRIP */}
            <div className="px-4 py-3 border-t border-gray-300 flex items-center justify-between text-xs">
              <div>
                <p className="text-gray-500">Authorized Sign</p>
                <div className="mt-1 h-6 w-24 border-b border-gray-400"></div>
              </div>
              <div className="text-right font-semibold text-indigo-700">
                Life Spark
              </div>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="mt-6 grid sm:grid-cols-2 gap-3 no-print">
          <button
            onClick={handlePrint}
            className="w-full rounded-lg py-2.5 text-sm font-medium border border-gray-300 text-gray-800 flex items-center justify-center gap-2 hover:bg-gray-100"
          >
            <FiPrinter />
            Print / Save PDF
          </button>

          <button
            onClick={onContinue}
            className="w-full rounded-lg py-2.5 text-sm font-medium bg-indigo-600 text-white flex items-center justify-center gap-2 hover:bg-indigo-700"
          >
            Go to Dashboard
            <FiArrowRight />
          </button>
        </div>
      </MotionDiv>
    </div>
  );
}
