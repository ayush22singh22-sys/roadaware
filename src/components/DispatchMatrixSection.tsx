import React from 'react';
import { DISPATCH_ROUTING_ROWS } from '../data/roadawareData';

export const DispatchMatrixSection: React.FC = () => {
  return (
    <section
      id="dispatch"
      className="bg-[#1F4D2B] ra-section-py text-white border-y border-[#2E6A3E]"
    >
      <div className="ra-container">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#86EFAC]">
              Authority Dispatch
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Automated Hazard-to-Authority Routing (~1 s)
            </h2>
          </div>
          <p className="text-xs text-[#DCFCE7]/85 max-w-[70ch]">
            Stray animals warn roadside poles only; forest units are alerted strictly in wildlife zones.
          </p>
        </div>

        {/* ONE Compact 4-Row Routing Table */}
        <div className="mt-6 overflow-x-auto rounded-xl border border-[#2F6A3E] bg-[#173D22]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#2F6A3E] text-xs font-semibold text-[#D1E7D5]">
                <th className="px-5 py-3.5">Hazard</th>
                <th className="px-5 py-3.5">Authority Routed</th>
                <th className="px-5 py-3.5">LED Action</th>
                <th className="px-5 py-3.5 text-right">Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#255732]">
              {DISPATCH_ROUTING_ROWS.map((row) => (
                <tr key={row.id} className="hover:bg-[#1F4D2B]/70 transition-colors">
                  <td className="px-5 py-3.5 font-display font-bold text-white whitespace-nowrap">
                    {row.hazard}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#F3F8F1]">
                    {row.authority}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#FFC83D]">
                    {row.ledAction}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-xs text-[#D1E7D5] whitespace-nowrap">
                    {row.riskTag}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
