import React from "react";

export default function WelcomeLetter({
  userName = "Pratik Chaturvedi",
  address = "Varanasi, Uttar Pradesh",
  mobile = "XXXXXXXXXX",
  email = "pratikup89@gmail.com",
  memberId = "LS123456",
  sponsorId = "LS654321",
  joinDate = new Date().toLocaleDateString(),
  onContinue,
}) {
  return (
    <div className="min-h-screen bg-gray-100 flex justify-center px-4 py-6">
      <div className="w-full max-w-5xl bg-white border shadow-md">
        {/* HEADER */}
        <div className="border-b px-6 py-4">
          <h1 className="text-xl font-bold text-gray-800">
            Life Spark
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Name : {userName}
          </p>
          <p className="text-sm text-gray-600">
            Address : {address}
          </p>
          <div className="flex justify-between text-sm text-gray-600 mt-2">
            <span>Mobile No : {mobile}</span>
            <span>Email : {email}</span>
          </div>
        </div>

        {/* CONTENT */}
        <div className="px-6 py-6 text-gray-800 space-y-4 leading-relaxed">
          <p>
            <strong>Life Spark</strong> would like to extend a warm and healthy
            welcome to you.
          </p>

          <p>
            We wish you Good Luck and expect a long-term relationship with you.
            We are delighted that you have joined us! Your contribution is
            important to ensure our sustained success and growth.
          </p>

          <p>
            We hope you will receive maximum support from our entire team, and we
            look forward to building a strong and successful association.
          </p>

          <p className="font-semibold">
            We have a TEAM, a PLAN, and a SYSTEM in place that WORKS.
          </p>

          <p>
            For better communication and perfect services, we request you to
            share your valuable suggestions and feedback with us.
          </p>

          {/* TABLE */}
          <div className="overflow-x-auto mt-6">
            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-3 py-2 text-left">Member ID</th>
                  <th className="border px-3 py-2 text-left">User Name</th>
                  <th className="border px-3 py-2 text-left">Mobile No</th>
                  <th className="border px-3 py-2 text-left">Referrer ID</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border px-3 py-2">{memberId}</td>
                  <td className="border px-3 py-2">{userName}</td>
                  <td className="border px-3 py-2">{mobile}</td>
                  <td className="border px-3 py-2">{sponsorId}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-xs text-gray-500 mt-6">
            (This is a computer generated letter and does not require any
            signature.)
          </p>

          <p className="text-xs font-semibold text-gray-600">
            CUSTOMER CARE NO : 7307017024
          </p>
        </div>

        {/* FOOTER */}
        <div className="border-t px-6 py-4 flex justify-end">
          <button
            onClick={onContinue}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Continue to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
