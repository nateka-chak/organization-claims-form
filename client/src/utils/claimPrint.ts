import html2pdf from "html2pdf.js";

export const renderClaimHtml = (c: any) => {
  const logoUrl = "/chak-claims-form/CHAKlogo.png";

  const num = (v: any) => Number(v || 0);

  // Calculate total dynamically
  const travelSubtotal = num(c.travel_kms) * 2 * num(c.travel_rate);
  const nightOutTotal = num(c.night_out_days) * 6000;
  const meetingCost = num(c.meeting_cost);
  const airtimeAllowance = num(c.quarterly_airtime_allowance);
  const total = (
    travelSubtotal +
    nightOutTotal +
    meetingCost +
    airtimeAllowance
  ).toFixed(2);

  const show = (val: any) =>
    val !== undefined && val !== null && val !== "" ? val : "";

  return `
    <div style="font-family: Arial, sans-serif; padding: 40px; max-width: 850px; margin: auto; line-height: 1.6; font-size:14px;">
      
      <!-- Logo -->
      <div style="margin-bottom: justify-content: center; text-align:center;">
        <img src="${logoUrl}" style="height: 90px; margin-bottom: 10px;" />
      </div>

      <!-- Header -->
      <h2 style="text-align:center; margin: 0; font-size:20px; letter-spacing:0.5px;">
        CHRISTIAN HEALTH ASSOCIATION OF KENYA
      </h2>
      <h3 style="text-align:center; margin: 8px 0; font-size:18px; font-weight: bold; text-decoration: underline;">
        CLAIM FOR EXPENSES
      </h3>

      <!-- Claim Information -->
      <table style="width:100%; font-size:14px; border-collapse:collapse; margin-bottom:10px;">
        <tr><td><strong>Claim No:</strong> ${show(c.claim_number)}</td></tr>
        <tr><td><strong>Name:</strong> ${show(c.claimant_name)}</td></tr>
        <tr>
          <td><strong>Date From:</strong> ${show(c.date_from)} &nbsp;&nbsp; 
          <strong>To:</strong> ${show(c.date_to)}</td>
        </tr>
        <tr><td><strong>Nature of Meeting:</strong> ${show(c.nature_of_meeting)}</td></tr>
        <tr>
          <td><strong>Mobile No:</strong> ${show(c.mobile_no)}</td>
        </tr>
      </table>

      <!-- Expenses Section -->
      <h4 style="margin-top:20px; text-decoration: underline; font-size:15px;">EXPENSES</h4>

      <!-- Travel -->
      <p><strong>1. Travel Claim</strong></p>
      <p style="margin-left:20px;">a) Motor Vehicle</p>
      <p style="margin-left:40px;">
        Travel from ${show(c.travel_from)} to ${show(c.travel_to)}
      </p>
      <p style="margin-left:40px;">
        Kms Covered (to & fro): ${show(c.travel_kms)} × 2 @ ${show(c.travel_rate)} = 
        <strong>Ksh. ${travelSubtotal.toLocaleString()}</strong>
      </p>

      <!-- Meeting -->
      <p><strong>2. Meeting Cost:</strong> Ksh. ${meetingCost.toLocaleString()}</p>

      <!-- Night Out -->
      <p><strong>3. Night Out Allowance:</strong> ${show(c.night_out_days)} day(s) × 6,000 = 
      <strong>Ksh. ${nightOutTotal.toLocaleString()}</strong></p>

      <!-- Airtime -->
      <p><strong>4. Quarterly Airtime Allowance:</strong> Ksh. ${airtimeAllowance.toLocaleString()}</p>
      <p style="margin-left:20px;">Period: ${show(c.airtime_period_from)} to ${show(c.airtime_period_to)}</p>

      <!-- Total -->
      <h4 style="margin-top:25px; font-size:16px; border-top:1px solid #000; padding-top:10px;">
        TOTAL CLAIM: <span style="margin-left:20px;">Kshs ${Number(total).toLocaleString()}</span>
      </h4>

      <!-- Certification -->
      <p style="margin-top:20px; text-align:justify; font-size:13.5px;">
        I certify that the details given above are true and no other claims have been or will be made for these expenses.
      </p>

      <!-- Signature Table -->
      <table style="width:100%; margin-top:25px; font-size:14px; border-collapse:collapse;">
        <tr>
          <td style="padding:6px;">Received by: ${show(c.received_name) || "....................................."}</td>
          <td style="padding:6px;">Date: ${show(c.received_date) || "................."}</td>
          <td style="padding:6px;">Signature: ${c.signature_received ? "✓" : "................."}</td>
        </tr>
        <tr>
          <td style="padding:6px;">Checked by: ${show(c.checked_name) || "....................................."}</td>
          <td style="padding:6px;">Date: ${show(c.checked_date) || "................."}</td>
          <td style="padding:6px;">Signature: ${c.signature_checked ? "✓" : "................."}</td>
        </tr>
        <tr>
          <td style="padding:6px;">Approved by: ${show(c.approved_name) || "....................................."}</td>
          <td style="padding:6px;">Date: ${show(c.approved_date) || "................."}</td>
          <td style="padding:6px;">Signature: ${c.signature_approved ? "✓" : "................."}</td>
        </tr>
        <tr>
          <td style="padding:6px;">Paid by: ${show(c.paid_by) || "....................................."}</td>
          <td style="padding:6px;">Date: ${show(c.paid_date) || "................."}</td>
          <td></td>
        </tr>
      </table>
    </div>
  `;
};

export const printClaim = (c: any) => {
  const html = renderClaimHtml(c);
  const w = window.open("", "_blank");
  w?.document.write(html);
  w?.document.close();
  w?.print();
};

export const downloadClaimPdf = (c: any) => {
  const html = renderClaimHtml(c);
  const element = document.createElement("div");
  element.innerHTML = html;
  html2pdf().from(element).save(`Claim-${c.claim_number || c.id}.pdf`);
};
