// Works in paise so there are no decimal errors
function calculateFee(doctorFee, commissionPercent) {
  const feePaise = Math.round(Number(doctorFee) * 100);
  const commissionPaise = Math.round((feePaise * Number(commissionPercent)) / 100);
  return {
    doctor_fee: feePaise / 100,
    commission_amount: commissionPaise / 100,
    total_fee: (feePaise + commissionPaise) / 100,
  };
}

module.exports = { calculateFee };