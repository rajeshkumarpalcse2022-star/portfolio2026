export const DEFAULT_SCOPE =
  'The Freelancers agree to develop the project with the following key features:';

export const DEFAULT_FLEXIBILITY = `The Freelancers will make every effort to deliver all features. However, advanced functionalities may rely on third-party tools or extra development time.

If any such feature becomes technically unfeasible within the given timeline/budget, the Freelancers will inform the Client in advance and provide either:
- A simplified version, or
- An adjustment/exclusion of the feature

The project will always be delivered within the agreed time frame.`;

export const DEFAULT_PAYMENT_TERMS = [
  '50% advance payment at the start of the project',
  '50% final payment upon delivery of the core project',
  'Payment must be made through online transactions only.',
];

export const inr = (n) =>
  `₹${new Intl.NumberFormat('en-IN').format(Number(n) || 0)}`;

export const fmtDate = (d) => {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return '';
  }
};

export function agreementToText(a) {
  const lines = [];
  lines.push('CLIENT');
  lines.push(`Name: ${a.clientName}`);
  if (a.clientAddress) lines.push(`Address: ${a.clientAddress}`);
  lines.push('');
  lines.push('1. PROJECT SCOPE');
  lines.push(a.scopeDescription || DEFAULT_SCOPE);
  (a.features || []).forEach((f) => lines.push(`- ${f}`));
  lines.push('');
  lines.push('2. TIMELINE & COST');
  lines.push(`Total Project Cost: ${inr(a.totalCost)}`);
  if (a.timeline) lines.push(`Delivery Timeline: ${a.timeline}`);
  if (a.startDate) lines.push(`Project start date: ${fmtDate(a.startDate)}`);
  lines.push('');
  lines.push('3. FLEXIBILITY CLAUSE');
  lines.push(a.flexibility || DEFAULT_FLEXIBILITY);
  lines.push('');
  lines.push('4. PAYMENT TERMS');
  (a.paymentTerms?.length ? a.paymentTerms : DEFAULT_PAYMENT_TERMS).forEach((t) =>
    lines.push(`- ${t}`)
  );
  return lines.join('\n');
}

export function agreementToHtml(a) {
  const li = (arr) => (arr || []).map((f) => `<li>${escapeHtml(f)}</li>`).join('');
  const paras = (text) =>
    String(text || '')
      .split(/\n{2,}/)
      .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
      .join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Agreement — ${escapeHtml(a.clientName)}</title>
<style>
  body { font-family: Georgia, 'Times New Roman', serif; color: #111; background: #f4f4f4; margin: 0; padding: 40px 16px; }
  .doc { max-width: 800px; margin: 0 auto; background: #fff; padding: 48px 56px; border-radius: 8px; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  h2 { font-size: 16px; margin: 28px 0 8px; }
  p, li { font-size: 14.5px; line-height: 1.7; }
  ul { padding-left: 22px; margin: 6px 0; }
  .meta { color: #555; font-size: 13.5px; margin: 2px 0; }
  .strong { font-weight: 700; }
  hr { border: none; border-top: 1px solid #ddd; margin: 22px 0; }
  @media print { body { background: #fff; padding: 0; } .doc { border-radius: 0; padding: 0; } }
</style>
</head>
<body>
<div class="doc">
  <p class="strong" style="font-size:15px;margin-bottom:10px;">Client:</p>
  <p class="strong" style="margin:0;">Name: ${escapeHtml(a.clientName)}</p>
  ${a.clientAddress ? `<p class="meta">Address: ${escapeHtml(a.clientAddress)}</p>` : ''}
  ${a.clientEmail ? `<p class="meta">Email: ${escapeHtml(a.clientEmail)}</p>` : ''}
  <hr />
  <h2>1. Project Scope</h2>
  ${paras(a.scopeDescription || DEFAULT_SCOPE)}
  <ul>${li(a.features)}</ul>
  <h2>2. Timeline &amp; Cost</h2>
  <p>Total Project Cost: <span class="strong">${inr(a.totalCost)}</span></p>
  ${a.timeline ? `<p>Delivery Timeline: ${escapeHtml(a.timeline)}</p>` : ''}
  ${a.startDate ? `<p>Project start date: ${fmtDate(a.startDate)}</p>` : ''}
  <h2>3. Flexibility Clause</h2>
  ${paras(a.flexibility || DEFAULT_FLEXIBILITY)}
  <h2>4. Payment Terms</h2>
  <ul>${li(a.paymentTerms?.length ? a.paymentTerms : DEFAULT_PAYMENT_TERMS)}</ul>
</div>
</body>
</html>`;
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function AgreementDoc({ a }) {
  const features = a.features || [];
  const terms = a.paymentTerms?.length ? a.paymentTerms : DEFAULT_PAYMENT_TERMS;
  const flexParagraphs = String(a.flexibility || DEFAULT_FLEXIBILITY).split(/\n{2,}/);

  return (
    <div
      className="print-doc bg-white text-black p-7 md:p-10 rounded-lg"
      style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
    >
      <p className="text-[15px] font-bold mb-2">Client:</p>
      <p className="text-[15px] font-bold">Name: {a.clientName}</p>
      {a.clientAddress && (
        <p className="text-[14px] text-gray-700 mt-0.5">Address: {a.clientAddress}</p>
      )}
      {a.clientEmail && (
        <p className="text-[14px] text-gray-700 mt-0.5">Email: {a.clientEmail}</p>
      )}

      <hr className="border-gray-300 my-5" />

      <h3 className="text-[15.5px] font-bold mt-5 mb-2">1. Project Scope</h3>
      <p className="text-[14.5px] leading-relaxed">
        {a.scopeDescription || DEFAULT_SCOPE}
      </p>
      {features.length > 0 && (
        <ul className="text-[14.5px] leading-relaxed list-disc pl-6 mt-1.5 space-y-0.5">
          {features.map((f, i) => (
            <li key={i}>{f}</li>
          ))}
        </ul>
      )}

      <h3 className="text-[15.5px] font-bold mt-5 mb-2">2. Timeline &amp; Cost</h3>
      <p className="text-[14.5px] leading-relaxed">
        Total Project Cost: <strong>{inr(a.totalCost)}</strong>
      </p>
      {a.timeline && (
        <p className="text-[14.5px] leading-relaxed">Delivery Timeline: {a.timeline}</p>
      )}
      {a.startDate && (
        <p className="text-[14.5px] leading-relaxed">
          Project start date: {fmtDate(a.startDate)}
        </p>
      )}

      <h3 className="text-[15.5px] font-bold mt-5 mb-2">3. Flexibility Clause</h3>
      {flexParagraphs.map((p, i) => (
        <p key={i} className="text-[14.5px] leading-relaxed whitespace-pre-line">
          {p}
        </p>
      ))}

      <h3 className="text-[15.5px] font-bold mt-5 mb-2">4. Payment Terms</h3>
      <ul className="text-[14.5px] leading-relaxed list-disc pl-6 space-y-0.5">
        {terms.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    </div>
  );
}
